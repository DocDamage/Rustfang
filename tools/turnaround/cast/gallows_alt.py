"""Chain Marshal. Hank's high-visibility industrial duster and winch rig."""
from cast import gallows

SHEET, GROUND = gallows.SHEET, gallows.GROUND
PAGE = dict(views=(202, 500, 814), turned=True)


def build(sheet):
    return gallows.build(sheet, alt=True)
