import * as THREE from './vendor/three.module.js';
import {fitOuterDimensions} from './realistic-furniture.js';
export const KYRRE={w:.42,d:.48,h:.45,seatW:.34,seatD:.35,maxLoadKg:110,article:'804.200.40',source:'https://www.ikea.com.hk/zh/products/dining-chairs/dining-stools/kyrre-art-80420040'};
function mesh(g,geometry,material,name){const o=new THREE.Mesh(geometry,material);o.name=name;o.castShadow=o.receiveShadow=true;o.userData.dynamicMaterial=true;g.add(o);return o;}
// One stool only: rounded triangular plywood seat, three bent flat plywood legs.
export function buildKyrre(group,{color='#b7a07a',grain=null}={}){
 const wood=new THREE.MeshStandardMaterial({color,map:grain,roughness:.66}),edge=new THREE.MeshStandardMaterial({color:new THREE.Color(color).multiplyScalar(.91),roughness:.73});
 const seat=new THREE.Group();seat.name='kyrre-single-seat';group.add(seat);
 const triangle=[new THREE.Vector2(-.20,-.16),new THREE.Vector2(.20,-.16),new THREE.Vector2(0,.23)],shape=new THREE.Shape(),fraction=.28;
 for(let i=0;i<3;i++){const p=triangle[i],previous=triangle[(i+2)%3],next=triangle[(i+1)%3],a=p.clone().lerp(previous,fraction),b=p.clone().lerp(next,fraction);if(i===0)shape.moveTo(a.x,a.y);else shape.lineTo(a.x,a.y);shape.quadraticCurveTo(p.x,p.y,b.x,b.y);}shape.closePath();
 const seatGeo=new THREE.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:true,bevelThickness:.002,bevelSize:.003,bevelSegments:3,curveSegments:20});seatGeo.rotateX(-Math.PI/2);seatGeo.rotateY(Math.PI);
 const seatMesh=mesh(seat,seatGeo,[wood,edge],'kyrre-triangular-seat');fitOuterDimensions(seat,KYRRE.seatW,KYRRE.seatD,.018);let bounds=new THREE.Box3().setFromObject(seat),center=bounds.getCenter(new THREE.Vector3());seat.position.x-=center.x;seat.position.z-=center.z;seat.position.y+=.432;
 const legs=new THREE.Group();legs.name='kyrre-three-bent-legs';group.add(legs);
 const profile=new THREE.Shape();profile.moveTo(.245,0);profile.lineTo(.210,.347);profile.bezierCurveTo(.204,.411,.175,.432,.112,.432);profile.lineTo(.112,.411);profile.bezierCurveTo(.163,.411,.184,.396,.188,.345);profile.lineTo(.224,0);profile.closePath();
 for(let i=0;i<3;i++){const geo=new THREE.ExtrudeGeometry(profile,{depth:.044,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2,curveSegments:16});geo.translate(0,0,-.022);const leg=mesh(legs,geo,[wood,edge],'kyrre-bent-leg-'+(i+1));leg.rotation.y=-Math.PI/2+i*Math.PI*2/3;}
 fitOuterDimensions(legs,KYRRE.w,KYRRE.d,.432);bounds=new THREE.Box3().setFromObject(legs);center=bounds.getCenter(new THREE.Vector3());legs.position.x-=center.x;legs.position.z-=center.z;
 group.userData.catalogArticle=KYRRE.article;group.userData.instanceCount=1;return group;
}
