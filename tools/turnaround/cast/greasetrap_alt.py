"""Inferno Chef. The furnace armour fits Gino's shared body and joints."""
from cast import greasetrap

SHEET,GROUND='06-greasetrap.webp',greasetrap.GROUND
PAGE=dict(views=(207,511,809),split=(388,626))


def build(sheet):
    return greasetrap.build(sheet,alt=True)
