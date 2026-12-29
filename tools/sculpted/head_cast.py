"""Reference surfaces from the two art/heads libraries, keyed by turnaround ID."""

HEADS = {
    # Square jaw, deep chin. The original Hellblock has its own hand sculpt.
    'hellblock-alt': 'Man 2',
    # Long, weathered nose under the cap.
    'gallows': 'Man 5',
    'gallows-alt': 'Man 5',
    # Narrow oval and pointed chin.
    'skidrift': 'Woman 2',
    'skidrift-alt': 'Woman 2',
    # Mature cheeks and brow.
    'blacktop': 'Man 6',
    'blacktop-alt': 'Man 6',
    'warbringer': 'Woman 5',
    'warbringer-alt': 'Woman 5',
    # Long lower face, high cheekbones.
    'skyhook': 'Woman 2',
    'skyhook-alt': 'Woman 2',
    'lowblow': 'Woman 1',
    'lowblow-alt': 'Woman 1',
    # Carnival faces. Preserve their original makeup and prop noses.
    'till': 'Man 5',
    'till-alt': 'Man 5',
    'punchline': 'Man 4',
    'punchline-alt': 'Man 4',
    'highwire': 'Woman 3',
    'highwire-alt': 'Woman 3',
    # Human Nightmare principals, before transformation.
    'whistlestop': 'Man 2',
    'mayfly': 'Woman 1',
    'dock-brawler': 'Man 2',
    'tall-order': 'Woman 2',
    'baker-street': 'Man 3',
}

# The species or mask supplies the facial planes. The fitted mesh retains its own beak,
# tusks, antennae, visor, teeth and expression controls.
OTHER = {
    'sawtooth': ('Shark', 'Shark'),
    'pallbearer': ('Ghost_Skull', 'skull'),
    'guttermaw': ('Frog', 'Frog'),
    'greasetrap': ('Pig', 'Pig'),
    'tombhaul': ('Orc', 'Orc'),
    'skyreaver': ('Pigeon', 'Pigeon'),
    'machwraith': ('Ghost', 'Ghost'),
    'earthmover': ('Goleling_Evolved', 'Goleling_Evolved'),
    'railreaper': ('Woman 5', 'skull'),
    'frostbite': ('Woman 6', 'Woman 6'),
    'backdraft': ('Dragon_Evolved', 'Dragon_Evolved'),
    'undertow': ('Squidle', 'Squidle'),
    'graveworm': ('Mole', 'Mole'),
    'iron-tithe': ('Demon', 'Demon'),
    'prismwrit': ('Woman 3', 'Woman 3'),
    'whistlestop': (None, 'plague-doctor-mask'),
    'mayfly': (None, 'Armabee_Evolved'),
    'dock-brawler': (None, 'Orc'),
    'tall-order': (None, 'plague-doctor-mask'),
    'blue-note': ('Woman 4', 'Wolf'),
    'scent-trail': ('Husky', 'Wolf'),
    'honey-run': ('Panda', 'Panda'),
    'vesper': ('Man 5', 'Demon'),
    'prometheus': ('Man 2', 'Man 2'),
    'baker-street': (None, 'Wolf'),
    'whistlestop-ii': ('Rat', 'skull'),
    'mayfly-ii': ('Rat', 'Ghost_Skull'),
    'ranger': ('Husky', 'Wolf'),
    'bramble': ('Panda', 'Panda'),
}
FITS = {key+suffix: name for key, pair in OTHER.items()
        for suffix, name in zip(('', '-alt'), pair) if name}
HEADS.update(FITS)

