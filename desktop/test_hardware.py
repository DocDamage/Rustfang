"""Native SDL audio, bounded haptic fixture, Steam flat-ABI and HTTP bridge integration tests."""
import ctypes as C
import math
import json
import sys
import urllib.request
import urllib.error
from urllib.parse import urlsplit, parse_qs
import os
from pathlib import Path
import subprocess
import tempfile
import time
from sdl_input import SDLInput
from speaker import ControllerSpeaker, SpeakerRouter, cue_pcm, RATE
from wheel_feedback import WheelFeedback, force_effect, CONSTANT, SPRING, TTL_MS, Effect
from steam_input import SteamInput, MANIFEST
from steam_runtime import AnalogData, DigitalData, MotionData

ROOT = Path(__file__).resolve().parent


def test_audio():
    os.environ["SDL_AUDIODRIVER"] = "dummy"
    sdl = SDLInput()
    speaker = ControllerSpeaker(sdl)
    try:
        names = speaker.names()
        assert names, "SDL dummy output missing"
        speaker.select(names[0])
        assert speaker.play("flip", 1)
        assert speaker.size(speaker.device) > 0
        assert not speaker.play("hurt", 1), "rate limit failed"
        speaker.stop()
        assert speaker.size(speaker.device) == 0
        pcm = cue_pcm("hurt", 100)
        assert len(pcm) == int(RATE * .13) * 2
        assert max(abs(v) for v in memoryview(pcm).cast("h")) <= 8192
        assert cue_pcm("invalid", 1) == b""
        router = SpeakerRouter([speaker])
        pads = [{"index": 12}, {"index": 13}]
        router.update(pads)
        assert pads[0]["speaker"] and not pads[1]["speaker"]
        router.update([pads[1]])
        assert pads[1]["speaker"]
    finally:
        speaker.close()
        sdl.close()
    print("SDL dummy audio endpoint, PCM limiter, routing and stop: PASS")


class FakeHaptic:
    def __init__(self):
        self.calls = []
    def fn(self, name, result, *args, optional=False):
        def run(*values):
            self.calls.append((name, values))
            if name == "JoystickIsHaptic": return 1
            if name == "HapticOpenFromJoystick": return 42
            if name == "HapticQuery": return CONSTANT
            if name == "HapticNewEffect": return 7
            return 0
        return run


def test_wheel():
    constant = force_effect(CONSTANT, 99, 99)
    assert constant.constant.length == TTL_MS and abs(constant.constant.level) <= 9831
    spring = force_effect(SPRING, 0, 99)
    assert spring.condition.right_sat[0] <= 9831
    assert force_effect(CONSTANT, math.nan, 0).constant.level == 0
    fake = FakeHaptic()
    tick = [1.]
    wheel = WheelFeedback(fake, lambda: tick[0])
    assert wheel.send(12, 1, -.1, .1)
    assert wheel.devices[12][-1] == 1 + TTL_MS / 1000
    assert any(name == "HapticRunEffect" for name, _ in fake.calls)
    tick[0] = 2.
    wheel.tick()
    assert not wheel.devices
    assert [name for name, _ in fake.calls[-3:]] == ["HapticStopEffect", "HapticDestroyEffect", "HapticClose"]
    assert wheel.send(12, 1, .1, .1)
    wheel.send(12, 1, 0, 0)
    assert not wheel.devices
    print("Force feedback cap, native effect ABI fixture, expiry and explicit stop: PASS")


def test_steam():
    assert (C.sizeof(AnalogData), C.sizeof(DigitalData), C.sizeof(MotionData)) == (13, 2, 40)
    with tempfile.TemporaryDirectory() as tmp:
        lib = Path(tmp) / "mock_steam.so"
        subprocess.run(["cc", "-shared", "-fPIC", str(ROOT / "tests/mock_steam_api.c"), "-o", str(lib)], check=True)
        backend = SteamInput(runtime=str(lib))
        try:
            mock = backend.provider.lib
            mock.rf_test_state.argtypes = [C.c_int, C.c_float, C.c_int, C.c_float]
            pads = backend.snapshot()
            assert len(pads) == 1 and "DualSense" in pads[0]["id"]
            idx = pads[0]["index"]
            assert mock.rf_test_context() == 3
            assert abs(pads[0]["gyro"][1] - math.radians(1000)) < 1e-5
            backend.command({"index": idx, "action": "context", "context": 0})
            mock.rf_test_state(1, .8, 1, .4)
            pad = backend.snapshot()[0]
            assert mock.rf_test_context() == 1 and pad["buttons"][5] == 1
            assert abs(pad["buttons"][7] - .8) < 1e-5 and abs(pad["axes"][0] - .4) < 1e-5
            backend.command({"index": idx, "action": "rumble", "low": .5, "duration": 1})
            assert mock.rf_test_rumble() > 0
            time.sleep(.01)
            backend.snapshot()
            assert mock.rf_test_rumble() == 0
            mock.rf_test_state(0, 0., 0, 0.)
            assert backend.snapshot() == [] and not backend.handles
            mock.rf_test_state(1, 0., 0, 0.)
            assert backend.snapshot()[0]["index"] == idx
        finally:
            backend.close()
    assert MANIFEST.read_text().startswith('"Action Manifest"')
    print("Compiled Steam flat-API fixture: manifest, action contexts, axes, gyro, rumble, reconnect: PASS")


def test_bridge():
    with tempfile.TemporaryDirectory() as tmp:
        lib = Path(tmp) / "mock_steam.so"
        subprocess.run(["cc", "-shared", "-fPIC", str(ROOT / "tests/mock_steam_api.c"), "-o", str(lib)], check=True)
        env = dict(os.environ, SDL_AUDIODRIVER="dummy")
        process = subprocess.Popen([sys.executable, str(ROOT / "launch.py"), "--steam-runtime", str(lib),
                                    "--speaker", "System audio output device", "--no-browser", "--port", "0"],
                                   stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, env=env)
        try:
            url = urlsplit(process.stdout.readline().strip())
            assert url.scheme == "http" and url.hostname == "127.0.0.1"
            origin = f"{url.scheme}://{url.netloc}"
            key = parse_qs(url.query)["native"][0]
            headers = {"X-Rustfang-Key": key, "Content-Type": "application/json"}
            try:
                urllib.request.urlopen(origin + "/__native/pads", timeout=2)
                assert False, "Unauthenticated native request accepted"
            except urllib.error.HTTPError as e:
                assert e.code == 403
            for attempt in range(40):
                req = urllib.request.Request(origin + "/__native/pads", headers=headers)
                pads = json.load(urllib.request.urlopen(req, timeout=2))
                if pads:
                    break
                time.sleep(.025)
            assert pads and pads[0]["speaker"]
            index = pads[0]["index"]
            for action in ({"action": "speaker", "cue": "flip", "volume": .25},
                           {"action": "context", "context": 1}, {"action": "rumbleStop"}, {"action": "stop"}):
                req = urllib.request.Request(origin + "/__native/effect", headers=headers,
                                             data=json.dumps(dict(action, index=index)).encode())
                with urllib.request.urlopen(req, timeout=2) as response:
                    assert response.status == 204
            time.sleep(.05)
        finally:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()
                raise
    print("Real local launcher HTTP authentication, Steam device and speaker/effect dispatch: PASS")


if __name__ == "__main__":
    test_audio()
    test_wheel()
    test_steam()
    test_bridge()
