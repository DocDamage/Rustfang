// Modelled fingers close around a line running front-to-back through the palm.
// Rotate the receiver into that frame once, independent of aim and animation.
export function attachWeapon(item, d, i, slot, grip) {
  item.position.copy(grip.center);
  item.userData.palm = true;
  if (!i) item.children[0].rotation.x = Math.PI / 2;
}

/** How far a fitted handle moves a kit's gun, so that its bores can move along. */
export function reachOf(grip, scale, d, slot) {
  const bow = d.id === 'highwire' && slot === 2;
  return [0, grip.halfLength / scale + (bow ? .14 : .056), bow ? -.14 : -.05];
}

const gripColour = 0x251e27;

// Emit handle geometry into the existing weapon mesh, preserving a single
// draw per visible prop. Authoring dimensions precede the driver's uniform
// prop scale. The knuckle clearance is based on the hand, not weapon width.
// `dry` only returns the shifted pens, for finding out whether a kit draws this slot at all.
export function fitHandle(pens, grip, scale, gun, d, slot, dry = false) {
  const radius = grip.radius / scale, half = grip.halfLength / scale;
  const cylinder = dry ? () => {} : pens[2], diameter = 2 * radius;
  if (gun) {
    // +Y runs along the handle, +Z along the bore. The receiver sits above
    // the thumb with a tang that reaches through its underside.
    const [, lift, back] = reachOf(grip, scale, d, slot), reach = -back;
    const top = lift + .056, bottom = -half - .017;
    cylinder(gripColour,0,(top+bottom)/2,0,diameter,top-bottom,diameter);
    cylinder(d.trim,0,bottom,0,diameter*1.16,.014,diameter*1.16);
    cylinder(d.coat,0,lift-.012,0,diameter*1.18,.047,diameter*1.18);
    return pens.map(draw => (colour,x,y,z,...args) => draw(colour,x,y+lift,z-reach,...args));
  }

  // A wrap bridges narrow shafts and short handles. Move the two spring
  // boxing cuffs past the thumb, instead of burying the fist in the cuff.
  const cuff = d.id === 'punchline' && slot < 2;
  const end = half + (cuff ? .076 : .016), start = -half-.016;
  cylinder(gripColour,0,0,(start+end)/2,diameter,end-start,diameter,0,Math.PI/2);
  if (cuff) return pens.map(draw => (colour,x,y,z,...args) => draw(colour,x,y,z+end,...args));
  const [o,r,c,t] = pens;
  return [o,r,(colour,x,y,z,w,h,depth,roll=0,pitch=0,yaw=0) => {
    // Only trim coaxial shaft stock passing through the hand. Preserve the
    // contours of the weapon head, blades, guards and off-axis ornament.
    if (x === 0 && y === 0 && Math.abs(Math.cos(pitch)) < .01 && Math.abs(z) < h*.5+half) {
      w = Math.min(w, diameter*.97);
      depth = Math.min(depth, diameter*.97);
    }
    c(colour,x,y,z,w,h,depth,roll,pitch,yaw);
  },t];
}

// Use the current arm pose, not the target animation key. The wrist can
// correct a modest aim error but must not fold back on the forearm.
export function aimWeapons(rig, pose) {
  for (const [i, limb] of rig.limbs.entries()) {
    if (!limb.items[0]?.userData.palm) continue;
    const wrist = rig.bones['wrist'+i];
    const aim = -Math.PI / 2 - limb.arm.rotation.x - limb.hand.rotation.x;
    wrist.rotation.x += i ? .13 - .14 * pose.impact : Math.max(-.46, Math.min(.46, aim));
  }
}
