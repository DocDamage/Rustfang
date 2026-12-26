"""Optional direct Steam Input SDK provider. It maps the SDK actions into the normalized gamepad interface."""
import ctypes as C
import time
from sdl_input import bounded


class SteamInput:
    def __init__(self, bridge, manifest=None):
        self.lib = C.CDLL(bridge)
        self.handles = {}
        self.deadlines = {}
        self.contexts = {}
        self.lib.rf_init.restype = C.c_int
        self.lib.rf_scan.argtypes = [C.POINTER(C.c_uint64)]
        self.lib.rf_read.argtypes = [C.c_uint64, C.c_int, C.POINTER(C.c_float),
                                     C.POINTER(C.c_float), C.POINTER(C.c_float)]
        self.lib.rf_type.argtypes = [C.c_uint64]
        self.lib.rf_rumble.argtypes = [C.c_uint64] + [C.c_uint16] * 4
        self.lib.rf_led.argtypes = [C.c_uint64] + [C.c_uint8] * 3
        self.lib.rf_manifest.argtypes = [C.c_char_p]
        self.lib.rf_manifest.restype = C.c_int
        for name in ("rf_rumble", "rf_led", "rf_close"):
            getattr(self.lib, name).restype = None
        if not self.lib.rf_init():
            raise RuntimeError("Steam Input could not initialize; launch with a configured Steam app and SDK")
        if manifest and not self.lib.rf_manifest(manifest.encode()):
            self.close()
            raise RuntimeError("Steam Input action manifest could not be loaded")

    def snapshot(self):
        handles = (C.c_uint64 * 16)()
        count = max(0, min(16, self.lib.rf_scan(handles)))
        out = []
        known = set(self.handles.values())
        for handle in handles[:count]:
            if handle not in known:
                slot = next(i for i in range(1000, 1100) if i not in self.handles)
                self.handles[slot] = handle
            slot = next(i for i, h in self.handles.items() if h == handle)
            axes, values, gyro = (C.c_float * 4)(), (C.c_float * 23)(), (C.c_float * 3)()
            if not self.lib.rf_read(handle, self.contexts.get(slot, 2), axes, values, gyro):
                continue
            family = {1: "Steam Controller", 2: "Xbox 360", 3: "Xbox One", 4: "Generic",
                      5: "PS4", 6: "Apple", 7: "Android", 8: "Switch Joy-Con", 9: "Switch Joy-Con",
                      10: "Switch Pro", 12: "PS5 DualSense", 13: "Steam Deck"}.get(self.lib.rf_type(handle), "Steam Input")
            out.append(dict(index=slot, id=f"{family} (Steam Input {slot})", connected=True, mapping="standard",
                            axes=list(axes), buttons=list(values), gyro=list(gyro), native=True, adaptive=False))
        for slot, deadline in list(self.deadlines.items()):
            if time.monotonic() >= deadline:
                self.command({"index": slot, "action": "stop"})
        return out

    def command(self, data):
        slot = int(data["index"])
        handle = self.handles.get(slot)
        if handle is None:
            return
        action = data.get("action")
        if action == "context":
            self.contexts[slot] = int(bounded(data.get("context", 2), 0, 2))
        elif action == "rumble":
            self.lib.rf_rumble(handle, *(round(bounded(data.get(c, 0)) * 65535)
                                         for c in ("low", "high", "left", "right")))
            self.deadlines[slot] = time.monotonic() + bounded(data.get("duration", 0), 0, 250) / 1000
        elif action == "led":
            self.lib.rf_led(handle, *(round(bounded(data.get(c, 0), 0, 255)) for c in ("red", "green", "blue")))
        elif action == "stop":
            self.lib.rf_rumble(handle, 0, 0, 0, 0)
            self.deadlines.pop(slot, None)

    def stop_all(self):
        for slot in self.handles:
            self.command({"index": slot, "action": "stop"})

    def close(self):
        self.lib.rf_close()
