import * as THREE from './vendor/three.module.js';

function addBox(group,w,h,d,x,y,z,material){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;
}
function fabricPanel(width,height,depth,bottom,material){
 const geometry=new THREE.BoxGeometry(width,height,depth,28,36,20),position=geometry.attributes.position;
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i)+height/2+bottom,z=position.getZ(i),t=y/1.49;
  const taper=(.74-.23*t)/.74,edge=Math.sin(Math.PI*(y-bottom)/height);
  // Restrained drape wrinkles, retaining the tapered silhouette from the supplied diagram.
  const fold=.0018*Math.sin(x*42+y*5)*edge*Math.pow(Math.abs(z)/(depth/2),5);
  position.setXYZ(i,x*taper,y,z+Math.sign(z)*fold);
 }
 geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;return mesh;
}
function seam(group,points,material,radius=.002){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,80,radius,6,false),material);group.add(mesh);return mesh;
}

// Supplied diagram: outer width .74m, depth .51m, total height 1.49m; narrower .51m top.
export function buildCoveredCabinet(group,color='#eeeee7'){
 const cloth=new THREE.MeshStandardMaterial({color,roughness:.97,side:THREE.DoubleSide});
 const hem=new THREE.MeshStandardMaterial({color:'#555b58',roughness:1});
 const stitching=new THREE.MeshStandardMaterial({color:'#c5c8bf',roughness:1});
 const red=new THREE.MeshStandardMaterial({color:'#a8352c',roughness:.75});
 group.add(fabricPanel(.74,1.37,.51,.12,cloth));group.add(fabricPanel(.74,.12,.51,0,hem));
 for(const side of[-1,1])seam(group,[[side*.369,.015,.255],[side*.356,.14,.255],[side*.30,.85,.255],[side*.254,1.485,.255]],stitching,.0018);
 seam(group,[[-.28,.145,.259],[.23,.16,.259],[.29,.22,.259],[.205,1.29,.259],[.16,1.36,.259],[-.15,1.36,.259],[-.205,1.29,.259],[-.25,.72,.259]],stitching,.003);
 addBox(group,.012,.032,.006,-.25,.705,.265,red);
 addBox(group,.012,.024,.006,.17,1.36,-.258,red);
 // The cover is closed; do not invent visible shelves or stored contents.
 return group;
}

// Photo-derived black louvred enclosure on the separate A/C platform. Dimensions are estimates.
export const AC_ENCLOSURE={w:.55,d:1.18,h:.90,x:2.443,z:6.33,estimated:true};
export function buildACEnclosure(group){
 const {w,d,h}=AC_ENCLOSURE,frame=new THREE.MeshStandardMaterial({color:'#232b2b',metalness:.5,roughness:.48}),slats=new THREE.MeshStandardMaterial({color:'#303939',metalness:.45,roughness:.5});
 addBox(group,w,.035,d,0,h-.0175,0,frame);addBox(group,w,.035,d,0,.0175,0,frame);
 for(const x of[-w/2+.015,w/2-.015])for(const z of[-d/2+.015,d/2-.015])addBox(group,.03,h,.03,x,h/2,z,frame);
 for(let y=.08;y<h-.05;y+=.075){
  for(const x of[-w/2+.012,w/2-.012]){const mesh=addBox(group,.025,.045,d-.04,x,y,0,slats);mesh.rotation.z=x<0?-.22:.22;}
  for(const z of[-d/2+.012,d/2-.012]){const mesh=addBox(group,w-.04,.045,.025,0,y,z,slats);mesh.rotation.x=z<0?-.22:.22;}
 }
 // No visible brand, fan or pipe routing is inferred from the enclosure photograph.
 return group;
}
