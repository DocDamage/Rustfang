"""Della Delay, Iron Express."""
from .railreaper import GROUND,PAGE,SHEET,build as railreaper


def build(sheet):
    return railreaper(sheet,alt=True)
