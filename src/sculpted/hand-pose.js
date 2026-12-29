// Tailor hands keep their own palette separate from body and foot
// transforms. Each side adds a palm and
// five three-link chains with pivots measured on the final RFS geometry.
import { DataTexture, FloatType, Matrix4, NearestFilter, Quaternion, RGBAFormat, Vector3 } from 'three';

const COUNT = 32, FIRST = 11;
const arm = new Matrix4(), frame = new Matrix4(), joint = new Matrix4();
const origin = new Vector3(), axis = new Vector3(), normal = new Vector3();
const start = new Vector3(), target = new Vector3(), segment = new Vector3(), shift = new Vector3();
const direction = new Vector3(), q = new Quaternion(), turn = new Quaternion();
const pickLift = new Vector3(), pickingJoint = new Matrix4();
const pickTarget = new Vector3(), pickAxis = new Vector3(), pickBend = new Vector3(), pickKnuckle = new Vector3();
const PICK_CURL = [.39,.68,.81];

function indexKnuckle(points, base) {
  const [a,b,c] = points.slice(1).map((point,i)=>Math.hypot(...point.map((v,axis)=>v-points[i][axis])));
  pickAxis.subVectors(pickTarget,base);
  const distance=Math.max(Math.abs(a-b-c)+.0005,Math.min(a+b+c-.0005,pickAxis.length()));
  pickAxis.normalize();
  pickBend.copy(pickLift).addScaledVector(pickAxis,-pickLift.dot(pickAxis)).normalize();
  const projection=(a*a+distance*distance-(b+c)**2)/(2*distance);
  pickTarget.copy(base).addScaledVector(pickAxis,distance);
  pickKnuckle.copy(base).addScaledVector(pickAxis,projection)
    .addScaledVector(pickBend,Math.sqrt(Math.max(0,a*a-projection*projection)));
}

export function handPalette(most) {
  const tex = new DataTexture(new Float32Array(COUNT*12*most), COUNT*3, most, RGBAFormat, FloatType);
  tex.minFilter = tex.magFilter = NearestFilter;
  return tex;
}

function store(dst, row, bone, matrix) {
  const a = matrix.elements;
  let at = (COUNT*row + bone-FIRST)*12;
  for (let i=0;i<3;i++) for (let j=0;j<4;j++) dst[at++] = a[j*4+i];
}

function rotateFrom(matrix, pivot, at, quat) {
  matrix.makeRotationFromQuaternion(quat);
  matrix.setPosition(shift.copy(pivot).applyQuaternion(quat).negate().add(at));
}

