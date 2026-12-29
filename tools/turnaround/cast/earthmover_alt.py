"""The Excavator uses the same measured quarry-worker fit."""
from .earthmover import GROUND, PAGE, SHEET, ZOOM, build as grade


def build(sheet):
    return grade(sheet, alt=True)
