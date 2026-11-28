import * as THREE from './vendor/three.module.js';
function softenedBox(width,height,depth,radius){
 const geometry=new THREE.BoxGeometry(width,height,depth,42,12,56),positions=geometry.attributes.position;
 const inner=new THREE.Vector3(width/2-radius,height/2-radius,depth/2-radius),low=inner.clone().negate(),v=new THREE.Vector3(),q=new THREE.Vector3();
 for(let i=0;i<positions.count;i++){
  v.fromBufferAttribute(positions,i);q.copy(v).clamp(low,inner);v.sub(q).normalize().multiplyScalar(radius).add(q);
  if(v.y>height/2-.015){const fade=(1-Math.pow(v.x/(width/2),2))*(1-Math.pow(v.z/(depth/2),2));v.y-=.0015*fade*(1+Math.sin(v.x*26)*Math.sin(v.z*22));}
  positions.setXYZ(i,v.x,v.y+height/2,v.z);
 }
 geometry.computeVertexNormals();return geometry;
}
function edgePiping(group,width,depth,y,material){
 const r=.07,points=[];
 for(let corner=0;corner<4;corner++){
  const cx=[1,-1,-1,1][corner]*(width/2-r),cz=[1,1,-1,-1][corner]*(depth/2-r);
  for(let i=0;i<=10;i++){const a=corner*Math.PI/2+i*Math.PI/20;points.push(new THREE.Vector3(cx+Math.cos(a)*r,y,cz+Math.sin(a)*r));}
 }
 const curve=new THREE.CatmullRomCurve3(points,true,'centripetal'),mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,160,.0022,6,true),material);group.add(mesh);
}
// A bare grey mattress only. Width 1.50m, length 2.00m, approximate thickness .26m.
export function buildGreyMattress(group,color='#8c9093'){
 const fabric=new THREE.MeshStandardMaterial({color,roughness:1,metalness:0});
 const stitching=new THREE.MeshStandardMaterial({color:'#a6aaac',roughness:1});
 const mattress=new THREE.Mesh(softenedBox(1.5,.26,2,.045),fabric);mattress.castShadow=mattress.receiveShadow=true;group.add(mattress);
 edgePiping(group,1.465,1.965,.235,stitching);edgePiping(group,1.465,1.965,.025,stitching);
 return group;
}
