"""Iris Errata, Prismatic Warden. Dimensions are in ALT turnaround pixels."""

from person import bulge, chain, graded, ink, nose, np, rgb, torus

from person import Person

SHEET, GROUND = '22-prismwrit.webp', 1001
PAGE = dict(views=(178, 454, 749), split=(344, 564), paper=((174, 818), (433, 854)))
SKIN, INDIGO, NAVY = rgb(0xCEBDCE), rgb(0x484773), rgb(0x222A43)
CYAN, SILVER = rgb(0x71DEDF), rgb(0xC2B7BB)


def build(sheet):
    f = Person(sheet, 'prismwrit', 0.00231, lit=-1, tone=graded(1.12))
    f.axis_of_head(182, 749)
    trunk = [
        (239, 164, 196, 418, 477),
        (268, 151, 209, 414, 480),
        (286, 122, 235, 404, 489),
        (313, 117, 239, 396, 497),
        (347, 133, 224, 389, 487),
        (380, 143, 214, 393, 482),
        (407, 144, 213, 388, 480),
        (440, 141, 220, 390, 480),
        (471, 138, 221, 393, 485),
        (512, 142, 215, 396, 482),
    ]
    f.pose(
        trunk,
        arm=[
            ('top', 119, 287, 14),
            ('shoulder', 114, 317, 21),
            (109, 356, 16),
            ('elbow', 97, 402, 19),
            (77, 445, 14),
            (68, 481, 13),
            ('wrist', 61, 532, 9),
        ],
        others={
            'left': [(245, 287, 14), (252, 317, 19), (254, 356, 16), (257, 402, 18), (267, 445, 14), (275, 481, 10), (288, 532, 9)],
            'back left': [(682, 287, 14), (675, 317, 18), (664, 356, 15), (659, 402, 18), (645, 445, 15), (634, 481, 12), (619, 532, 9)],
            'back right': [(805, 287, 14), (813, 317, 18), (818, 356, 15), (822, 402, 18), (832, 445, 15), (841, 481, 11), (859, 532, 9)],
        },
        leg_others={
            'left': [
                (204, 480, 19),
                (209, 540, 20),
                (213, 612, 18),
                (206, 705, 17),
                (204, 780, 17),
                (199, 847, 13),
                (199, 893, 15),
                (200, 928, 13),
                (203, 972, 14),
                (206, 999, 19),
            ],
            'back left': [
                (723, 480, 19),
                (721, 540, 20),
                (718, 612, 18),
                (714, 705, 16),
                (713, 780, 17),
                (712, 847, 15),
                (711, 893, 14),
                (713, 928, 14),
                (709, 972, 14),
                (707, 999, 18),
            ],
            'back right': [
                (774, 480, 19),
                (778, 540, 20),
                (781, 612, 18),
                (778, 705, 16),
                (776, 780, 16),
                (773, 847, 14),
                (770, 893, 15),
                (769, 928, 13),
                (770, 972, 13),
                (771, 999, 18),
            ],
        },
        leg=[
            ('hip', 152, 480, 20),
            (149, 540, 20),
            (135, 612, 20),
            ('knee', 142, 705, 18),
            (146, 780, 13),
            (145, 847, 14),
            (147, 893, 17),
            ('ankle', 147, 928, 14),
            (143, 972, 15),
            (142, 999, 19),
        ],
        arm_side=[(477, 287, 16), (485, 325, 18), (481, 360, 17), (471, 406, 20), (463, 454, 14), (460, 491, 13), (463, 532, 10)],
        leg_side=[
            (480, 404, 477),
            (560, 399, 466),
            (620, 399, 459),
            (705, 400, 452),
            (775, 404, 454),
            (844, 416, 462),
            (893, 426, 465),
            (928, 420, 464),
            (970, 411, 469),
            (999, 364, 471),
        ],
        neck=244,
        chin=242,
        crown=169,
        head_col=439,
        face_col=444,
        shoulder_col=462,
        waist=401,
        hip=449,
        arm_x=70,
        leg_x=28,
        toe=383,
    )
    f.torso(f.art(side=False, heal=f.sleeves(0, 170, 2, INDIGO)))
    f.neck(12, 421, 461, f.pick(181, 219, 3))
    f.arms(turn=56, joint=INDIGO, seg=24)
    leg_paint = f.art(turn=57)
    navy_folds = f.cloth(NAVY, 0.55, 8)

    def trousers(t):
        y = f.ground - t.P[..., 1] / f.k
        weight = np.clip((y - 850) / 40, 0, 1)
        return ink.over(navy_folds(t), leg_paint(t), weight)

    f.legs(paint=trousers, side_find=False)
    f.hands(90 / 60, SKIN, nail=0x2A1933, wide=0.65)
    coat(f)
    fittings(f)
    head(f)
    return f


