import * as THREE from './vendor/three.module.js';
// A sub-millimetre edge catches light without changing the occupied box.
export function bevelBox(w,h,d,r=Math.min(.0015,w/6,h/6,d/6)){
 const geo=new THREE.BoxGeometry(w,h,d,3,3,3),p=geo.attributes.position,n=geo.attributes.normal;
 const half=new THREE.Vector3(w/2,h/2,d/2),inner=half.clone().addScalar(-r),lo=inner.clone().negate(),v=new THREE.Vector3(),q=new THREE.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);for(const axis of['x','y','z'])if(Math.abs(v[axis])<half[axis]-.0000001)v[axis]=Math.sign(v[axis])*inner[axis];
  q.copy(v).clamp(lo,inner);v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(q);p.setXYZ(i,v.x,v.y,v.z);
 }geo.computeBoundingBox();return geo;
}
export function finishFurniture(group,sharedMaterials=new Set()){
 group.traverse(o=>{
  const p=o.geometry?.parameters;
  if(o.isMesh&&o.geometry.type==='BoxGeometry'&&p.widthSegments===1&&p.heightSegments===1&&p.depthSegments===1){const old=o.geometry;o.geometry=bevelBox(p.width,p.height,p.depth);old.dispose();}
  if(o.isMesh){o.castShadow=o.receiveShadow=true;for(const m of(Array.isArray(o.material)?o.material:[o.material]))if(m&&!sharedMaterials.has(m))o.userData.dynamicMaterial=true;}
 });
}
