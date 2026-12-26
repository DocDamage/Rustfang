"""Native SDL2 gamepad/joystick backend, including sensors, paddles, LEDs and bounded trigger effects."""
import ctypes as C
import ctypes.util
import os
from wheel_feedback import WheelFeedback

P = C.c_void_p
I = C.c_int
U16 = C.c_uint16
U32 = C.c_uint32


def bounded(value, low=0, high=1):
    return max(low, min(high, float(value)))


def dualsense_effect(left, right):
    # SDL2's testgamecontroller documents the 47-byte DualSense effects state.
    # https://github.com/libsdl-org/SDL/blob/SDL2/test/testgamecontroller.c (zlib license).
    packet = bytearray(47)
    packet[0] = 0x0C
    for offset, strength in ((10, right), (21, left)):
        force = round(110 * bounded(strength))
        packet[offset:offset + 3] = bytes((1, 0, force)) if force else bytes((5, 0, 0))
    return bytes(packet)


class SDLInput:
    def __init__(self, library=None):
        name = library or os.environ.get("RUSTFANG_SDL") or ctypes.util.find_library("SDL2") or ctypes.util.find_library("SDL2-2.0") or "SDL2.dll"
        self.lib = C.CDLL(name)
        self.devices = {}
        self.last_effect = {}
        self.configure()
        if self.init(0x00002000 | 0x00000200 | 0x00004000) != 0:
            raise RuntimeError("SDL could not initialize controllers")
        self.wheels = WheelFeedback(self)

    def fn(self, name, result, *args, optional=False):
        function = getattr(self.lib, "SDL_" + name, None)
        if function is None:
            if optional:
                return lambda *unused: -1
            raise RuntimeError("SDL function missing: " + name)
        function.restype = result
        function.argtypes = args
        return function

    def configure(self):
        f = self.fn
        self.init, self.quit = f("Init", I, U32), f("Quit", None)
        self.pump = f("PumpEvents", None)
        self.update = f("GameControllerUpdate", None)
        self.count = f("NumJoysticks", I)
        self.device_id = f("JoystickGetDeviceInstanceID", I, I)
        self.is_gamepad = f("IsGameController", I, I)
        self.open_pad = f("GameControllerOpen", P, I)
        self.close_pad = f("GameControllerClose", None, P)
        self.pad_joystick = f("GameControllerGetJoystick", P, P)
        self.open_joystick = f("JoystickOpen", P, I)
        self.close_joystick = f("JoystickClose", None, P)
        self.name = f("JoystickName", C.c_char_p, P)
        self.axis = f("GameControllerGetAxis", C.c_int16, P, I)
        self.button = f("GameControllerGetButton", C.c_uint8, P, I)
        self.j_axis = f("JoystickGetAxis", C.c_int16, P, I)
        self.j_button = f("JoystickGetButton", C.c_uint8, P, I)
        self.axes = f("JoystickNumAxes", I, P)
        self.buttons = f("JoystickNumButtons", I, P)
        self.hats = f("JoystickNumHats", I, P)
        self.hat = f("JoystickGetHat", C.c_uint8, P, I)
        self.vendor = f("JoystickGetVendor", U16, P, optional=True)
        self.product = f("JoystickGetProduct", U16, P, optional=True)
        self.rumble = f("GameControllerRumble", I, P, U16, U16, U32)
        self.trigger = f("GameControllerRumbleTriggers", I, P, U16, U16, U32, optional=True)
        self.led = f("GameControllerSetLED", I, P, C.c_uint8, C.c_uint8, C.c_uint8, optional=True)
        self.sensor = f("GameControllerHasSensor", I, P, I, optional=True)
        self.enable_sensor = f("GameControllerSetSensorEnabled", I, P, I, I, optional=True)
        self.sensor_data = f("GameControllerGetSensorData", I, P, I, C.POINTER(C.c_float), I, optional=True)
        self.effect = f("GameControllerSendEffect", I, P, P, I, optional=True)
        self.pad_type = f("GameControllerGetType", I, P, optional=True)

    def close_device(self, key):
        self.wheels.clear(key)
        pad, joy = self.devices.pop(key)
        if pad:
            self.rumble(pad, 0, 0, 0)
            self.trigger(pad, 0, 0, 0)
            if self.pad_type(pad) == 7:
                self.clear_adaptive(pad)
            self.close_pad(pad)
        else:
            self.close_joystick(joy)
        self.last_effect.pop(key, None)

    def clear_adaptive(self, pad):
        packet = dualsense_effect(0, 0)
        self.effect(pad, C.create_string_buffer(packet), len(packet))

    def scan(self):
        self.pump()
        self.update()
        found = set()
        for index in range(max(0, self.count())):
            key = self.device_id(index)
            if key < 0:
                continue
            found.add(key)
            if key in self.devices:
                continue
            pad = self.open_pad(index) if self.is_gamepad(index) else None
            joy = self.pad_joystick(pad) if pad else self.open_joystick(index)
            if not joy:
                continue
            self.devices[key] = (pad, joy)
            if pad and self.sensor(pad, 2) == 1:  # SDL_SENSOR_GYRO
                self.enable_sensor(pad, 2, 1)
        for key in set(self.devices) - found:
            self.close_device(key)

    def snapshot(self):
        self.scan()
        self.wheels.tick()
        out = []
        for key, (pad, joy) in self.devices.items():
            name = (self.name(joy) or b"Controller").decode("utf-8", "replace")
            gyro = None
            if pad:
                axes = [bounded(self.axis(pad, i) / 32767, -1, 1) for i in range(4)]
                # SDL controller buttons -> W3C standard order; additional paddles/touchpad retained.
                logical = [0, 1, 2, 3, 9, 10, -1, -1, 4, 6, 7, 8, 11, 12, 13, 14, 5, 15, 16, 17, 18, 19, 20]
                buttons = [float(self.button(pad, n)) if n >= 0 else 0 for n in logical]
                buttons[6:8] = [bounded(self.axis(pad, i) / 32767) for i in (4, 5)]
                values = (C.c_float * 3)()
                if self.sensor(pad, 2) == 1 and self.sensor_data(pad, 2, values, 3) == 0:
                    gyro = list(values)
            else:
                axes = [bounded(self.j_axis(joy, i) / 32767, -1, 1)
                        for i in range(min(32, max(0, self.axes(joy))))]
                buttons = [float(self.j_button(joy, i)) for i in range(min(28, max(0, self.buttons(joy))))]
                if self.hats(joy) > 0:
                    buttons += [float(bool(self.hat(joy, 0) & mask)) for mask in (1, 4, 8, 2)]
            out.append(dict(index=key, id=f"{name} {self.vendor(joy):04x}:{self.product(joy):04x}",
                            connected=True, mapping="standard" if pad else "", axes=axes, buttons=buttons,
                            gyro=gyro, native=True, adaptive=bool(pad and self.pad_type(pad) == 7),
                            forceFeedback=self.wheels.probe(joy)))
        return out

    def command(self, data):
        key = int(data["index"])
        pad, joy = self.devices.get(key, (None, None))
        action = data.get("action")
        if action == "force" and joy:
            self.wheels.send(key, joy, data.get("torque", 0), data.get("spring", 0))
            return
        if action == "stop":
            self.wheels.clear(key)
        if not pad:
            return
        if action == "rumble":
            duration = round(bounded(data.get("duration", 0), 0, 250))
            power = lambda name: round(bounded(data.get(name, 0)) * 65535)
            self.rumble(pad, power("low"), power("high"), duration)
            self.trigger(pad, power("left"), power("right"), duration)
        elif action == "adaptive" and self.pad_type(pad) == 7:
            effect = (bounded(data.get("left", 0)), bounded(data.get("right", 0)))
            if self.last_effect.get(key) != effect:
                packet = dualsense_effect(*effect)
                self.effect(pad, C.create_string_buffer(packet), len(packet))
                self.last_effect[key] = effect
        elif action == "led":
            color = [round(bounded(data.get(c, 0), 0, 255)) for c in ("red", "green", "blue")]
            self.led(pad, *color)
        elif action in ("stop", "rumbleStop"):
            self.rumble(pad, 0, 0, 0)
            self.trigger(pad, 0, 0, 0)
            if action == "stop" and self.pad_type(pad) == 7:
                self.clear_adaptive(pad)
                self.last_effect.pop(key, None)

    def stop_all(self):
        self.wheels.stop_all()
        for key in list(self.devices):
            self.command({"index": key, "action": "stop"})

    def close(self):
        for key in list(self.devices):
            self.close_device(key)
        self.quit()
