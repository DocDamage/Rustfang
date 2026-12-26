"""Exercise real SDL2 virtual joystick discovery, normalized axes, hot unplug and trigger packet."""
import ctypes as C
from sdl_input import SDLInput, dualsense_effect

packet = dualsense_effect(2, -1)
assert len(packet) == 47 and packet[10:13] == bytes((5, 0, 0))
assert packet[21:24] == bytes((1, 0, 110))
backend = SDLInput()
try:
    attach = backend.fn("JoystickAttachVirtual", C.c_int, C.c_int, C.c_int, C.c_int, C.c_int)
    detach = backend.fn("JoystickDetachVirtual", C.c_int, C.c_int)
    set_axis = backend.fn("JoystickSetVirtualAxis", C.c_int, C.c_void_p, C.c_int, C.c_int16)
    index = attach(0, 6, 16, 1)
    assert index >= 0
    key = backend.device_id(index)
    assert any(p["index"] == key for p in backend.snapshot())
    _, joy = backend.devices[key]
    assert set_axis(joy, 0, 16384) == 0
    pad = next(p for p in backend.snapshot() if p["index"] == key)
    assert abs(pad["axes"][0] - 0.5) < 0.01, pad
    assert detach(index) == 0
    assert not any(p["index"] == key for p in backend.snapshot())
finally:
    backend.close()
print("SDL native virtual joystick and bounded DualSense packet: PASS")
