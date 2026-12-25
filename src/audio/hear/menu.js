// Menus: a tick for every move, a stamp for every choice, and paper when a page opens or closes.
export function watchMenus(input, cues) {
  let before = '';
  return (phase) => {
    const { menu } = input;
    if (phase !== before) {
      if (before && phase !== 'title') cues.menu(phase === 'playing' ? 'stamp' : 'page');
      before = phase;
      return;
    }
    if (phase === 'playing') return;
    if (menu.up || menu.down || menu.left || menu.right) cues.menu('tick');
    else if (menu.confirm) cues.menu('stamp');
    else if (menu.back) cues.menu('page');
  };
}
