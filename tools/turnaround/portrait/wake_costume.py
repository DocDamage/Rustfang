"""Fitted wardrobe and changing regalia for Silas Wake."""
from .cut import fabric
from .wake_body import neck, vest, sleeves, trousers
from .wake_coat import torso, collar, train, capelet, cravat, watches
from .wake_hair import hair, veil
from .wake_requiem import balustrade, coffin, mitre, robe, rosary, stoles


def wardrobe(f, alt):
    photo = fabric('pallbearer-reference.png')
    sample = fabric('pallbearer-alt-wardrobe.png' if alt else 'pallbearer-wardrobe.png')
    neck(f, photo)
    vest(f, alt)
    sleeves(f, alt)
    trousers(f, alt)
    if not alt:
        torso(f, sample)
    collar(f, alt)
    cravat(f, alt)
    hair(f, photo, alt)
    veil(f, sample, alt)
    if alt:
        robe(f, sample)
        coffin(f)
        balustrade(f)
        mitre(f)
        stoles(f)
        rosary(f)
    else:
        train(f, sample)
        capelet(f)
        watches(f)
