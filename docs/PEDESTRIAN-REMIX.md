# Street cast

Run `node tools/serve-pedestrians.mjs` in the repository and open
[Street cast](http://127.0.0.1:8790/pedestrians.html#rf017a-07) in a WebGL 2 browser.
You can also use the **Street cast** link in the main character showroom on a normal project server.
The standalone driver download omits this link and the pedestrian assets.
The preview server binds to loopback and uses the local Three.js installation when available.

## Review a person

1. Enter a role, a source ID such as `RF017A`, or a specific look such as `RF017A-07`.
   The large arrows change the source. Choose a collection to see 16 portraits at a time.
   The keyboard arrows cycle through all 192 looks, including across collections.
   Copy the page URL to keep a link to the current look.
2. Compare the original on the left with the variation on the right. Drag to turn,
   use **Turn 90°** for each side and the back, or spin. Try a walk, work pose or run.
   **Face**, **L hand**, **R hand** and **Feet** stop the action for a closer look.
   Toggle **Gear** to see underneath added accessories. This only affects the inspection view.
   Use **Activity** or the play button under a look to see its gesture or handheld prop.
   Work and flight keep their role animations. Close-ups return to a neutral pose.
3. If the original has a second face, hand or foot painted into it, choose the defect and
   press **Flag**. For a mixed look, check the rig and outfit IDs. **Inspect original**
   opens the second source so you can flag the correct one. Use **Reject** for an issue
   limited to a variation and **Save look** for a favorite.
4. Open **Review list** to revisit decisions or export JSON for the model repair pass.
   Reviews are local to this browser and address. Flagged sources cannot be saved or used in
   swaps. They remain inspectable. Rejected looks and flagged sources are skipped by Shuffle.
5. After a builder replaces an RFP, press **Reload art**, check the actual repair and then
   **Clear flag**. A donor being rebuilt can temporarily fall back to the original.
   If the primary model is incomplete, retry when its write finishes.

## Color studio

Choose **Colors** in Street cast or the [character showroom](http://127.0.0.1:8790/showroom.html).
Select a part, then click a swatch or use the custom color picker. Click a palette name to roll
within that family. **Random part** draws from every family for that part. **Random all** picks
coordinated colors for clothing or machinery and separate human tones. It leaves bare hands linked
to skin unless you choose a glove color separately. Undo and reset are available in the panel.

Skin and hair each have 96 shades, eyes have 72, and clothing and machine parts have 120.
Use **Face** on pedestrians. Idle drivers move into a close-up when editing skin, hair and eyes.
**Adjust eye placement** changes spacing, height and size. Hair, helmets, glasses and skin can
share paint. Pedestrian eyes occupy only a few pixels. Check the result before saving.

Use **Accessory** and **Activity** for independent choices. **Mix both** picks from the new sets.
**Keep edits** carries manual choices to other clothing on the same person. Thumbnails show presets.
Custom IDs append gear, activity and color overrides after the base look using tilde separators.
The URL, saved reviews and exports retain the complete ID. Existing review keys stay valid.

In the main showroom, use **Driver** or **Transform** to change the subject. Scroll past the
machine groups for individual part names. A specific part overrides its group. Glass and lamps
have separate controls where available. The page URL remembers the active appearance's driver,
robot and car designs. Copy it to revisit them. The editor leaves campaign paint and source files alone.

## How the variants work

The catalog covers 1,508 original pedestrians across 380 roles. Musicians keep their own identities.
Look 00 is the unchanged reference. Each recipe specifies color, print, optional accessories,
proportions, a name, mood and movement cadence. The 289,536 IDs are generated on demand.
The original keys, seeds, names and review decisions for looks 01–64 stay valid.

| Collection | Looks | Examples |
| --- | --- | --- |
| Classic | 01–16 | Original wardrobe, checks and racing stripes |
| Street | 17–32 | Varsity stripes, ball caps, skate pack, texting and reading |
| Outdoors | 33–48 | Quilted jackets, hiking packs, photography and maps |
| Nightlife | 49–64 | Lapels, berets, dancing, flowers and greetings |
| Workwear | 65–80 | Safety stripes, bibs and anoraks |
| Coast | 81–96 | Sailor stripes, floral prints and loose shirts |
| Heritage | 97–112 | Herringbone, plaid and windowpane |
| Sport | 113–128 | Racing panels, relay stripes and fitted tops |
| Festival | 129–144 | Ikat, stars and ripples |
| Formal | 145–160 | Tuxedo fronts and tapered jackets |
| Winter | 161–176 | Parkas, quilted panels and puffers |
| Retro | 177–192 | Dots, diagonal stripes and color blocking |

The 240 new accessory variants combine 14 hats and 10 packs with 10 detail sets for each family.
The 256 new routines combine 32 prop gestures with eight follow-up movements. These are procedural
combinations. Some appear only in the manual selectors. Hats follow sampled head contours and
pack straps use shoulder, chest and back measurements. Baked items can still overlap new gear.

Garment cuts change torso geometry only. Uniforms, exposed skin
and fitted equipment limit the available changes. The activity preview uses the existing
hand targets. Equipment users keep their support poses and original grips.
No assets, saves, street positions or live population settings are rewritten.

Each look uses one continuous rig for the head, neck, hands and feet. Paired looks can reuse
clothing from the same role's A/C or B/D partner, subject to head, height, coat and equipment
checks. When those checks fail the look keeps its own rig and outfit and uses the other styling.
The safety checks protect rig structure and texture regions. They cannot identify every painted
duplicate, baked accessory or skin boundary. Check the original from all sides before approving it.

**Catalog CSV** lists the requested recipes, potential partners and local review status.
For the resolved rig and clothing IDs across the currently installed files, use a new output filename.

```sh
node tools/test-pedestrian-remix.mjs --csv fitted-cast.csv
node tools/test-studio.mjs
node tools/test-pedestrians.mjs
node tools/test-pedestrian-equipment.mjs
```

The command-line audit runs independently of browser flags. To use the review in a future
population pass, pass the union of the JSON `issues` and `rejected` keys to
`selectLook(id, seed, excluded)` as a Set. A null result means no eligible look.
Saved IDs are bookmarks. Check exclusions again if a bookmarked source is later flagged.