def coat(f):
    tail = chain(
        f, ['prismCloth', 'prismHem', 'prismTrain'], 'hips', [(0, 431, 485), (0, 605, 525), (0, 770, 541), (0, 920, 556)], 'cloth', 1, 1.08
    )
    profile = f.profile(
        [
            (406, 141, 217, 386, 482),
            (454, 128, 226, 385, 492),
            (521, 114, 243, 381, 504),
            (600, 97, 258, 379, 516),
            (688, 76, 276, 378, 524),
            (780, 55, 294, 376, 530),
            (862, 36, 315, 378, 542),
            (935, 25, 321, 382, 552),
        ]
    )
    opening = [(406, 165, 189), (468, 159, 197), (548, 148, 206), (686, 139, 226), (801, 119, 245), (936, 105, 261)]
    weight = f.skirt_weights(416, 883, 0.5, tail)
    hem = [
        (-180, 710),
        (-165, 770),
        (-152, 848),
        (-140, 839),
        (-122, 907),
        (-103, 886),
        (-87, 919),
        (-71, 883),
        (-51, 891),
        (-36, 829),
        (-16, 713),
        (0, 645),
        (16, 740),
        (34, 839),
        (54, 869),
        (72, 926),
        (94, 910),
        (113, 892),
        (132, 872),
        (145, 838),
        (160, 830),
        (180, 710),
    ]
    lining_hem = [(a, min(y + 30 + (abs(a) % 3) * 5, 961)) for a, y in hem]
    f.drape(
        'ragged coat lining',
        profile.grown(-6),
        510,
        lining_hem,
        weight,
        opening=opening,
        paint=f.cloth(0x66566B, 0.54, 8),
        lining=0x302437,
        thick=3,
        seg=52,
        step=12,
    )
    f.drape(
        'indigo coat tails',
        profile,
        418,
        hem,
        weight,
        opening=opening,
        paint=f.art(
            side=True,
            turn=58,
            heal=f.sleeves(113, 270, 3, INDIGO)
            + [('side', [(431, 485), (473, 481), (488, 511), (490, 546), (486, 588), (472, 631), (446, 622), (431, 574)], INDIGO)],
        ),
        lining=0x252039,
        thick=4,
        seg=65,
        step=10,
    )
    collar = [(241, 118, 240, 412, 506), (256, 130, 227, 419, 502), (275, 142, 215, 427, 485), (299, 149, 207, 433, 474)]
    f.drape(
        'angular standing collar',
        collar,
        [(15, 289), (43, 244), (95, 247), (180, 238)],
        299,
        f.trunk_weights(),
        opening=[(241, 157, 201), (299, 170, 185)],
        lining=0x201628,
        thick=4,
        paint=f.art(),
        step=5,
    )


def fittings(f):
    # Flattened metal and glass hoops wrap around the upper sleeves and wrists.
    def band(family, q, row, col, radius, accent, bone, slope):
        center = f.at(q * (f.arm_x if family == 'wrist' else f.arm_x + 5), row, col)
        axis = (q * slope, 0.96, 0.21)

        def paint(t):
            x, y, z = np.moveaxis((t.P - center) / f.k, -1, 0)
            border = np.abs(y - x * -q * slope + z * 0.22)
            c = ink.over(np.broadcast_to(SILVER, t.P.shape), SILVER * 0.57, ink.cover(2.5 - border, 1.0) * 0.75)
            glass = ink.cover(np.abs(x) - radius * 0.7, 1.6) * ink.cover(-z + radius * 0.56, 1.7)
            return ink.over(c, accent, glass * 0.95)

        g = torus(
            f'{family} orbit {q} {row}',
            center,
            axis,
            radius * f.k,
            3.4 * f.k,
            40,
            10,
            ref=(0, 0, 1),
            squash=0.76,
            bones=bone,
            paint=paint,
            crease=48,
        )
        f.add(g)

    for j, q in enumerate((-1, 1)):
        f.cuff('arm', q, 492, 506, 2, name='upper wrist cuff')
        band('shoulder', q, 328, 462, 44, CYAN, f.arm_weights(j), 0.17)
        band('shoulder', q, 371, 462, 48, CYAN, f.arm_weights(j), 0.22)
        band('wrist', q, f.rows_['wrist'] - 2, 458, 29, CYAN, f'hand{j}', 0.16)
    f.patch('prism chest mount', 'front', [(182, 287), (201, 311), (181, 335), (164, 311)], f.body, 8, 5, bones='chest')
    f.patch('back diamond', 'back', [(749, 293), (764, 331), (750, 365), (734, 331)], f.body, 8, 4, bones='chest')
    f.patch('belt buckle', 'front', [(161, 382), (185, 395), (173, 419), (150, 407)], f.body, 8, 3, bones='spine')


