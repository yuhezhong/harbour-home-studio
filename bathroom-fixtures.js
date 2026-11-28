import * as THREE from './vendor/three.module.js';

export const BATH_WINDOW={x:4.7,z:1.875,width:.34,sill:.98,top:2.20,estimated:true};
export const SHOWER={x:4.18,z:1.26,railBottom:1.08,railTop:1.96,estimated:true};
function box(parent,w,h,d,x,y,z,material){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function cylinder(parent,r,h,x,y,z,material){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24),material);mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh;}
export function buildBathWindow(parent){
 const spec=BATH_WINDOW,group=new THREE.Group();group.name='bathroom-right-wall-window';
 const frame=new THREE.MeshStandardMaterial({color:'#6d7771',metalness:.6,roughness:.38}),glass=new THREE.MeshStandardMaterial({color:'#c0d4cf',roughness:.75,transparent:true,opacity:.65,depthWrite:false}),sill=new THREE.MeshStandardMaterial({color:'#b4ac9c',roughness:.75});
 const h=spec.top-spec.sill;
 box(group,.012,h-.04,spec.width-.04,spec.x,(spec.top+spec.sill)/2,spec.z,glass);
 for(const z of[spec.z-spec.width/2,spec.z+spec.width/2])box(group,.065,h,.025,spec.x,(spec.top+spec.sill)/2,z,frame);
 for(const y of[spec.sill,spec.top])box(group,.065,.025,spec.width+.025,spec.x,y,spec.z,frame);
 box(group,.275,.025,spec.width+.05,spec.x,spec.sill-.015,spec.z,sill);
 box(group,.018,.065,.012,spec.x-.047,1.57,spec.z+spec.width/2-.04,frame);
 parent.add(group);return group;
}
export function buildWallShower(parent){
 const group=new THREE.Group();group.name='shower-on-rear-wall';
 const chrome=new THREE.MeshStandardMaterial({color:'#bbc4c1',metalness:.9,roughness:.24}),dark=new THREE.MeshStandardMaterial({color:'#626f69',roughness:.5});
 const {x,z,railBottom,railTop}=SHOWER;
 cylinder(group,.012,railTop-railBottom,x,(railBottom+railTop)/2,z,chrome);
 for(const y of[railBottom,railTop-.035])box(group,.045,.035,.065,x,y,z-.025,chrome);
 // A hand shower on its vertical rail, facing into the shower from the rear wall.
 const head=cylinder(group,.045,.018,x,1.88,z+.045,chrome);head.rotation.x=Math.PI/2-.28;
 const face=cylinder(group,.037,.002,x,1.88,z+.055,dark);face.rotation.copy(head.rotation);
 const handle=cylinder(group,.012,.16,x,1.77,z+.032,chrome);handle.rotation.x=-.20;
 box(group,.22,.055,.07,x,1.02,z+.012,chrome);
 for(const dx of[-.078,.078]){const knob=cylinder(group,.024,.025,x+dx,1.02,z+.058,chrome);knob.rotation.x=Math.PI/2;}
 const curve=new THREE.CatmullRomCurve3([[x,1.70,z+.045],[x+.12,1.13,z+.075],[x+.10,.67,z+.09],[x-.06,.61,z+.075],[x-.07,1.00,z+.05]].map(p=>new THREE.Vector3(...p)));
 const hose=new THREE.Mesh(new THREE.TubeGeometry(curve,64,.006,8,false),chrome);group.add(hose);
 parent.add(group);return group;
}
