import * as THREE from './vendor/three.module.js';
// Render-only near-view sectioning. Furniture data, collisions and camera position are untouched.
export function createCloseView(){
 const plane=new THREE.Plane(),ray=new THREE.Raycaster(),forward=new THREE.Vector3(),point=new THREE.Vector3(),samples=[[-.32,-.25],[0,-.25],[.32,-.25],[-.32,0],[0,0],[.32,0],[-.32,.25],[0,.25],[.32,.25]];
 let active=false,cutDepth=0,applied=null,roots=[],bounds=new Map(),materials=[],hidden=[];
 function prepare(architecture,units,walls,sharedMaterials){
  roots=[...walls,...units];bounds=new Map();hidden=[];architecture.updateWorldMatrix(true,true);
  for(const root of roots){root.visible=true;bounds.set(root,new THREE.Box3().setFromObject(root));}
  const collected=new Set();architecture.traverse(object=>{
   if((!object.isMesh&&!object.isLineSegments)||object.userData.keepInCloseView)return;
   const prepareMaterial=original=>{const m=sharedMaterials.has(original)?original.clone():original;m.clippingPlanes=null;m.clipShadows=true;collected.add(m);return m;};
   object.material=Array.isArray(object.material)?object.material.map(prepareMaterial):prepareMaterial(object.material);object.userData.dynamicMaterial=true;
  });materials=[...collected];applied=null;
 }
 function update(camera,target,{enabled,mode}){
  const distance=camera.position.distanceTo(target),eligible=enabled&&camera.isPerspectiveCamera&&mode!=='top';
  active=!!(eligible&&distance<(active?3.8:3.2));
  for(const root of roots)root.visible=true;hidden=[];
  cutDepth=0;
  if(active){
   camera.updateMatrixWorld(true);camera.getWorldDirection(forward);
   const cutDistance=cutDepth=Math.max(.015,Math.min(1.6,distance*.52,Math.max(.015,distance-.05)));
   point.copy(camera.position).addScaledVector(forward,cutDistance);plane.setFromNormalAndCoplanarPoint(forward,point);
   const obstructing=new Set(),rootSet=new Set(roots),focusInside=root=>bounds.get(root)?.clone().expandByScalar(.03).containsPoint(target);
   for(const root of roots)if(!focusInside(root)&&bounds.get(root)?.containsPoint(camera.position))obstructing.add(root);
   ray.far=Math.max(.01,distance-.12);
   for(const [x,y]of samples){ray.setFromCamera(new THREE.Vector2(x,y),camera);for(const hit of ray.intersectObjects(roots,true)){let root=hit.object;while(root&&!rootSet.has(root))root=root.parent;if(root&&!focusInside(root))obstructing.add(root);}}
   hidden=[...obstructing];for(const root of hidden)root.visible=false;
  }
  if(applied!==active){for(const material of materials){material.clippingPlanes=active?[plane]:null;material.needsUpdate=true;}applied=active;}
  return active;
 }
 return{prepare,update,getState:()=>({active,hidden:hidden.map(root=>root.name||'墙体'),clipDistance:cutDepth})};
}
