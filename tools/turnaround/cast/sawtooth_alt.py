"""Vivi Gnash in the Reef Ripper tailcoat."""
from pathlib import Path

from sheet import Sheet
from portrait.cut import fabric
from portrait.reef_face import styled_features
from portrait.reef_costume import garments
from portrait.reef_armor import details
from .sawtooth import pose, SHEET as NEUTRAL, GROUND as FLOOR, PAGE as MEASURE

SHEET, GROUND = '02-sawtooth.webp', 991
PAGE = dict(views=(212, 470, 799))


def build(sheet):
    root = Path(__file__).resolve().parents[3]
    neutral = Sheet(root/'docs/images/drivers/turnarounds'/NEUTRAL, FLOOR, **MEASURE)
    f = pose(neutral)
    source = fabric('sawtooth-alt-wardrobe.png')
    garments(f, source, fabric('sawtooth-reference.png'), fabric('sawtooth-wardrobe.png'))
    styled_features(f)
    details(f, source)
    return f
