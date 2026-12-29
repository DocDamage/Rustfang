"""Sal Bellows in his derby outfit, Ash Marauder."""
from .hellblock import pose, SHEET, PAGE, GROUND, SKIN
from portrait.cut import fabric
from portrait.derby import vest, stand, cinch
from portrait.fender import arms, plates
from portrait.pit import trousers


def build(sheet):
    # The two outfits share Sal's skeleton, including the grip, eye line and knee pivots.
    f = pose(sheet)
    sample = fabric('hellblock-alt-wardrobe.png')
    vest(f, sample, SKIN)
    stand(f, sample)
    cinch(f, sample)
    arms(f, sample)
    plates(f, sample)
    trousers(f, sample)
    return f
