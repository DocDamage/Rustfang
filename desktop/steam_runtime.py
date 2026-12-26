"""Direct binding to Valve's versioned Steam Input flat C API, no SDK compilation required.

Requires a legitimately obtained Steam API redistributable and active Steam app.
The C layouts below match the documented ISteamInput action-data structs.
"""
import ctypes as C
import math
from pathlib import Path

U64 = C.c_uint64
P = C.c_void_p
B = C.c_bool
I = C.c_int
SETS = ("Drive", "Robot", "Menu")
ANALOG = ("Move", "Look", "LT", "RT")
DIGITAL = ("Bottom", "Right", "Left", "Top", "LB", "RB", "View", "Menu", "L3", "R3",
           "Up", "Down", "DLeft", "DRight", "Paddle1", "Paddle2")
POSITIONS = (0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18)


class AnalogData(C.Structure):
    _pack_ = 1  # Steam Input action data uses byte packing (13-byte analog struct).
    _fields_ = [("mode", I), ("x", C.c_float), ("y", C.c_float), ("active", B)]


class DigitalData(C.Structure):
    _pack_ = 1
    _fields_ = [("state", B), ("active", B)]


class MotionData(C.Structure):
    _pack_ = 1
    _fields_ = [(name, C.c_float) for name in ("qx", "qy", "qz", "qw", "ax", "ay", "az", "gx", "gy", "gz")]


def gyro_radians(raw):
    return max(-32768, min(32767, raw)) * (2000 * math.pi / 180 / 32767)


class SteamRuntime:
    def __init__(self, library):
        self.lib = C.CDLL(str(Path(library).resolve()))
        self.contexts = {}
        self.action_sets = {}
        self.interface = None
        self.initialized = False

    def bind(self, name, result, *args, optional=False):
        fn = getattr(self.lib, name, None)
        if not fn:
            if optional:
                return None
            raise RuntimeError(f"Steam API runtime is missing {name}; obtain an updated official runtime")
        fn.restype, fn.argtypes = result, list(args)
        return fn

    def method(self, name, result, *args, optional=False):
        return self.bind("SteamAPI_ISteamInput_" + name, result, P, *args, optional=optional)

    def initialize(self, manifest):
        shutdown = self.bind("SteamAPI_Shutdown", None)
        self.shutdown = shutdown
        init = self.bind("SteamAPI_InitFlat", I, P, optional=True)
        if init:
            error = C.create_string_buffer(1024)
            result = init(error)
            if result:
                raise RuntimeError("Steam API initialization failed: " + error.value.decode(errors="replace"))
        elif not self.bind("SteamAPI_Init", B)():
            raise RuntimeError("Steam API initialization failed; launch Steam with your configured App ID")
        self.initialized = True
        try:
            # All used methods and action-data structs are stable for these interface versions.
            for version in ("007", "006"):
                accessor = self.bind("SteamAPI_SteamInput_v" + version, P, optional=True)
                if accessor:
                    self.interface = accessor()
                    if self.interface:
                        break
            if not self.interface:
                raise RuntimeError("Steam Input interface 006/007 not available")
            self.input_shutdown = self.method("Shutdown", B)
            self.callbacks = self.bind("SteamAPI_RunCallbacks", None)
            self.frame = self.method("RunFrame", None, B)
            self.connected = self.method("GetConnectedControllers", I, C.POINTER(U64))
            self.set_manifest = self.method("SetInputActionManifestFilePath", B, C.c_char_p)
            self.set_handle = self.method("GetActionSetHandle", U64, C.c_char_p)
            self.analog_handle = self.method("GetAnalogActionHandle", U64, C.c_char_p)
            self.digital_handle = self.method("GetDigitalActionHandle", U64, C.c_char_p)
            self.activate = self.method("ActivateActionSet", None, U64, U64)
            self.analog = self.method("GetAnalogActionData", AnalogData, U64, U64)
            self.digital = self.method("GetDigitalActionData", DigitalData, U64, U64)
            self.motion = self.method("GetMotionData", MotionData, U64)
            self.type = self.method("GetInputTypeForHandle", I, U64)
            self.vibrate = self.method("TriggerVibration", None, U64, C.c_uint16, C.c_uint16)
            self.extended = self.method("TriggerVibrationExtended", None, U64, *([C.c_uint16] * 4), optional=True)
            self.led = self.method("SetLEDColor", None, U64, *([C.c_uint8] * 3), C.c_uint, optional=True)
            if not self.method("Init", B, B)(self.interface, True):
                raise RuntimeError("Steam Input could not initialize")
            if not self.set_manifest(self.interface, str(Path(manifest).resolve()).encode()):
                raise RuntimeError("Steam rejected the action manifest; check Steam Input dev-mode/configuration")
        except Exception:
            self.close()
            raise

    def scan(self):
        self.callbacks()
        self.frame(self.interface, True)
        handles = (U64 * 16)()
        count = max(0, min(16, self.connected(self.interface, handles)))
        return list(handles[:count])

    def read(self, handle, context):
        i = self.interface
        if context not in self.action_sets:
            label = SETS[context]
            encode = lambda name: (label + "_" + name).encode()
            action = self.set_handle(i, label.encode())
            a = [self.analog_handle(i, encode(x)) for x in ANALOG]
            d = [self.digital_handle(i, encode(x)) for x in DIGITAL]
            if not action or not all(a) or not all(d):
                return None  # Steam may load the manifest asynchronously; retry on next frame.
            self.action_sets[context] = action, a, d
        action, a, d = self.action_sets[context]
        if self.contexts.get(handle) != context:
            self.activate(i, handle, action)
            self.contexts[handle] = context
        move, look, lt, rt = [self.analog(i, handle, h) for h in a]
        axes = [move.x if move.active else 0, -move.y if move.active else 0,
                look.x if look.active else 0, -look.y if look.active else 0]
        buttons = [0.] * 23
        for pos, ah in zip(POSITIONS, d):
            value = self.digital(i, handle, ah)
            buttons[pos] = float(value.active and value.state)
        buttons[6:8] = [max(0, min(1, x.x)) if x.active else 0 for x in (lt, rt)]
        gyro = self.motion(i, handle)
        return axes, buttons, [gyro_radians(v) for v in (gyro.gx, gyro.gy, gyro.gz)]

    def family(self, handle):
        return self.type(self.interface, handle)

    def rumble(self, handle, low, high, lt, rt):
        if self.extended:
            self.extended(self.interface, handle, low, high, lt, rt)
        else:
            self.vibrate(self.interface, handle, low, high)

    def color(self, handle, r, g, b):
        if self.led:
            self.led(self.interface, handle, r, g, b, 0)

    def close(self):
        if self.interface and getattr(self, "input_shutdown", None):
            self.input_shutdown(self.interface)
        self.interface = None
        if self.initialized:
            self.shutdown()
            self.initialized = False
