"""Steam Input device lifecycle, action contexts and bounded haptics for either native runtime."""
import ctypes as C
import time
from pathlib import Path
from sdl_input import bounded
from steam_runtime import SteamRuntime

FAMILIES = {1: "Steam Controller", 2: "Xbox 360", 3: "Xbox One", 4: "Generic",
            5: "PS4", 6: "Apple", 7: "Android", 8: "Switch Joy-Con", 9: "Switch Joy-Con",
            10: "Switch Pro", 11: "Remote Play", 12: "PS3", 13: "PS5 DualSense",
            14: "Steam Deck", 15: "SteamOS handheld", 16: "Switch 2 Pro", 17: "Steam Controller 2026"}
MANIFEST = Path(__file__).resolve().parent / "steam" / "action_manifest.vdf"


class CompiledBridge:
    def __init__(self, bridge):
        self.lib = C.CDLL(bridge)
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

    def initialize(self, manifest):
        if not self.lib.rf_init():
            raise RuntimeError("Steam Input could not initialize; launch with a configured Steam app")
        if not self.lib.rf_manifest(str(Path(manifest).resolve()).encode()):
            self.close()
            raise RuntimeError("Steam Input action manifest could not be loaded")

    def scan(self):
        handles = (C.c_uint64 * 16)()
        count = max(0, min(16, self.lib.rf_scan(handles)))
        return list(handles[:count])

    def read(self, handle, context):
        axes, values, gyro = (C.c_float * 4)(), (C.c_float * 23)(), (C.c_float * 3)()
        if not self.lib.rf_read(handle, context, axes, values, gyro):
            return None
        return list(axes), list(values), list(gyro)

    def family(self, handle):
        return self.lib.rf_type(handle)

    def rumble(self, *args):
        self.lib.rf_rumble(*args)

    def color(self, *args):
        self.lib.rf_led(*args)

    def close(self):
        self.lib.rf_close()


class SteamInput:
    def __init__(self, bridge=None, manifest=None, runtime=None, provider=None):
        self.provider = provider or (SteamRuntime(runtime) if runtime else CompiledBridge(bridge))
        self.handles = {}
        self.deadlines = {}
        self.contexts = {}
        self.provider.initialize(manifest or MANIFEST)

    def snapshot(self):
        handles = set(self.provider.scan())
        out = []
        for slot, handle in list(self.handles.items()):
            if handle not in handles:
                self.command({"index": slot, "action": "stop"})
                self.contexts.pop(slot, None)
                self.handles.pop(slot)
                if hasattr(self.provider, "contexts"):
                    self.provider.contexts.pop(handle, None)
        for handle in sorted(handles):
            if handle not in self.handles.values():
                slot = next(i for i in range(1000, 1100) if i not in self.handles)
                self.handles[slot] = handle
            slot = next(i for i, h in self.handles.items() if h == handle)
            context = self.contexts.get(slot, 2)
            result = self.provider.read(handle, context)
            if result is None:
                continue
            axes, values, gyro = result
            family = FAMILIES.get(self.provider.family(handle), "Steam Input")
            out.append(dict(index=slot, id=f"{family} (Steam Input {slot})", connected=True, mapping="standard",
                            axes=axes, buttons=values, gyro=gyro, native=True, adaptive=False, forceFeedback=False,
                            steamContext=context))
        for slot, deadline in list(self.deadlines.items()):
            if time.monotonic() >= deadline:
                self.command({"index": slot, "action": "rumbleStop"})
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
            self.provider.rumble(handle, *(round(bounded(data.get(c, 0)) * 65535)
                                          for c in ("low", "high", "left", "right")))
            self.deadlines[slot] = time.monotonic() + bounded(data.get("duration", 0), 0, 250) / 1000
        elif action == "led":
            self.provider.color(handle, *(round(bounded(data.get(c, 0), 0, 255)) for c in ("red", "green", "blue")))
        elif action in ("stop", "rumbleStop"):
            self.provider.rumble(handle, 0, 0, 0, 0)
            self.deadlines.pop(slot, None)

    def stop_all(self):
        for slot in self.handles:
            self.command({"index": slot, "action": "stop"})

    def close(self):
        self.stop_all()
        self.provider.close()
