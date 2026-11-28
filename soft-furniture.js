import * as THREE from './vendor/three.module.js';

// Small deterministic, seamless fibre maps; no external images or per-frame work.
export function textileTexture(kind){
 const size=512,pixels=new Uint8Array(size*size*4);let seed=1973;
 const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const cx=x%16,cy=y%16,dx=(cx-7.5)/6,dy=(cy-7.5)/5.5;
  const ring=Math.exp(-Math.pow(Math.sqrt(dx*dx+dy*dy)-.72,2)*25);
  const macro=6*Math.sin(x*Math.PI/64)*Math.sin(y*Math.PI/64);
  const weave=kind==='bag'?Math.sin(x*Math.PI/2)*3+Math.sin(y*Math.PI/2)*3:(ring*40-25)+macro;
  const shade=Math.round((kind==='bag'?239:222)+weave+(random()-.5)*(kind==='bag'?7:22)),i=(y*size+x)*4;
  pixels[i]=pixels[i+1]=pixels[i+2]=Math.min(255,Math.max(0,shade));pixels[i+3]=255;
 }
 const map=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=8;
 map.repeat.set(kind==='bag'?3:kind==='blue'?4:6,kind==='bag'?3:kind==='blue'?3:5);map.needsUpdate=true;return map;
}
function roundedBox(w,h,d,r,segments=16){
 const geo=new THREE.BoxGeometry(w,h,d,segments,6,segments),p=geo.attributes.position;
 const inner=new THREE.Vector3(w/2-r,h/2-r,d/2-r),lo=inner.clone().negate(),v=new THREE.Vector3(),q=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.copy(v).clamp(lo,inner);v.sub(q).normalize().multiplyScalar(r).add(q);p.setXYZ(i,v.x,v.y,v.z);}
 geo.computeVertexNormals();return geo;
}
function mesh(g,geometry,material,name){const m=new THREE.Mesh(geometry,material);m.name=name;m.castShadow=m.receiveShadow=true;m.userData.dynamicMaterial=true;if(material.map)m.userData.disposeMap=true;g.add(m);return m;}
function rim(g,w,d,y,r,material,name){
 const pts=[];for(const[cx,cz,start]of[[w/2-r,d/2-r,0],[-w/2+r,d/2-r,90],[-w/2+r,-d/2+r,180],[w/2-r,-d/2+r,270]])
  for(let i=0;i<=10;i++){const a=(start+i*9)*Math.PI/180;pts.push(new THREE.Vector3(cx+Math.cos(a)*r,y,cz+Math.sin(a)*r));}
 const curve=new THREE.CatmullRomCurve3(pts,true,'centripetal');return mesh(g,new THREE.TubeGeometry(curve,120,.0011,5,true),material,name);
}
export function buildStorageBag(g,color='#eeede6'){
 const w=.62,d=.53,h=.19,map=textileTexture('bag');
 const cloth=new THREE.MeshPhysicalMaterial({color,map,bumpMap:map,bumpScale:.0007,roughness:.96,metalness:0,transmission:.035,thickness:.003,sheen:.22,sheenRoughness:1,sheenColor:'#ffffff'});
 const seam=new THREE.MeshStandardMaterial({color:'#d8d7cc',roughness:.95});
 const geo=roundedBox(w,h,d,.014,28),p=geo.attributes.position;
 // Broad, shallow creases and a softly filled lid; seams stay at the true envelope.
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const edgeX=Math.max(0,1-(x/(w/2))**2),edgeZ=Math.max(0,1-(z/(d/2))**2);
  if(y>.04)y-=.004*edgeX*edgeZ*(.55+.45*Math.cos(x*36+z*18));
  if(z>d*.36)z-=.002*edgeX*(.5+.5*Math.sin(x*70+y*15));
  p.setXYZ(i,x,y,z);
 }geo.computeVertexNormals();mesh(g,geo,cloth,'storage-bag-soft-fibre-body').position.y=h/2;
 rim(g,w-.007,d-.007,.015,.022,seam,'storage-bag-bottom-binding');
 rim(g,w-.008,d-.008,h-.024,.023,seam,'storage-bag-lid-zipper');
 // The photo shows a centre-front stitched strip and two zipper pulls on the lid.
 const front=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.017,d/2-.003),new THREE.Vector3(-.002,.09,d/2-.004),new THREE.Vector3(0,h-.024,d/2-.005)]);
 mesh(g,new THREE.TubeGeometry(front,14,.0009,5,false),seam,'storage-bag-front-seam');
 for(const x of[-.007,.007]){const pull=mesh(g,roundedBox(.004,.0025,.021,.001),seam,'storage-bag-zip-pull');pull.position.set(x,h-.020,d/2-.022);pull.rotation.x=-.32;}
 return g;
}
export function buildWoolRug(g,color='#f0eee5',{w=2.35,d=1.825}={}){
 const map=textileTexture('wool'),pile=new THREE.MeshPhysicalMaterial({color,map,bumpMap:map,bumpScale:.004,roughness:1,sheen:.28,sheenRoughness:1,sheenColor:'#fffdf6'});
 // Default thickness is an explicit estimate; width/depth were chosen by the user.
 const surface=mesh(g,roundedBox(w,.016,d,.006,36),pile,'wool-rug-soft-pile');surface.position.y=.008;
 const binding=new THREE.MeshStandardMaterial({color,roughness:1});rim(g,w-.008,d-.008,.008,.011,binding,'wool-rug-bound-edge');
 return g;
}

export function buildBlueRug(g,color='#163d72',{w=2.35,d=1.875,h=.012}={}){
 const map=textileTexture('blue'),pile=new THREE.MeshPhysicalMaterial({color,map,bumpMap:map,bumpScale:.0035,roughness:1,sheen:.22,sheenRoughness:1});
 const body=mesh(g,roundedBox(w,h,d,Math.min(.004,h/3),36),pile,'blue-rug-loop-pile');body.position.y=h/2;
 const binding=new THREE.MeshStandardMaterial({color,roughness:.95});rim(g,w-.008,d-.008,h*.6,.011,binding,'blue-rug-bound-edge');return g;
}