export function poseFingers(palette, row, hands, body, rest, grips, mood) {
  const dst = palette.image.data;
  const data = body.image.data;
  for (const hand of hands) {
    const left = hand.fore === 4, side = left ? 1 : -1, i = left ? 0 : 1;
    const at = (body.image.width*row+hand.fore*3)*4;
    arm.set(data[at],data[at+1],data[at+2],data[at+3],
      data[at+4],data[at+5],data[at+6],data[at+7],
      data[at+8],data[at+9],data[at+10],data[at+11],0,0,0,1);
    const grip = grips?.[i];
    if (grip?.w < 0) {
      // Aim the picking hand at the strings from the anatomical wrist.
      if (hand.wrist) origin.fromArray(hand.wrist);
      else origin.fromArray(rest.arms[i].palm).lerp(start.fromArray(rest.joints[3+2*i]),-1/9);
      frame.copy(arm).invert();
      pickTarget.set(grip.x,grip.y,grip.z).applyMatrix4(frame);
      target.copy(pickTarget).sub(origin).normalize();
      if (grip.pickNormal) pickLift.copy(grip.pickNormal).transformDirection(frame);
      direction.fromArray(hand.digits[0].points[3]).sub(origin).normalize();
      turn.identity().rotateTowards(q.setFromUnitVectors(direction,target),1.55);
      if (hand.pickRoll) turn.premultiply(q.setFromAxisAngle(target,hand.pickRoll));
      rotateFrom(frame,origin,origin,turn);
      joint.multiplyMatrices(arm,frame);
      for (let j=0;j<16;j++) store(dst,row,hand.palm+j,joint);
      if (grip.pickNormal) {
        // Bend the index knuckle away from the face of the guitar, retaining the string target.
        // Curl the remaining digits toward the free side of the palm.
        for (const {name,index,points} of hand.digits) {
          if (name === 'thumb' && !hand.pickRoll) continue;
          const picking = name === 'index';
          target.fromArray(points[0]).applyMatrix4(frame);
          if (picking) indexKnuckle(points,target);
          for (let j=0;j<3;j++) {
            start.fromArray(points[j]);
            segment.fromArray(points[j+1]).sub(start);
            const length=segment.length();
            segment.normalize();
            if (picking) direction.subVectors(j ? pickTarget : pickKnuckle,target).normalize();
            else direction.copy(segment).applyQuaternion(turn).lerp(pickLift,PICK_CURL[j]).normalize();
            q.setFromUnitVectors(segment,direction);
            rotateFrom(pickingJoint,start,target,q);
            joint.multiplyMatrices(arm,pickingJoint);
            store(dst,row,index+j,joint);
            target.addScaledVector(direction,length);
          }
        }
      }
      continue;
    }
    if (!grip?.w || axis.set(grip.x,grip.y,grip.z).lengthSq() < .00001) {
      mood.gripAxes?.[i].setScalar(0);
      for (let j=0;j<16;j++) store(dst,row,hand.palm+j,arm);
      continue;
    }
    // Turn the palm in forearm space to follow the handle's long axis.
    const amount = Math.min(1,axis.length());
    axis.transformDirection(frame.copy(arm).invert());
    // Either sign fits a cylinder. Keep the previous one through a swing,
    // even when the wrist passes perpendicular to the handle.
    mood.gripAxes ??= [new Vector3(), new Vector3()];
    const previous = mood.gripAxes[i];
    if ((previous.lengthSq() ? previous.dot(axis) : axis.z) < 0) axis.negate();
    previous.copy(axis);
    turn.identity().slerp(q.setFromUnitVectors(normal.set(0,0,1),axis),amount);
    const radius = grip.w*rest.size+.012;
    origin.fromArray(rest.arms[i].palm);
    start.fromArray(hand.digits[1].points[0]);
    target.set(side*radius,0,0).applyQuaternion(turn).add(origin);
    target.lerp(start,1-amount);
    rotateFrom(frame,start,target,turn);
    store(dst,row,hand.palm,joint.multiplyMatrices(arm,frame));

    for (const finger of hand.digits) {
      const thumb = finger.name === 'thumb';
      const points = finger.points;
      target.fromArray(points[0]).applyMatrix4(frame);
      let angle = 0;
      for (let j=0;j<3;j++) {
        start.fromArray(points[j]);
        segment.fromArray(points[j+1]).sub(start);
        const length = segment.length();
        if (thumb) {
          // Oppose the thumb across the shaft, towards the first knuckle.
          direction.set(-side*.55, -.76, -.64).normalize();
        } else {
          // Each knuckle advances around the circumference by the length
          // of the next phalanx. Larger handles leave a more open grasp.
          const arc = Math.min(1.29, length/radius);
          const mid = angle + arc*.5;
          direction.set(-side*Math.sin(mid),-Math.cos(mid),0);
          angle += arc;
        }
        direction.applyQuaternion(turn);
        q.setFromUnitVectors(normal.copy(segment).normalize(),direction);
        q.slerp(turn,1-amount);
        rotateFrom(joint,start,target,q);
        joint.premultiply(arm);
        store(dst,row,finger.index+j,joint);
        target.add(segment.applyQuaternion(q));
      }
    }
  }
}
