import * as THREE from './vendor/three.module.js';
// Width follows the cabinet run (world z); depth runs front-to-back (world x).
// Photo estimate against the original plan's 600mm cabinet depth; no appliance model is confirmed.
export const KITCHEN_HOB={width:.300,depth:.520,h:.008,x:2.04,z:2.23,baseY:.905,estimated:true,burnerAxis:'front-to-back',cabinetDepthReference:.600};
export function buildKitchenHob(parent){
 const s=KITCHEN_HOB,g=new THREE.Group();g.name='fixed-front-back-domino-hob';g.position.set(s.x,s.baseY,s.z);
 const glass=new THREE.MeshPhysicalMaterial({color:'#101514',roughness:.13,metalness:.12,clearcoat:1,clearcoatRoughness:.1});
 const plate=new THREE.Mesh(new THREE.BoxGeometry(s.depth,s.h,s.width),glass);plate.name='hob-glass-plate';plate.position.y=s.h/2;plate.castShadow=plate.receiveShadow=true;g.add(plate);
 const marking=new THREE.MeshStandardMaterial({color:'#707976',roughness:.7,metalness:.05});
 const ring=(radius,tube,x,z,name)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,6,64),marking);o.name=name;o.rotation.x=-Math.PI/2;o.position.set(x,s.h+.0008,z);g.add(o);return o;};
 // Larger front zone, smaller rear zone; both share the same position along the cabinet run.
 for(const [x,r]of[[-.125,.09],[.115,.07]]){ring(r,.0008,x,0,'hob-burner-ring');ring(r-.003,.0004,x,0,'hob-burner-inner-ring');}
 ring(.006,.0006,-.242,-.065,'hob-power-control');
 for(const z of[-.016,.020,.055]){
  const control=new THREE.Mesh(new THREE.BoxGeometry(.0015,.0008,.009),marking);control.name='hob-touch-control';control.position.set(-.242,s.h+.001,z);g.add(control);
 }
 parent.add(g);return g;
}
