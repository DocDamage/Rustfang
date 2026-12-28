"""The five groups of volume 2. Set out like vol_1.py."""

ACTS = {
    'last-rites-fm': ('vol-2/Groups/01_Last_Rites_FM.png', {
        'mu-rites-dirge': dict(box=(26, 44, 942, 396), cuts=(285, 497, 690), height=1.98, crossed=True, fix=dict(
            arms=((170, 60, 59), (187, 62, 61), (207, 66, 65), (230, 75, 74), (247, 84, 80), (263, 92, 81), (280, 94, 86), (300, 97, 93),
                  (322, 102, 99)))),
        'mu-rites-static': dict(box=(26, 399, 942, 742), cuts=(272, 487, 690), height=1.74, crossed=True, fray=.12, fix=dict(
            wild=True)),
        'mu-rites-seance': dict(box=(26, 746, 942, 1104), cuts=(271, 490, 680), height=1.84, crossed=True),
    }),
    'curb-voltage': ('vol-2/Groups/02_Curb_Voltage.png', {
        'mu-curb-rush': dict(box=(26, 44, 942, 395), cuts=(275, 490, 690), height=1.84, crossed=True,
                             keep=((94, 160, 244, 240), (1112, 160, 1270, 226)), fix=dict(
            wild=True, arms=((170, 38, 37), (200, 41, 38), (215, 48, 42), (230, 53, 44), (250, 58, 48), (270, 60, 51), (290, 57, 50), (310, 56, 53)))),
        'mu-curb-jinx': dict(box=(26, 399, 942, 743), cuts=(272, 495, 692), height=1.78, crossed=True, sides=True, fray=.12,
                             keep=((1140, 155, 1215, 205),), fix=dict(
            mane=True, wild=True,
            arms=((165, 38, 37), (187, 37, 32), (210, 41, 25), (230, 46, 31), (250, 52, 40), (270, 59, 47), (290, 60, 52), (313, 63, 57)))),
        'mu-curb-brick': dict(box=(26, 746, 942, 1104), cuts=(272, 494, 675), height=1.94, crossed=True, fix=dict(
            arms=((150, 47, 46), (180, 55, 54), (200, 56, 55), (217, 62, 57), (230, 67, 59), (250, 76, 60), (270, 82, 66), (290, 75, 69),
                  (310, 73, 70), (327, 79, 74)))),
    }),
    'iron-vesper': ('vol-2/Groups/03_Iron_Vesper.png', {
        'mu-iron-morga': dict(box=(26, 44, 928, 396), cuts=(290, 502, 682), height=1.88, crossed=True, sides=True, fix=dict(
            mane=True, wild=True, span={-1: ((174, 52, 77), (208, 60, 85), (235, 54, 75),
                                             (269, 61, 82), (306, 65, 76))})),
        'mu-iron-cairn': dict(box=(26, 399, 928, 743), cuts=(287, 502, 676), height=1.96, crossed=True),
        'mu-iron-ash': dict(box=(26, 746, 928, 1104), cuts=(272, 490, 670), height=1.82, crossed=True, sides=True, fray=.14, fix=dict(
            wild=True)),
    }),
    'sugar-circuit': ('vol-2/Groups/04_Sugar_Circuit.png', {
        'mu-sugar-kip': dict(box=(26, 39, 942, 396), cuts=(280, 505, 700), height=1.9, crossed=True, pockets=.022,
                             keep=((100, 300, 148, 350), (200, 350, 240, 400), (1150, 250, 1215, 283), (1222, 360, 1260, 410)), fix=dict(
            mane=True, wild=True, cx=169, fork=290, coat=False,
            arms=((170, 44, 43), (200, 44, 43), (217, 45, 41), (237, 49, 40), (250, 60, 42), (270, 63, 47), (290, 61, 51), (307, 64, 52),
                  (320, 65, 51)))),
        'mu-sugar-rio': dict(box=(26, 399, 942, 743), cuts=(280, 510, 705), height=1.86, crossed=True, fray=.14,
                             drop=((163, 300, 181, 312), (159, 312, 185, 325), (157, 325, 188, 340), (150, 338, 194, 352), (146, 350, 197, 382)), fix=dict(
            mane=True, wild=True, cx=169, fork=285, coat=False,
            arms=((153, 48, 47), (200, 46, 45), (220, 50, 45), (240, 54, 43), (263, 62, 47), (280, 64, 51), (300, 62, 54), (323, 67, 56)))),
        'mu-sugar-tizzy': dict(box=(26, 746, 942, 1104), cuts=(277, 508, 698), height=1.92, crossed=True, pockets=.022, fix=dict(
            mane=True, wild=True,
            arms=((173, 46, 45), (200, 51, 50), (223, 57, 51), (250, 63, 52), (270, 69, 54), (290, 70, 60), (310, 68, 62), (330, 75, 63)))),
    }),
    'velvet-venom': ('vol-2/Groups/05_Velvet_Venom.png', {
        'mu-venom-raven': dict(box=(26, 40, 942, 396), cuts=(285, 502, 702), height=1.86, crossed=True, fix=dict(
            mane=True, wild=True)),
        'mu-venom-dove': dict(box=(26, 399, 942, 743), cuts=(281, 499, 700), height=1.86, crossed=True, fray=.12, pockets=.07,
                               holes=((217, 226), (218, 232), (229, 262), (232, 280)), fix=dict(
            mane=True, wild=True, cx=174,
            arms=((165, 40, 39), (190, 40, 38), (207, 43, 37), (226, 48, 38), (246, 55, 42), (260, 58, 50), (274, 61, 55), (288, 63, 58),
                  (302, 65, 59), (316, 65, 59), (328, 69, 59)))),
        'mu-venom-ruby': dict(box=(26, 746, 942, 1104), cuts=(275, 512, 704), height=1.84, crossed=True, fix=dict(
            mane=True, wild=True, cx=170,
            arms=((153, 45, 44), (187, 41, 40), (213, 39, 36), (230, 42, 35), (253, 56, 42), (273, 60, 47), (293, 63, 52), (320, 67, 55)))),
    }),
}
