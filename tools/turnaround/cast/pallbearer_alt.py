"""Silas Wake in his Black Requiem robes."""
from pathlib import Path
from sheet import Sheet
from portrait.wake_costume import wardrobe
from .pallbearer import pose, SHEET as NEUTRAL, GROUND as FLOOR, PAGE as VIEW

SHEET, GROUND = '03-pallbearer.webp', 980
PAGE = dict(views=(205, 495, 794))


def build(_sheet):
    root = Path(__file__).resolve().parents[3]
    f = pose(Sheet(root/'docs/images/drivers/turnarounds'/NEUTRAL, FLOOR, **VIEW))
    wardrobe(f, True)
    return f
