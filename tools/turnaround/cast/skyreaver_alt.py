"""Storm Kestrel shares Major Kite's bind pose and cranial proportions."""
from .skyreaver import GROUND, PAGE, SHEET, ZOOM, build as kite


def build(sheet):
    return kite(sheet, alt=True)
