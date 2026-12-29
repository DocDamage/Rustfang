"""Midnight Ronin, the alternate fitting for Leon Lacquer."""
from .blacktop import build as lacquer

SHEET,GROUND='10-blacktop.webp',989
PAGE=dict(views=(205,485,773),turned=True)


def build(sheet):
    return lacquer(sheet,True)
