import * as THREE from './vendor/three.module.js';
function box(g,w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
function tube(g,points,r,material){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');const o=new THREE.Mesh(new THREE.TubeGeometry(curve,28,r,6,false),material);o.castShadow=true;g.add(o);return o;}
// User's item 1 only: MACKAPÄR, 78cm wide × 32cm deep × 200cm high.
export function buildMackapar(group,color='#eeeeea'){
 const metal=new THREE.MeshStandardMaterial({color,metalness:.18,roughness:.56}),feet=new THREE.MeshStandardMaterial({color:'#bcbfb8',roughness:.85});
 for(const x of[-.381,.381])for(const z of[-.151,.151]){
  box(group,.018,1.99,.018,x,1.005,z,metal);box(group,.019,.01,.019,x,.005,z,feet);
 }
 for(const y of[.115,.365,1.975]){
  box(group,.762,.017,.302,0,y,0,metal);
  for(const x of[-.377,.377])box(group,.012,.037,.302,x,y+.009,0,metal);
  for(const z of[-.145,.145])box(group,.762,.032,.012,0,y+.007,z,metal);
 }
 for(const y of[1.12,1.88]){
  box(group,.762,.024,.018,0,y,-.136,metal);
  for(const x of[-.27,-.135,0,.135,.27]){
   tube(group,[[x,y+.008,-.125],[x,y-.04,-.105],[x,y-.06,-.07],[x,y-.035,-.05]],.004,metal);
  }
 }
 // Open rack; no STUK hanging insert or unprovided clothes are added.
 return group;
}
