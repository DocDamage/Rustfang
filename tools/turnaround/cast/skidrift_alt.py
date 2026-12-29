"""Nell Switch in her Redline Phantom leathers."""
from cast import skidrift

SHEET,GROUND='08-skidrift.webp',skidrift.GROUND
PAGE=dict(views=(184,460,722),turned=True,flip_back=228)


def build(sheet):
    return skidrift.build(sheet,alt=True)
