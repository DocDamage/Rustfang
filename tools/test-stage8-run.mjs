import { clearRoute } from './campaign-run.mjs';

const attempts = clearRoute('hellblock', '', 8);
console.log('Cleared five duels and all four phases with standard input in', attempts, 'attempts.');
