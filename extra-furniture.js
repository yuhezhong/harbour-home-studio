import * as THREE from './vendor/three.module.js';
import {fitOuterDimensions} from './realistic-furniture.js';
import {createMirrorSurface} from './mirror-surface.js';
function box(g,w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
function rod(g,a,b,r,m){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(start),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),20),m);o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());o.castShadow=true;g.add(o);return o;}
function tube(g,points,r,m){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal'),o=new THREE.Mesh(new THREE.TubeGeometry(curve,72,r,8,false),m);o.castShadow=true;g.add(o);return o;}
// IKEA SOLVINDEN 706.193.95: official height 1.60m; footprint remains an estimate.
export function buildLampStand(g,color='#d8d4b8'){
 const tint=color.toLowerCase()==='#e7e8df'?'#d8d4b8':color;
 const cream=new THREE.MeshStandardMaterial({color:tint,metalness:.12,roughness:.58}),orange=new THREE.MeshStandardMaterial({color:'#f07d0b',metalness:.08,roughness:.55}),joint=new THREE.MeshStandardMaterial({color:'#c6c2aa',roughness:.67});
 const V=(y,z)=>new THREE.Vector3(0,y,z),path=new THREE.CurvePath();
 // The lower cream foot and upper wavy arm lie in the same Y/Z plane.
 path.add(new THREE.LineCurve3(V(.012,.13),V(.012,-.055)));
 path.add(new THREE.CubicBezierCurve3(V(.012,-.055),V(.012,-.086),V(.036,-.110),V(.067,-.110)));
 path.add(new THREE.LineCurve3(V(.067,-.110),V(1.526,-.110)));
 path.add(new THREE.CubicBezierCurve3(V(1.526,-.110),V(1.573,-.110),V(1.587,-.098),V(1.587,-.079)));
 let y=1.587,z=-.079;for(let i=0;i<6;i++){const nextY=i%2===0?1.552:1.587,nextZ=z+.04;path.add(new THREE.CubicBezierCurve3(V(y,z),V(y,z+.018),V(nextY,z+.022),V(nextY,nextZ)));y=nextY;z=nextZ;}
 const pipe=new THREE.Mesh(new THREE.TubeGeometry(path,360,.0065,12,false),cream);pipe.name='solvinden-continuous-cream-pipe';pipe.castShadow=pipe.receiveShadow=true;g.add(pipe);
 const weight=rod(g,[-.157,.019,.055],[.157,.019,.055],.018,orange);weight.name='solvinden-orange-crossweight';
 for(const x of[-.158,.158]){const end=new THREE.Mesh(new THREE.CircleGeometry(.016,32),orange);end.rotation.y=x<0?-Math.PI/2:Math.PI/2;end.position.set(x,.019,.055);end.name='solvinden-weight-endcap';g.add(end);}
 for(const seamY of[.16,.82,1.49]){const seam=new THREE.Mesh(new THREE.CylinderGeometry(.0067,.0067,.0025,20),joint);seam.position.set(0,seamY,-.110);seam.name='solvinden-pole-joint';g.add(seam);for(const dy of[-.009,.009]){const screw=new THREE.Mesh(new THREE.SphereGeometry(.0016,8,6),joint);screw.position.set(.0064,seamY+dy,-.110);g.add(screw);}}
 for(const [capY,capZ]of[[.012,.13],[y,z]]){const cap=new THREE.Mesh(new THREE.SphereGeometry(.0065,12,8),cream);cap.position.set(0,capY,capZ);g.add(cap);}
 return g;
}
export function buildNissedal(g){
 const frame=new THREE.MeshStandardMaterial({color:'#1c2020',roughness:.6}),back=new THREE.MeshStandardMaterial({color:'#494a45',roughness:.9});
 box(g,.4,1.5,.014,0,.75,-.0055,back);
 for(const x of[-.191,.191])box(g,.018,1.5,.025,x,.75,0,frame);
 for(const y of[.009,1.491])box(g,.364,.018,.025,0,y,0,frame);
 const mirror=createMirrorSurface(.364,1.464);mirror.position.set(0,.75,.0115);g.add(mirror);
 return g;
}
export function buildGreyCart(g,color='#8b8e8d'){
 const core=new THREE.Group();core.name='folding-cart-core';g.add(core);
 const body=new THREE.MeshStandardMaterial({color,roughness:.76}),edge=new THREE.MeshStandardMaterial({color:'#737a78',roughness:.65}),black=new THREE.MeshStandardMaterial({color:'#343a39',roughness:.85}),metal=new THREE.MeshStandardMaterial({color:'#bdc5c3',metalness:.75,roughness:.35});
 for(const x of[-.17,.17])for(const z of[-.15,.15]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.018,24),black);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.035,z);wheel.castShadow=true;core.add(wheel);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.019,20),edge);hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);core.add(hub);box(core,.022,.027,.025,x,.074,z,metal);
 }
 box(core,.416,.025,.38,0,.09,0,edge);
 for(const x of[-.208,.208])box(core,.014,.338,.38,x,.267,0,body);
 for(const z of[-.19,.19])box(core,.402,.338,.014,0,.267,z,body);
 for(const x of[-.14,-.07,0,.07,.14])for(const z of[-.198,.198])box(core,.009,.25,.003,x,.275,z,edge);
 box(core,.43,.022,.395,0,.446,0,body);
 for(const x of[-.15,-.10,-.05,0,.05,.10,.15])box(core,.006,.003,.365,x,.4585,0,edge);
 for(const x of[-.19,.19])for(const z of[-.17,.17])box(core,.027,.019,.028,x,.445,z,edge);
 fitOuterDimensions(core,.43,.395,.46);
 // Handle extension is photo-estimated; supplied 46cm height is retained for the unfolded cart body.
 for(const x of[-.12,.12]){rod(g,[x,.36,-.16],[x,.64,-.16],.011,edge);rod(g,[x,.60,-.16],[x,.88,-.16],.008,metal);}
 box(g,.30,.035,.035,0,.8825,-.16,edge);box(g,.23,.018,.036,0,.88,-.159,body);
 return g;
}