def head(f):
    rows = [
        (165, 11, 423, 460),
        (176, 24, 419, 468),
        (189, 28, 417, 470),
        (201, 28, 413, 467),
        (211, 26, 409, 459),
        (222, 20, 413, 450),
        (234, 11, 417, 437),
        (242, 3, 419, 429),
    ]
    skin = f.pick(178, 214, 3)
    f.head(
        rows,
        skin,
        eyes=[(165, 200, 9, 4.4), (197, 199, 10, 4.6)],
        mouth=dict(x=[174, 178, 182, 186, 190], y=[229, 228, 227, 227.5, 229], drop=8),
        bumps=[nose(193, 213, 219, 7.4, 4.1), bulge(17, 208, 8, 6, 2.3, mirror=True)],
        area=[(155, 198), (165, 194), (178, 195), (201, 183), (208, 196), (205, 210), (196, 226), (182, 242), (168, 227), (157, 211)],
        side_area=[(404, 204), (417, 186), (436, 181), (460, 195), (458, 217), (439, 236), (423, 231), (403, 223)],
        turn=74,
        seg=68,
        density=3.2,
    )
    f.ear([(444, 210), (442, 201), (447, 192), (454, 191), (461, 198), (459, 207), (451, 215)], 25, thick=3.0)
    f.cap([(0, 188), (48, 192), (85, 212), (120, 231), (180, 235)], 3, paint=f.cloth(0x827995))

    def facet(color, seed):
        def paint(t):
            a = t.get('angle')
            strip = np.floor((a + np.pi + 0.07) / (np.pi / 2))
            factors = np.asarray([0.61, 0.95, 1.16, 0.78, 0.61])
            light = factors[np.clip(strip.astype(int), 0, 4)]
            c = np.clip(color * light[..., None], 0, 1)
            seam = np.abs(np.sin(a * 2))
            crack = np.abs(t.get('along') - 0.55 - 0.11 * np.sin(a * 3 + seed))
            return ink.over(c, color * 0.55, ink.cover(crack - 0.013, 0.014) * (seam > 0.4))

        return paint

    shards = [
        ((-23, 183, 443), (-47, 119, 470), (-70, 70, 481), 20),
        ((-13, 174, 436), (-23, 108, 466), (-14, 58, 492), 18),
        ((7, 174, 431), (15, 119, 482), (39, 77, 523), 23),
        ((19, 176, 449), (38, 137, 493), (72, 110, 561), 16),
        ((28, 189, 471), (52, 168, 510), (85, 147, 568), 13),
        ((-32, 208, 448), (-48, 166, 476), (-83, 141, 522), 11),
        ((-13, 196, 471), (-34, 153, 512), (-65, 119, 556), 18),
        ((12, 207, 475), (5, 146, 534), (16, 73, 577), 23),
        ((26, 202, 468), (41, 141, 518), (56, 105, 560), 17),
        ((2, 205, 470), (-4, 165, 513), (-29, 134, 568), 17),
        ((-26, 183, 433), (-33, 153, 450), (-49, 120, 472), 12),
    ]
    tones = [rgb(0xAAA1CD), rgb(0xCAC3E1), rgb(0x9C94BF), rgb(0xAEAACB)]
    for i, (base, middle, tip, width) in enumerate(shards):
        f.rod(
            f'crest crystal {i:02d}',
            [base, middle, tip],
            [[width * 0.55, 4], [width, 6], [0.25, 0.25]],
            'face',
            f.crystal(tones[i % len(tones)], light=1.18, dark=0.69),
            section='face',
            seg=4,
            up=(0, 0.28, 1),
            n=10,
            crease=0,
        )
    visor = [(137, 169), (162, 171), (217, 158), (207, 178), (178, 193), (154, 187)]
    f.cutout('faceted cyan brow plate', 'front', visor, 421, 7, 'face', section='face', lean=0.25, bevel=0.92, n=19, rise=3)
    for q in (-1, 1):
        x = q * 26
        f.rod(
            f'ear crystal {q}',
            [(x, 211, 454), (x * 1.13, 229, 454), (x * 1.12, 242, 455), (x, 252, 456)],
            [0.5, 3, 4, 0.3],
            'face',
            facet(CYAN, q),
            section='face',
            seg=4,
            n=10,
            crease=0,
        )
