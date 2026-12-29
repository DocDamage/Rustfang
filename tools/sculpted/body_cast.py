"""Build references from art/bodies/bodies.blend for the clothed driver rigs.

Match the frame under the costume. Limb lengths, paws, extra limbs and other
species-specific geometry belong to the individual driver turnaround.
"""

_BASE = {
    'hellblock': 'Man 2 strong',
    'sawtooth': 'Woman 1 slim',
    'pallbearer': 'Man 4 old',
    'gallows': 'Man 0',
    'guttermaw': 'Man 3 heavy',
    'greasetrap': 'Man 3 heavy',
    'tombhaul': 'Man 2 strong',
    'skidrift': 'Woman 1 slim',
    'skyreaver': 'Man 1 slim',
    'blacktop': 'Man 1 slim',
    'machwraith': 'Man 1 slim',
    'warbringer': 'Woman 2 strong',
    'earthmover': 'Man 3 heavy',
    'railreaper': 'Woman 1 slim',
    'frostbite': 'Woman 4 old',
    'backdraft': 'Woman 2 strong',
    'skyhook': 'Woman 1 slim',
    'undertow': 'Woman 3 heavy',
    'lowblow': 'Woman 2 strong',
    'graveworm': 'Woman 4 old',
    'iron-tithe': 'Man 2 strong',
    'prismwrit': 'Woman 1 slim',
    'till': 'Man 0',
    'punchline': 'Man 3 heavy',
    'highwire': 'Woman 1 slim',
    'whistlestop': 'Man 0',
    'mayfly': 'Woman 0',
    'dock-brawler': 'Man 2 strong',
    'tall-order': 'Woman 1 slim',
    'blue-note': 'Woman 0',
    'scent-trail': 'Man 1 slim',
    'honey-run': 'Man 3 heavy',
    'vesper': 'Man 4 old',
    'prometheus': 'Man 2 strong',
    'baker-street': 'Man 1 slim',
    'whistlestop-ii': 'Man 0',
    'mayfly-ii': 'Woman 1 slim',
    'ranger': 'Man 0',
    'bramble': 'Man 3 heavy',
}

# Some Nightmare transformations change the build as well as the head.
_TRANSFORMED = {
    'mayfly': 'Woman 1 slim',
    'blue-note': 'Woman 1 slim',
    'scent-trail': 'Man 2 strong',
    'vesper': 'Man 1 slim',
    'baker-street': 'Man 0',
    'ranger': 'Man 2 strong',
}

BODIES = dict(_BASE)
BODIES.update({key + '-alt': _TRANSFORMED.get(key, body) for key, body in _BASE.items()})
