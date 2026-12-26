"""SDL2 force-feedback torque with a hardware duration, per-device watchdog and conservative cap."""
import ctypes as C
import math
import time

CONSTANT = 1
SPRING = 1 << 7
MAX_FORCE = .30
TTL_MS = 120


class Direction(C.Structure):
    _fields_ = [("type", C.c_uint8), ("dir", C.c_int32 * 3)]


class Constant(C.Structure):
    _fields_ = [("type", C.c_uint16), ("direction", Direction), ("length", C.c_uint32),
                ("delay", C.c_uint16), ("button", C.c_uint16), ("interval", C.c_uint16),
                ("level", C.c_int16), ("attack_length", C.c_uint16), ("attack_level", C.c_uint16),
                ("fade_length", C.c_uint16), ("fade_level", C.c_uint16)]


class Condition(C.Structure):
    _fields_ = [("type", C.c_uint16), ("direction", Direction), ("length", C.c_uint32),
                ("delay", C.c_uint16), ("button", C.c_uint16), ("interval", C.c_uint16),
                ("right_sat", C.c_uint16 * 3), ("left_sat", C.c_uint16 * 3),
                ("right_coeff", C.c_int16 * 3), ("left_coeff", C.c_int16 * 3),
                ("deadband", C.c_uint16 * 3), ("center", C.c_int16 * 3)]


class Effect(C.Union):
    _fields_ = [("constant", Constant), ("condition", Condition), ("storage", C.c_uint64 * 16)]


def force_effect(kind, force, spring):
    e = Effect()
    f = max(-MAX_FORCE, min(MAX_FORCE, float(force))) if math.isfinite(float(force)) else 0
    s = max(0, min(MAX_FORCE, float(spring))) if math.isfinite(float(spring)) else 0
    if kind == CONSTANT:
        e.constant.type = CONSTANT
        e.constant.direction.type = 1  # SDL_HAPTIC_CARTESIAN
        e.constant.direction.dir[0] = 1
        # SDL direction describes source of force, not applied direction.
        e.constant.level = round(-f * 32767)
        e.constant.length = TTL_MS
    else:
        e.condition.type = SPRING
        e.condition.length = TTL_MS
        e.condition.right_sat[0] = e.condition.left_sat[0] = round(s * 32767)
        e.condition.right_coeff[0] = e.condition.left_coeff[0] = round(s * 32767)
    return e


class WheelFeedback:
    def __init__(self, sdl, clock=time.monotonic):
        self.clock = clock
        self.devices = {}
        f = sdl.fn
        P, I = C.c_void_p, C.c_int
        self.available = f("InitSubSystem", I, C.c_uint32)(0x1000) == 0
        self.is_haptic = f("JoystickIsHaptic", I, P, optional=True)
        self.open = f("HapticOpenFromJoystick", P, P, optional=True)
        self.query = f("HapticQuery", C.c_uint, P, optional=True)
        self.create = f("HapticNewEffect", I, P, P, optional=True)
        self.update = f("HapticUpdateEffect", I, P, I, P, optional=True)
        self.run = f("HapticRunEffect", I, P, I, C.c_uint32, optional=True)
        self.stop = f("HapticStopEffect", I, P, I, optional=True)
        self.destroy = f("HapticDestroyEffect", None, P, I, optional=True)
        self.close = f("HapticClose", None, P, optional=True)

    def probe(self, joy):
        return self.available and self.is_haptic(joy) == 1

    def send(self, key, joy, torque, spring):
        if not all(math.isfinite(float(v)) for v in (torque, spring)):
            self.clear(key)
            return False
        if not torque and not spring:
            self.clear(key)
            return True
        if key not in self.devices:
            if not self.probe(joy):
                return False
            handle = self.open(joy)
            if not handle or handle == -1:
                return False
            caps = self.query(handle)
            kind = CONSTANT if caps & CONSTANT else SPRING if caps & SPRING else 0
            if not kind:
                self.close(handle)
                return False
            # Effect amplitudes capped independently; no global amplifier boost.
            effect = force_effect(kind, torque, spring)
            ident = self.create(handle, C.byref(effect))
            if ident < 0:
                self.close(handle)
                return False
            self.devices[key] = (handle, ident, kind, 0)
        handle, ident, kind, _ = self.devices[key]
        effect = force_effect(kind, torque, spring)
        if self.update(handle, ident, C.byref(effect)) < 0 or self.run(handle, ident, 1) < 0:
            self.clear(key)
            return False
        self.devices[key] = (handle, ident, kind, self.clock() + TTL_MS / 1000)
        return True

    def tick(self):
        for key, (_, _, _, deadline) in list(self.devices.items()):
            if self.clock() >= deadline:
                self.clear(key)

    def clear(self, key):
        item = self.devices.pop(key, None)
        if item:
            handle, ident, _, _ = item
            self.stop(handle, ident)
            self.destroy(handle, ident)
            self.close(handle)

    def stop_all(self):
        for key in list(self.devices):
            self.clear(key)
