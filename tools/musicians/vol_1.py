"""Volume 1: where everybody is on their sheet, and how tall they are in metres, hair and heels included.

`box` is left, top, right and bottom of the member's panel, and `cuts` the columns between the four figures. See
stage.py for `holes`, `keep` and `pockets`, and tools/pedestrians/fixes.py for what can go in `fix`."""

ACTS = {
    'gilt-signal': ('vol-1/01_Gilt_Signal_RnB_Hip_Hop.png', {
        'mu-gilt-vesper': dict(box=(26, 44, 908, 398), cuts=(254, 484, 684), height=1.86, pockets=.026,
                               holes=((150, 216),), keep=((1215, 270, 1235, 296),),
                               fix=dict(
            mane=True, swing=30, cx=175, fork=292, coat=False,
            arms=((150, 34, 33), (200, 32, 31), (225, 36, 30), (262, 46, 35), (290, 50, 43), (316, 52, 46)))),
        'mu-gilt-knox': dict(box=(26, 409, 908, 746), cuts=(268, 480, 674), height=1.88, fix=dict(
            arms=((165, 68, 67), (215, 76, 75), (260, 84, 83), (300, 84, 80), (325, 88, 84)))),
        'mu-gilt-relay': dict(box=(26, 756, 908, 1103), cuts=(235, 480, 650), height=1.74,
                              fix=dict(hands=318)),
    }),
    'axle-choir': ('vol-1/02_Axle_Choir_Rock.png', {
        'mu-axle-kit': dict(box=(26, 42, 942, 395), cuts=(285, 510, 700), height=1.78, keep=((162, 150, 200, 185),)),
        'mu-axle-grimm': dict(box=(26, 402, 942, 746), cuts=(283, 505, 700), height=1.94, fix=dict(
            arms=((207, 52, 44), (230, 54, 46), (245, 60, 50), (270, 62, 55), (285, 62, 57), (300, 59, 58), (316, 64, 63)))),
        'mu-axle-rook': dict(box=(26, 755, 942, 1104), cuts=(290, 500, 682), height=1.9),
    }),
    'prism-crush': ('vol-1/03_Prism_Crush_Pop.png', {
        'mu-prism-mio': dict(box=(26, 58, 942, 396), cuts=(280, 510, 700), height=1.72, pockets=.026, fix=dict(
            arms=((200, 42, 38), (220, 43, 33), (235, 47, 38), (250, 51, 48), (265, 62, 57), (280, 64, 61), (292, 65, 61),
                  (306, 66, 52)))),
        'mu-prism-aza': dict(box=(26, 402, 942, 741), cuts=(275, 505, 690), height=1.84, turned=True, sides=True,
                              fix=dict(
            mane=True, swing=48, cx=173, fork=264, coat=False,
            arms=((185, 42, 29), (200, 43, 30), (220, 47, 34), (235, 49, 43), (250, 51, 50), (265, 57, 53), (285, 58, 54),
                  (302, 60, 55)))),
        'mu-prism-lux': dict(box=(26, 749, 942, 1103), cuts=(271, 507, 682), height=1.72, pockets=.026,
                              keep=((1204, 360, 1222, 384),)),
    }),
    'briar-county': ('vol-1/04_Briar_County_Country.png', {
        'mu-briar-june': dict(box=(26, 53, 944, 407), cuts=(290, 508, 705), height=1.8, fix=dict(
            arms=((170, 50, 49), (205, 52, 51), (245, 58, 55), (280, 60, 57), (305, 62, 58), (320, 66, 60)))),
        'mu-briar-pike': dict(box=(26, 423, 944, 749), cuts=(280, 495, 690), height=1.8, fix=dict(
            arms=((200, 43, 39), (220, 46, 42), (235, 54, 43), (250, 55, 46), (265, 56, 49), (280, 53, 50), (300, 52, 51),
                  (313, 53, 52)))),
        'mu-briar-wren': dict(box=(26, 765, 944, 1100), cuts=(285, 505, 695), height=1.74, sides=True, keep=((164, 150, 182, 172),), fix=dict(
            arms=((165, 38, 37), (200, 40, 39), (235, 43, 41), (265, 47, 44), (290, 52, 46), (310, 54, 47)))),
    }),
    'sol-de-cobre': ('vol-1/05_Sol_de_Cobre_Latin.png', {
        'mu-sol-alba': dict(box=(26, 50, 950, 395), cuts=(295, 520, 725), height=1.8),
        'mu-sol-teo': dict(box=(26, 404, 936, 745), cuts=(285, 505, 695), height=1.8),
        'mu-sol-nico': dict(box=(26, 752, 936, 1102), cuts=(282, 500, 685), height=1.82, pockets=.026, holes=((82, 262),), ruled=False,
                            drop=((100, 60, 138, 70), (395, 60, 470, 70), (512, 60, 625, 70), (735, 60, 848, 70),
                                  (890, 60, 965, 70), (1040, 60, 1188, 70), (1233, 60, 1300, 70)),
                            keep=((165, 297, 215, 345), (1222, 300, 1275, 366)), fix=dict(
            arms=((213, 66, 62), (230, 72, 65), (250, 73, 65), (265, 83, 66), (280, 84, 68), (300, 76, 69), (315, 76, 70),
                  (328, 83, 71)))),
    }),
}
