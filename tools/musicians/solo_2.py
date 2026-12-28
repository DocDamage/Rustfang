"""The solo rappers on sheets 09 to 11. Set out like vol_1.py."""


def rounded(faces, sides):
    """Boxes to drop around a crown in the middle of these columns: seen from the front or back, and from the side."""
    out = []
    for top, end, front, side in ((56, 72, 0, 0), (72, 74, 11, 10), (74, 76, 16, 15), (76, 79, 20, 19), (79, 83, 23, 22), (83, 112, 26, 25)):
        for x, half in [(x, front) for x in faces]+[(x, side) for x in sides]:
            out += [(x-80, top, x-half, end), (x+max(half, 29 if x in sides and top > 82 else 0), top, x+80, end)]
    return out


ACTS = {
    'indigo-quill': ('vol-2/Solo/09_Indigo_Quill.png', {
        'mu-indigo-quill': dict(box=(20, 60, 1114, 1004), cuts=(334, 602, 822), height=1.92, floor=983, drop=((1118, 60, 1136, 112),), fix=dict(
            wild=True, arms=((185, 28, 25), (200, 28, 24), (217, 34, 33), (230, 42, 41), (247, 43, 42), (260, 43, 42), (277, 46, 45)))),
    }),
    'gravel-jack': ('vol-2/Solo/10_Gravel_Jack.png', {
        'mu-gravel-jack': dict(box=(20, 62, 1084, 1000), cuts=(327, 576, 774), height=1.9, floor=960,
                               drop=((228, 434, 246, 466),), keep=((146, 160, 196, 215),), fix=dict(
            wild=True, arms=((160, 38, 37), (180, 41, 40), (210, 47, 43), (230, 51, 47), (250, 54, 49), (267, 50, 47), (285, 53, 48)))),
    }),
    'mothbyte': ('vol-2/Solo/11_Mothbyte.png', {
        # Two buns, and a head has only one top: `rounded` takes them off down to the hair on the skull.
        'mu-mothbyte': dict(box=(20, 56, 1102, 1000), cuts=(324, 581, 791), height=1.78, floor=973, fray=.13,
                            drop=rounded((171, 1189), (505, 855)), fix=dict(
            wild=True)),
    }),
}
