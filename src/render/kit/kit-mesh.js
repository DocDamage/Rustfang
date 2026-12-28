import {rangeFor} from '../world/fracture-skin.js';
// Draws whatever is bolted onto a machine: one more skinned mesh on the same bones, put together from pieces that are
// each built only once.
import { Group } from 'three';
import { DETAIL } from '../../config/look.js';
import { COLORS } from '../../garage/colors.js';
import { countFrom, skinned, sortPieces, tie } from '../pieces-mesh.js';

const built = new Map(); // a part of one fighter's, by name

/** Every piece of one part, sorted into painted and lit. */
export function groupOf({ key, list }, palette, skins) {
  if (!built.has(key)) {
    const colors = { ...palette, ...COLORS };
    built.set(key, list.map((part) => sortPieces(part, colors, skins)));
  }
  return built.get(key);
}

/** `first` is the number of the first bone that is not one of the machine's own. */
export function createKitMesh({ skeleton, solid, bright, first, palette, skins }) {
  const group = new Group();
  let body = null;
  let road=null;
  let lamps = null;
  let counts = [0, 0, 0];
  let detail = 0;

  const drop = (mesh) => {
    if (!mesh) return;
    group.remove(mesh);
    mesh.geometry.dispose();
  };

  return {
    group,
    get geometry() { return body?.geometry ?? null; },
    get road(){return road;},
    setDetail(step) {
      detail = step;
      body&&rangeFor(body,counts[step]);
    },
    /** Puts these pieces on. Returns the painted stretches of the mesh, for the paint shop. */
    wear(kit) {
      const lists = { solid: [], bright: [] };
      for (const part of kit.groups) {
        groupOf(part, palette, skins).forEach((pieces, i) => {
          for (const name of ['solid', 'bright']) {
            for (const entry of pieces[name]) lists[name].push({ ...entry, bone: first + part.from + i });
          }
        });
      }
      drop(body);
      drop(lamps);
      lists.solid.sort((a, b) => b.span - a.span);
      counts = DETAIL.least.map((least) => countFrom(lists.solid, least));
      const { geo, coats } = tie(lists.solid);
      body = skinned(geo, solid, skeleton);
      road={body,source:geo,limit:counts[2]};
      body.castShadow = true;
      body.receiveShadow = true;
      body.onBeforeShadow = () => rangeFor(body,counts[Math.max(detail, DETAIL.shadow)]);
      body.onAfterShadow = () => rangeFor(body,counts[detail]);
      rangeFor(body,counts[detail]);
      lamps = skinned(tie(lists.bright).geo, bright, skeleton);
      group.add(body, lamps);
      return coats;
    },
  };
}
