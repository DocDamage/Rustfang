// Gets one machine's own pictures onto the skins, and says whose name they went under.

export function lendPictures(id, { model }, skins) {
  const owner = model.painted ?? id;
  if (Object.keys(model.decals ?? {}).length) skins.lend(owner, model.decals);
  return owner;
}
