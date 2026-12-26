import { ALL_IDS } from '../src/config/fighters.js';
import { clearRoute } from './campaign-run.mjs';

const only = process.argv.slice(2);
for (const id of only.length ? only : ALL_IDS) {
  try {
    const attempts = clearRoute(id);
    console.log(id, 'cleared in', attempts, attempts === 1 ? 'attempt' : 'attempts');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
for (const side of ['iron-tithe', 'prismwrit']) console.log(side, 'bounty', clearRoute('hellblock', side));
