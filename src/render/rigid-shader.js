// tie() assigns every machine and kit vertex to exactly one joint.
// Keep the bind transforms, but fetch only that joint's four texels.
export function rigidVertex(source){
  return source.replace('#include <skinbase_vertex>',`
    #ifdef USE_SKINNING
      mat4 rigidJoint = bindMatrixInverse * getBoneMatrix(skinIndex.x) * bindMatrix;
    #endif`)
    .replace('#include <skinnormal_vertex>',`
    #ifdef USE_SKINNING
      objectNormal = mat3(rigidJoint) * objectNormal;
      #ifdef USE_TANGENT
        objectTangent = mat3(rigidJoint) * objectTangent;
      #endif
    #endif`)
    .replace('#include <skinning_vertex>',`
    #ifdef USE_SKINNING
      transformed = (rigidJoint * vec4(transformed, 1.0)).xyz;
    #endif`);
}
