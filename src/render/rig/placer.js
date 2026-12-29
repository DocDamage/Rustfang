// Puts every part of a machine where it belongs this frame: on the car, on the robot, or on its way between the two.
// Parts from the garage come after the machine's own ones and either have a way of their own or ride on another part.
import { Color, Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { smooth } from '../../core/maths.js';
import { blendPart, createMatrices, glide, partProgress } from '../../transform/part-path.js';
import { AT } from '../../robots/pose.js';
import { createHabits } from '../part-habits.js';

const ONE = new Vector3(1, 1, 1);
const NOTHING = 1e-4; // the size of a part that is not there
const carSide = new Matrix4();
const botSide = new Matrix4();
const opened = new Matrix4();
const slide = new Matrix4();
const pos = new Vector3();
const elbow = new Vector3();
const color = new Color();

export function matrixOf({ p, r }) {
  return new Matrix4().compose(new Vector3(...p), new Quaternion().setFromEuler(new Euler(...r)), ONE);
}

const onLostArm = ({ bone }) => bone === 'foreArmL' || bone === 'handL';

/** `lostWheels` names the machine's own wheels that go missing, for each side. */
export function createPlacer(own, mesh, rig, lostWheels) {
  const { bones } = mesh;
  const habits = createHabits(own, rig.turret);
  const local = createMatrices(bones.length);
  const size = new Float32Array(bones.length).fill(1);
  const gone = new Uint8Array(bones.length);
  const jets = own.map(({ name, side, blows }, index) => (name.startsWith('jet')
    ? { index, side, air: blows === 'air', matrix: bones[index].matrixWorld, power: 0 } : null)).filter(Boolean);
  // Whatever was added goes round the outside of everything else.
  const wide = { ...rig.flip, bulge: rig.flip.bulge * 1.4 + 0.5, lift: rig.flip.lift + 0.6 };
  let parts = own;
  let kit = null;
  let paths = [];
  let carHome = [];
  let botHome = [];
  let gearHome = [];
  let workHome = [];
  let shownLoss = null;

  /** What one loss means for one part: 'gone', a replacement, or nothing. */
  function fate(part, i, loss) {
    const wheel = lostWheels[loss.side].includes(part.name);
    if (part.sign) {
      const lost = Boolean(loss.sign[part.sign]);
      if (part.when === 'lost' ? !lost : lost && part.breaks) return 'gone';
    }
    if (part.when && part.when !== 'lost') {
      return loss[part.when] && (part.when === 'arm' || part.side === loss.side) ? null : 'gone';
    }
    if (part.host !== undefined && part.host < i) {
      const host = parts[part.host];
      const follows = host.axle || onLostArm(host) || host.host !== undefined || host.sign;
      return follows ? fate(host, part.host, loss) : null;
    }
    if (wheel) return loss.wheel ? 'gone' : loss.spare.wheel;
    if (onLostArm(part) && !part.axle) return loss.arm ? 'gone' : loss.spare.arm;
    return null;
  }

  /** Works out again what is missing, and what has been replaced by something that does not fit. */
  function count(loss) {
    parts.forEach((part, i) => {
      const what = fate(part, i, loss);
      gone[i] = Number(what === 'gone' || Boolean(kit?.hides.has(part.on && i < own.length ? part.on : part.name)));
      const spare = what && what !== 'gone' ? what : null;
      size[i] = spare?.size ?? 1;
      mesh.marks.tint(i, spare && spare.tint !== null ? color.setHex(spare.tint) : null);
    });
  }

  /** Swings a part toward its working place: wings open, skates drop, nozzles turn. */
  function openGear(i, spin, skeleton, gear) {
    opened.multiplyMatrices(spin, skeleton[parts[i].gear.bone]).multiply(gearHome[i]);
    glide(botSide, botSide, opened, smooth(gear));
  }

  /** A replacement arm of the wrong size still hangs from its elbow. */
  function regrow(i, spin, skeleton) {
    elbow.setFromMatrixPosition(skeleton.foreArmL).applyMatrix4(spin);
    pos.setFromMatrixPosition(botSide).sub(elbow).multiplyScalar(size[i]).add(elbow);
    botSide.setPosition(pos);
  }

  function ride(i, t, car, work) {
    const part = parts[i];
    if (work > 0 && workHome[i]) glide(slide, botHome[i], workHome[i].at, work);
    else slide.copy(botHome[i]);
    local[i].multiplyMatrices(local[part.host], slide);
    // The steering wheel follows the cockpit through every frame of a transformation.
    if (part.handwheel) local[i].multiply(slide.makeRotationZ(car.steer * part.handwheel * (1 - t)));
    if (part.slide && t > 0) {
      const [x, y, z] = part.slide;
      local[i].multiply(slide.makeTranslation(x * t, y * t, z * t));
    }
    if (part.fold && t > 0) local[i].scale(pos.setScalar(1 + (part.fold - 1) * t));
    if (part.crawl && i < own.length) habits.crawl(local[i], part);
    else if (part.crawl && t < 1) habits.crawl(local[i], part, car.rolled);
    habits.move(local[i], i, t);
  }

  const placer = {
    jets, habits, local, gone,
    get count() { return parts.length; },
    /** Bolts on what `fitKit` worked out. */
    wear(next) {
      kit = next;
      parts = [...own, ...kit.pieces];
      if (parts.length > bones.length) throw new Error('More pieces than there are bones for');
      // Adding a signature must not change the rotation or arc of a shared part mid-transformation.
      let signs = 0;
      paths = parts.map((part, i) => {
        if (!part.sign) return i - signs;
        signs++;
        return i;
      });
      habits.follow(parts);
      const up = (part) => (part.axle ? kit.rise : kit.lift);
      carHome = parts.map((part) => part.car && matrixOf({ ...part.car, p: part.car.p.map((v, k) => (
        k === 1 ? v + up(part) : v)) }));
      botHome = parts.map((part) => matrixOf(part.at ?? part.bot));
      gearHome = parts.map((part) => part.gear && matrixOf(part.gear));
      workHome = parts.map(({ work }) => work && Object.fromEntries(['car', 'bot', 'at'].filter((key) => work[key])
        .map((key) => [key, matrixOf(key === 'car' ? { ...work.car, p: work.car.p.map((v, k) => (
          k === 1 ? v + kit.lift : v)) } : work[key])])));
      shownLoss = null;
    },
    /**
     * `skeleton` holds the robot's bones, `spin` turns all of them, and `shown` runs from car to robot. `work` is how
     * far each signature part is unfolded.
     */
    place(base, spin, skeleton, { car, shown, gear, loss, drawn, boosting, work }) {
      if (shownLoss?.arm !== loss.arm || shownLoss.wheel !== loss.wheel || shownLoss.spareArm !== loss.spare.arm
        || shownLoss.spareWheel !== loss.spare.wheel || shownLoss.side !== loss.side || shownLoss.sign !== loss.sign) {
        shownLoss = { arm: loss.arm, wheel: loss.wheel, spareArm: loss.spare.arm, spareWheel: loss.spare.wheel,
          side: loss.side, sign: loss.sign };
        count(loss);
      }
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const t = partProgress(shown, parts[part.host ?? i].delay, rig.flip.stagger);
        const busy = part.sign && workHome[i] ? work[part.sign] : 0;
        if (part.host !== undefined) ride(i, t, car, busy);
        else {
          if (t < 1) {
            habits.onCar(carSide, i, part.axle ? car.frame : car.body, carHome[i], car,
              kit?.still || (part.tracked && !kit?.hides.has(part.name)), gone[i]);
            if (busy > 0) {
              glide(carSide, carSide, opened.multiplyMatrices(car.body, workHome[i].car), busy);
            }
            if (part.axle && size[i] !== 1) carSide.elements[13] += part.radius * (size[i] - 1);
          }
          if (t > 0) {
            botSide.multiplyMatrices(spin, skeleton[part.bone]).multiply(botHome[i]);
            if (size[i] !== 1 && onLostArm(part)) regrow(i, spin, skeleton);
            if (loss.arm && part.axle && onLostArm(part)) {
              botSide.setPosition(pos.setFromMatrixPosition(skeleton.foreArmL).applyMatrix4(spin));
            }
            if (busy > 0) {
              opened.multiplyMatrices(spin, skeleton[part.work.bone]).multiply(workHome[i].bot);
              glide(botSide, botSide, opened, busy);
            }
            if (gearHome[i] && gear > 0) openGear(i, spin, skeleton, gear);
          }
          blendPart(local[i], carSide, botSide, t, paths[i], i < own.length ? rig.flip : wide);
          habits.move(local[i], i, t);
          if (part.fold && t > 0) {
            const size = part.rolled ? part.fold + (part.rolled - part.fold) * smooth(gear) : part.fold;
            local[i].scale(pos.setScalar(1 + (size - 1) * t));
          }
          if (size[i] !== 1) local[i].scale(pos.setScalar(size[i]));
        }
        bones[i].matrixWorld.multiplyMatrices(base, local[i]);
        if (gone[i]) bones[i].matrixWorld.scale(pos.setScalar(NOTHING));
      }
      for (const jet of jets) {
        const robot = parts[jet.index].burns === 'gear' ? gear * 1.4 : drawn[jet.side > 0 ? AT.jetL : AT.jetR];
        jet.power = gone[jet.index] ? 0 : robot * shown + (boosting ? 1.5 : 0) * (1 - shown);
      }
    },
    /** Tucks the bones nobody uses in with the rest, before the machine is taken apart. */
    tidy() {
      for (let i = parts.length; i < bones.length; i++) {
        bones[i].matrixWorld.copy(bones[0].matrixWorld).scale(pos.setScalar(NOTHING));
      }
    },
  };
  return placer;
}
