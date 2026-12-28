import { reducedMotion, motionPreference } from '../core/input/accessibility.js';

// Color remapping covers the world and its indicators together.
const matrices = {
  deuteranopia: '1 0 0 0 0   .28 .6 .12 0 0   -.24 .26 1 0 0',
  protanopia: '.55 .45 0 0 0   .1 1 -.1 0 0   -.35 .35 1 0 0',
  tritanopia: '1 .22 -.22 0 0   0 .8 .2 0 0   .25 -.25 1 0 0',
};

export function preferences(options, groups) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', 0);
  svg.setAttribute('height', 0);
  for (const [key, matrix] of Object.entries(matrices)) {
    const filter = document.createElementNS(svg.namespaceURI, 'filter');
    filter.id = key;
    filter.setAttribute('color-interpolation-filters', 'sRGB');
    const transform = document.createElementNS(svg.namespaceURI, 'feColorMatrix');
    transform.setAttribute('values', matrix + '   0 0 0 1 0');
    filter.append(transform);
    svg.append(filter);
  }
  document.body.append(svg);
  function setMotion() {
    options.reducedMotion = reducedMotion(options);
    document.body.classList.toggle('reduced-motion', options.reducedMotion);
  }
  motionPreference?.addEventListener('change', setMotion);
  return () => {
    setMotion();
    document.body.classList.toggle('high-contrast', options.highContrast);
    document.body.style.setProperty('--words', options.textScale);
    document.documentElement.style.filter = matrices[options.palette] ? 'url(#' + options.palette + ')' : '';
    for (const [key, nodes] of Object.entries(groups)) {
      const scale = key === 'prompts' && !options.hints ? 0 : options.hud[key];
      for (const node of nodes) {
        node.classList.toggle('hud-off', scale === 0);
        node.style.zoom = String((scale || 1) * options.textScale);
      }
    }
  };
}
