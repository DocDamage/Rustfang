// What a rebuilt machine brings besides its model. Its colours and the places for garage plates are in its file; here
// goes a stance of its own, or anything the garage bolts on that has to sit elsewhere.
import * as hellblock from './hellblock.js';

export const FORGED = {
  hellblock, sawtooth: {}, pallbearer: {}, gallows: {}, guttermaw: {}, greasetrap: {}, tombhaul: {}, skidrift: {},
  skyreaver: {}, blacktop: {}, machwraith: {}, warbringer: {}, earthmover: {}, railreaper: {}, frostbite: {},
  backdraft: {}, skyhook: {}, undertow: {}, lowblow: {}, graveworm: {}, 'iron-tithe': {}, prismwrit: {}, till: {},
  punchline: {}, highwire: {},
};
// Every alternate is a model of its own, built from the other half of the same sheet.
for (const id of Object.keys(FORGED)) FORGED[`${id}-alt`] = {};
// This one keeps the original's panels, stance and way with the club under its extra plate.
FORGED['hellblock-alt'] = { style: hellblock.style, mounts: hellblock.mounts };
