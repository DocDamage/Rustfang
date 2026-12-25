// Opens and closes Mister Till's garage, and the test yard outside it. Its code loads the first time it is needed.
import { LOT } from '../config/lot.js';
import { lotPlan } from './places.js';

/** `act` holds what the garage can ask of the game: test(), fight() and leave(). */
export function createGarage(game, canvas, uiRoot, locker, act) {
  const { match, stage, input } = game;
  const garage = {
    bench: null,
    /** True while the build is being tried out in the yard. */
    testing: false,
    /** `back` is true when coming in from the yard. */
    async open(id, back = false) {
      if (!garage.bench) {
        const [{ createBench }, { createGarageView }] = await Promise.all([
          import('../lot/bench.js'), import('../render/lot/garage-view.js')]);
        const { createGarageScreen } = await import('../ui/garage/garage-screen.js');
        const view = createGarageView(canvas, stage.camera, match);
        garage.bench = createBench(match, locker, view, input, act);
        const screen = createGarageScreen(input, garage.bench);
        garage.bench.screen = screen;
        uiRoot.append(screen.root);
      }
      garage.testing = false;
      if (match.world.place.kind !== 'lot') match.go(lotPlan());
      await match.choose(id);
      match.toSpot(LOT.stand);
      await garage.bench.open(back);
      match.stand(garage.bench.view);
    },
    /** Lets go of the machine, with only what has been earned left on it. */
    close() {
      garage.bench.close();
      match.stand(null);
      match.wear();
    },
    test() {
      garage.close();
      garage.testing = true;
      match.reset();
    },
  };
  return garage;
}
