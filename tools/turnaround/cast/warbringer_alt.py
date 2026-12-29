"""Siege Commander is Ida Barrage's parade fitting."""
from .warbringer import build as ida

SHEET,GROUND='12-warbringer.webp',973
PAGE=dict(views=(205,497,835),turned=True)


def build(sheet):
    return ida(sheet,True)
