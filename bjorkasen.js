import * as THREE from './vendor/three.module.js';
import {fitOuterDimensions} from './realistic-furniture.js';
function box(g,w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
function rod(g,a,b,r,m){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(start),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),20),m);o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());o.castShadow=true;g.add(o);return o;}
function roundPoints(w,d,r,y){const pts=[];for(let corner=0;corner<4;corner++){const cx=[1,-1,-1,1][corner]*(w/2-r),cz=[1,1,-1,-1][corner]*(d/2-r);for(let i=0;i<=10;i++){const a=corner*Math.PI/2+i*Math.PI/20;pts.push(new THREE.Vector3(cx+Math.cos(a)*r,y,cz+Math.sin(a)*r));}}return pts;}
function tube(g,pts,r,m,closed=false){const curve=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new THREE.Vector3(...p)),closed,'centripetal'),o=new THREE.Mesh(new THREE.TubeGeometry(curve,96,r,8,closed),m);o.castShadow=true;g.add(o);return o;}
function tray(g,m){
 const w=.46,d=.35,r=.032,shape=new THREE.Shape();shape.moveTo(-w/2+r,-d/2);shape.lineTo(w/2-r,-d/2);shape.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);shape.lineTo(w/2,d/2-r);shape.quadraticCurveTo(w/2,d/2,w/2-r,d/2);shape.lineTo(-w/2+r,d/2);shape.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);shape.lineTo(-w/2,-d/2+r);shape.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:false,curveSegments:12});geometry.rotateX(-Math.PI/2);const o=new THREE.Mesh(geometry,m);o.position.y=.625;o.castShadow=o.receiveShadow=true;g.add(o);
 tube(g,roundPoints(.448,.338,.028,.644),.006,m,true);
}
// Main stand follows the supplied 46 × 35 × 65cm dimensions. Side cup holder is photo-estimated.
export function buildBjorkasen(group,color='#b5ae9e'){
 const material=new THREE.MeshStandardMaterial({color,metalness:.18,roughness:.68}),inner=new THREE.MeshStandardMaterial({color:'#aaa393',metalness:.3,roughness:.55}),dark=new THREE.MeshStandardMaterial({color:'#75756b',roughness:.8});
 const core=new THREE.Group();core.name='bjorkasen-core';group.add(core);tray(core,material);
 tube(core,[[-.185,.011,.163],[-.185,.011,-.08],[-.15,.011,-.125],[.15,.011,-.125],[.185,.011,-.08],[.185,.011,.163]],.011,material);
 for(const x of[-.185,.185]){
  rod(core,[x,.025,-.105],[x,.555,-.105],.011,material);rod(core,[x,.52,-.105],[x,.625,-.105],.0075,inner);
  for(const y of[.38,.43,.48])box(core,.002,.004,.002,x+.011,y,-.105,dark);
  box(core,.028,.015,.045,x,.615,-.105,material);
 }
 fitOuterDimensions(core,.46,.35,.65);
 // The accessory is attached on the user's right; no cup or laptop is invented.
 const holder=new THREE.Group();holder.name='bjorkasen-cup-holder';group.add(holder);
 box(holder,.067,.013,.022,.23,.525,-.10,material);
 const cupMaterial=material.clone();cupMaterial.side=THREE.DoubleSide;
 const shell=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.034,40,1,true),cupMaterial);shell.position.set(.265,.525,-.10);holder.add(shell);
 for(const y of[.508,.542]){const rim=new THREE.Mesh(new THREE.RingGeometry(.034,.04,40),cupMaterial);rim.rotation.x=-Math.PI/2;rim.position.set(.265,y,-.10);holder.add(rim);}
 return group;
}
