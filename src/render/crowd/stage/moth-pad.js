import { Matrix4, Vector3 } from 'three';
import { R } from '../pose.js';
import { hit } from './common.js';

export const MOTH_PAD_LEVEL = .022;
export const MOTH_MOUTH_OFFSET = [0,.060,.087];
export const MOTH_MIC_HEAD = .13;
export const MOTH_RIG_MARK = [-.56,.42];

const ANCHOR = .49;
const PADS = [1,3,5,7,6,4,2,0];
const across = new Vector3(), along = new Vector3(), normal = new Vector3(), center = new Vector3();
const matrix = new Matrix4(), button = new Vector3(), palm = new Vector3();
const elbow = new Vector3(), scaleVector = new Vector3();

export function padStroke(q) {
  const pad = PADS[Math.round(q.beat*2)%PADS.length];
  const strike = hit(q,.5);
  return [(pad%2 ? 1 : -1)*.032, -.084+Math.floor(pad/2)*.056,
    MOTH_PAD_LEVEL+.101*Math.max(0,(.83-strike)/.83)];
}

/** Put the two straps around the solved forearm in its own rest frame. */
export function mothPadMatrix(rest,forearm,scale,out) {
  elbow.fromArray(rest.joints[4]);
  along.copy(elbow).sub(center.fromArray(rest.arms[0].palm)).normalize();
  normal.set(0,0,1).addScaledVector(along,-along.z).normalize();
  across.crossVectors(along,normal).normalize();
  center.lerp(elbow,ANCHOR).addScaledVector(normal,.044*rest.size);
  return out.makeBasis(across,along,normal).scale(scaleVector.setScalar(scale))
    .setPosition(center).premultiply(forearm);
}

/** Lead the finger strike with a reachable palm target on the face of the pad. */
export function mothTapPose(pose,rest,forearm,tool) {
  mothPadMatrix(rest,forearm,rest.size*tool.size,matrix);
  button.fromArray(tool.pick).applyMatrix4(matrix);
  normal.setFromMatrixColumn(matrix,2).normalize();
  across.setFromMatrixColumn(matrix,0).normalize();
  palm.copy(button).addScaledVector(normal,.074).addScaledVector(across,-.031);
  const hands = pose.hands.slice();
  hands[R] = {on:true,x:palm.x/rest.size,y:palm.y/rest.size,z:palm.z/rest.size,out:.39,poleZ:-.39};
  return {...pose,hands};
}
