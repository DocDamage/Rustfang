"""Explicit SDL playback endpoint for short, original controller notification cues."""
import ctypes as C
import math
import struct
import time

RATE = 48000
# Discrete non-musical notification sounds, never soundtrack or microphone audio.
CUES = {"flip": (420, 920, .13), "hurt": (230, 130, .13), "crash": (160, 75, .16),
        "perfect": (950, 1250, .10), "cue": (1000, 1000, .08), "shoot": (650, 260, .08),
        "clash": (330, 510, .14), "low": (290, 290, .18), "ready": (560, 820, .10)}


class AudioSpec(C.Structure):
    _fields_ = [("freq", C.c_int), ("format", C.c_uint16), ("channels", C.c_uint8),
                ("silence", C.c_uint8), ("samples", C.c_uint16), ("padding", C.c_uint16),
                ("size", C.c_uint32), ("callback", C.c_void_p), ("userdata", C.c_void_p)]


def cue_pcm(name, volume, rate=RATE):
    if name not in CUES:
        return b""
    start, end, length = CUES[name]
    n = int(rate * length)
    gain = min(.25, max(0., float(volume))) * 32767
    audio = bytearray(n * 2)
    for i in range(n):
        t = i / rate
        envelope = min(1, t / .006, (length - t) / .025)
        phase = 2 * math.pi * (start * t + (end - start) * t * t / (2 * length))
        struct.pack_into("=h", audio, i * 2, round(gain * envelope * math.sin(phase)))
    return bytes(audio)


class ControllerSpeaker:
    def __init__(self, sdl, device_name=None):
        self.device = 0
        self.last = -100.
        self.name = None
        f = sdl.fn
        self.init = f("InitSubSystem", C.c_int, C.c_uint32)
        self.quit = f("QuitSubSystem", None, C.c_uint32)
        self.count = f("GetNumAudioDevices", C.c_int, C.c_int)
        self.get_name = f("GetAudioDeviceName", C.c_char_p, C.c_int, C.c_int)
        self.open = f("OpenAudioDevice", C.c_uint32, C.c_char_p, C.c_int,
                      C.POINTER(AudioSpec), C.POINTER(AudioSpec), C.c_int)
        self.close_device = f("CloseAudioDevice", None, C.c_uint32)
        self.pause = f("PauseAudioDevice", None, C.c_uint32, C.c_int)
        self.queue = f("QueueAudio", C.c_int, C.c_uint32, C.c_void_p, C.c_uint32)
        self.size = f("GetQueuedAudioSize", C.c_uint32, C.c_uint32)
        self.clear = f("ClearQueuedAudio", None, C.c_uint32)
        self.initialized = self.init(0x10) == 0
        if device_name is not None:
            try:
                self.select(device_name)
            except Exception:
                self.close()
                raise

    def names(self):
        if not self.initialized:
            return []
        return [name.decode("utf-8", "replace") for i in range(max(0, self.count(0)))
                if (name := self.get_name(i, 0))]

    def select(self, name):
        if name not in self.names():
            raise RuntimeError(f"Playback endpoint not found: {name}. Use --list-audio.")
        spec = AudioSpec(freq=RATE, format=0x8010 if __import__("sys").byteorder == "little" else 0x9010,
                         channels=1, samples=512)
        got = AudioSpec()
        self.device = self.open(name.encode(), 0, C.byref(spec), C.byref(got), 0)
        if not self.device:
            raise RuntimeError(f"Could not open playback endpoint: {name}")
        self.name = name
        self.pause(self.device, 0)

    def play(self, name, volume):
        now = time.monotonic()
        if not self.device or now - self.last < .10 or self.size(self.device) > RATE // 4:
            return False
        pcm = cue_pcm(name, volume)
        if not pcm:
            return False
        self.last = now
        return self.queue(self.device, C.create_string_buffer(pcm), len(pcm)) == 0

    def stop(self):
        if self.device:
            self.clear(self.device)

    def close(self):
        if self.device:
            self.stop()
            self.close_device(self.device)
            self.device = 0
        if self.initialized:
            self.quit(0x10)
            self.initialized = False


class SpeakerRouter:
    def __init__(self, speakers):
        self.speakers = speakers
        self.assigned = {}

    def update(self, pads):
        connected = {p["index"] for p in pads}
        for index in list(self.assigned):
            if index not in connected:
                self.assigned.pop(index).stop()
        occupied = set(self.assigned.values())
        free = [s for s in self.speakers if s not in occupied and s.device]
        for p in pads:
            index = p["index"]
            if index not in self.assigned and free:
                self.assigned[index] = free.pop(0)
            p["speaker"] = index in self.assigned

    def command(self, data):
        speaker = self.assigned.get(int(data["index"]))
        if not speaker:
            return
        action = data.get("action")
        if action == "speaker":
            speaker.play(data.get("cue", ""), data.get("volume", 0))
        elif action in ("stop", "speakerStop"):
            speaker.stop()

    def stop_all(self):
        for s in self.speakers:
            s.stop()

    def close(self):
        for s in self.speakers:
            s.close()
