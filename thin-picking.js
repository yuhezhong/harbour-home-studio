import * as THREE from './vendor/three.module.js';
// A hit region only: no invisible mesh, changed bounds, collision size or shadow.
export function enableThinPicking(root,padding=.035){
 const bounds=new THREE.Box3(),point=new THREE.Vector3();
 root.raycast=function(raycaster,hits){
  bounds.setFromObject(this).expandByScalar(padding);
  if(!raycaster.ray.intersectBox(bounds,point))return;
  const distance=raycaster.ray.origin.distanceTo(point);
  if(distance>=raycaster.near&&distance<=raycaster.far)hits.push({distance,point:point.clone(),object:this});
 };
}
