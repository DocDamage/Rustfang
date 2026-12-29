"""Bubba Crypt's Bone Crusher wrestling gear."""
from cast.tombhaul import GROUND, PAGE, SHEET, ZOOM, build as dress


def build(sheet):
    return dress(sheet, alt=True)
