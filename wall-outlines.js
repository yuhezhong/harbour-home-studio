import * as THREE from './vendor/three.module.js';
// Render-only edges: do not change wall solids, collisions or camera obstruction tests.
export function addWallOutlines(group){
 for(const solid of [...group.children]){
  if(!solid.isMesh||!solid.geometry)continue;
  const edge=new THREE.LineSegments(new THREE.EdgesGeometry(solid.geometry,35),new THREE.LineBasicMaterial({color:'#6f8074',transparent:true,opacity:.72,depthWrite:false}));
  edge.name='wall-corner-outline';edge.position.copy(solid.position);edge.quaternion.copy(solid.quaternion);edge.scale.copy(solid.scale);edge.renderOrder=2;edge.userData.wallEdge=true;edge.userData.dynamicMaterial=true;
  edge.raycast=()=>{};group.add(edge);
  solid.material.polygonOffset=true;solid.material.polygonOffsetFactor=1;solid.material.polygonOffsetUnits=1;
 }
}
export function setWallAppearance(group,opacity){
 for(const part of group.children){
  const edge=!!part.userData.wallEdge;part.material.opacity=edge?Math.max(.42,opacity*.72):opacity;
  part.material.depthWrite=!edge&&opacity>.95;part.castShadow=!edge&&opacity>.95;
 }
}
