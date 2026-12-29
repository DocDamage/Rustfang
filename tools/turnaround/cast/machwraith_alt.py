"""Neon Revenant shares Jet Hollow's measured joints."""
from .machwraith import GROUND, PAGE, SHEET, ZOOM, build as jet


def build(sheet):
    return jet(sheet, alt=True)
