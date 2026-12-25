// Opens and closes the arena editor. Its code loads the first time it is needed.
import { arenaPlan } from './places.js';

const KEPT = {
  browser: '',
  address: ' It is kept in this page\'s address: bookmark it to come back.',
  page: ' It lasts until this page closes. Use Share to keep it.',
};

export function createWorkshop(game, canvas, uiRoot, arenas, act) {
  const { layouts } = arenas;
  const shop = {
    builder: null,
    /** True while a layout from the editor is being driven. */
    testing: false,
    async open() {
      if (!shop.builder) {
        const { createBuilder } = await import('../editor/builder.js');
        shop.builder = createBuilder(canvas, game.stage, game.match, game.input, {
          first: () => layouts.draft,
          test: act.test,
          menu: act.menu,
          save: shop.save,
        });
        uiRoot.append(shop.builder.root);
      }
      shop.testing = false;
      game.stage.clearAir(true);
      shop.builder.open();
    },
    close() {
      game.stage.clearAir(false);
      shop.builder.close();
      shop.keep();
    },
    keep: () => shop.builder && layouts.keepDraft(shop.builder.edit.layout),
    /** Saves what is being built and returns a line to show the player. */
    save() {
      const { layout } = shop.builder.edit;
      const name = layouts.save(layout);
      shop.builder.edit.rename(name);
      layouts.keepDraft(layout);
      return `Saved as ${name}.${KEPT[layouts.keptIn]}`;
    },
    load(layout) {
      shop.builder.edit.load(layout);
      shop.keep();
    },
    /** Puts the player at the start of the layout being built. */
    enter() {
      shop.testing = true;
      arenas.current = shop.builder.edit.layout.name;
      game.match.go(arenaPlan(shop.builder.edit.layout));
    },
  };
  return shop;
}
