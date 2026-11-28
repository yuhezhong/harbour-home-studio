import * as THREE from './vendor/three.module.js';

function softBox(w,h,d,r,kind){
  const geo=new THREE.BoxGeometry(w,h,d,48,20,36),p=geo.attributes.position,colors=new Float32Array(p.count*3);
  const v=new THREE.Vector3(),q=new THREE.Vector3(),inner=new THREE.Vector3(w/2-r,h/2-r,d/2-r),low=inner.clone().negate();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);q.copy(v).clamp(low,inner);v.sub(q).normalize().multiplyScalar(r).add(q);
    const nx=v.x/(w/2),ny=v.y/(h/2),nz=v.z/(d/2);
    if(kind==='seat'&&ny>.35){
      const edge=Math.max(0,1-nx*nx),top=Math.max(0,(ny-.35)/.65);
      const sag=.022*Math.exp(-nx*nx*3-nz*nz*2);
      const sideCreases=.0042*Math.sin(v.z*91+Math.sin(v.z*29)*1.8+v.x*17)*Math.exp(-Math.pow((Math.abs(nx)-.82)/.16,2));
      const frontCreases=.0034*Math.sin(v.x*57+Math.sin(v.x*23)*2.1+v.z*19)*Math.exp(-Math.pow((Math.abs(nz)-.84)/.13,2));
      v.y+=(sideCreases+frontCreases-sag)*edge*top;
    }
    if(kind==='back'&&nz>.25){
      const face=Math.max(0,(nz-.25)/.75),volume=(1-nx*nx)*(1-ny*ny);
      const seam=.005*Math.exp(-Math.pow(v.x/.014,2))+.006*Math.exp(-Math.pow(v.y/.016,2));
      const crease=.004*Math.sin(v.x*71+Math.sin(v.x*19)*2+v.y*9)*Math.exp(-Math.pow((Math.abs(ny)-.78)/.18,2));
      v.z+=(.035*volume-seam+crease)*face;
    }
    p.setXYZ(i,v.x,v.y,v.z);
    const edge=Math.pow(Math.max(Math.abs(nx),kind==='seat'?Math.abs(nz):Math.abs(ny)),3),rub=.5+.5*Math.sin(nx*17+ny*9+nz*13),wear=Math.min(1,edge*.65+rub*.22);
    colors.set([1+wear*1.15,1+wear*.64,1+wear*.28],i*3);
  }
  geo.setAttribute('color',new THREE.BufferAttribute(colors,3));geo.computeVertexNormals();return geo;
}
function mesh(parent,geometry,material,pos=[0,0,0]){const o=new THREE.Mesh(geometry,material);o.position.fromArray(pos);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function tube(parent,pts,r,material,closed=false){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),closed,'centripetal');return mesh(parent,new THREE.TubeGeometry(curve,Math.max(32,pts.length*4),r,6,closed),material);}
function rod(parent,a,b,r,material){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),d=bv.clone().sub(av);const o=mesh(parent,new THREE.CylinderGeometry(r,r,d.length(),16),material);o.position.copy(av.add(bv).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
function mergeRigidParts(group,material){
  const parts=group.children.filter(o=>o.isMesh&&o.material===material),geos=[];let count=0;
  for(const o of parts){o.updateMatrix();let geo=o.geometry.clone().applyMatrix4(o.matrix);if(geo.index){const plain=geo.toNonIndexed();geo.dispose();geo=plain;}geos.push(geo);count+=geo.attributes.position.count;}
  if(!count)return;const pos=new Float32Array(count*3),norm=new Float32Array(count*3);let cursor=0;
  for(const geo of geos){pos.set(geo.attributes.position.array,cursor);norm.set(geo.attributes.normal.array,cursor);cursor+=geo.attributes.position.array.length;geo.dispose();}
  for(const o of parts){group.remove(o);o.geometry.dispose();}
  const result=new THREE.BufferGeometry();result.setAttribute('position',new THREE.BufferAttribute(pos,3));result.setAttribute('normal',new THREE.BufferAttribute(norm,3));mesh(group,result,material);
}
function piping(parent,w,d,y,z,r,material){const pts=[];for(let corner=0;corner<4;corner++){const cx=(corner===0||corner===3?1:-1)*(w/2-r),cz=(corner<2?1:-1)*(d/2-r);for(let i=0;i<=8;i++){const a=corner*Math.PI/2+i*Math.PI/16;pts.push([cx+Math.cos(a)*r,y,z+cz+Math.sin(a)*r]);}}return tube(parent,pts,.0026,material,true);}

export function buildLeatherLounge(group,{leather,chrome,wood,seam}){
  leather.vertexColors=true;leather.needsUpdate=true;group.userData.finish='vintage-black-leather';
  for(const x of[-.55,.55]){
    rod(group,[x,.018,-.44],[x,.30,-.44],.016,chrome);
    rod(group,[x,.018,.44],[x,.30,.44],.016,chrome);
    rod(group,[x,.25,-.445],[x,.25,.445],.014,chrome);
    rod(group,[x,.20,-.39],[x,.85,-.50],.012,chrome);
    mesh(group,new THREE.BoxGeometry(.041,.10,.89),wood,[x,.34,0]);
    for(const z of[-.41,.41]){const screw=mesh(group,new THREE.SphereGeometry(.008,10,6),chrome,[x+(x>0?.02:-.02),.34,z]);screw.scale.x=.25;}
  }
  for(const z of[-.425,.425])rod(group,[-.56,.25,z],[.56,.25,z],.014,chrome);
  mesh(group,new THREE.BoxGeometry(1.09,.045,.85),wood,[0,.365,.015]);
  mesh(group,new THREE.BoxGeometry(1.09,.075,.035),wood,[0,.34,.425]);
  mesh(group,softBox(1.12,.19,.82,.075,'seat'),leather,[0,.44,.075]);
  piping(group,1.075,.77,.491,.075,.085,seam);
  const backGroup=new THREE.Group();backGroup.position.set(0,.688,-.365);backGroup.rotation.x=-.30;group.add(backGroup);
  mesh(backGroup,softBox(1.12,.5,.20,.07,'back'),leather);
  const edge=[];const halfW=.54,halfH=.23,r=.05;
  for(let corner=0;corner<4;corner++){const sx=[1,-1,-1,1][corner],sy=[1,1,-1,-1][corner];for(let i=0;i<=8;i++){const a=corner*Math.PI/2+i*Math.PI/16;edge.push([sx*(halfW-r)+Math.cos(a)*r,sy*(halfH-r)+Math.sin(a)*r,.087]);}}
  tube(backGroup,edge,.0024,seam,true);
  tube(backGroup,[[0,-.19,.1],[0,-.08,.122],[0,.02,.125],[0,.13,.116],[0,.20,.1]],.0018,seam);
  tube(backGroup,[[-.48,.015,.09],[-.25,.015,.119],[0,.015,.125],[.25,.015,.119],[.48,.015,.09]],.0015,seam);
  tube(group,[[0,.492,-.23],[0,.514,-.05],[0,.515,.15],[0,.493,.40]],.0012,seam);
}

// Physical outer size, including cushions and frame, is normalized before rotation.
export function fitOuterDimensions(group,w,d,h){
  group.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(group),size=bounds.getSize(new THREE.Vector3());
  group.scale.set(w/size.x,h/size.y,d/size.z);
  group.position.y=-bounds.min.y*group.scale.y;
  group.updateMatrixWorld(true);
  const actual=new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3());
  return {w:actual.x,d:actual.z,h:actual.y};
}

export function buildNaturalPine(group){
  let seed=101;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
  const bark=new THREE.MeshStandardMaterial({color:'#594b39',roughness:1});
  const pot=new THREE.MeshPhysicalMaterial({color:'#742a21',roughness:.38,clearcoat:.25});
  mesh(group,new THREE.CylinderGeometry(.078,.062,.14,40),pot,[0,.07,0]);
  mesh(group,new THREE.CylinderGeometry(.071,.071,.006,32),new THREE.MeshStandardMaterial({color:'#27271f',roughness:1}),[0,.135,0]);
  const rim=mesh(group,new THREE.TorusGeometry(.077,.004,8,48),pot,[0,.14,0]);rim.rotation.x=Math.PI/2;
  for(let i=0;i<32;i++){const a=i/32*Math.PI*2;rod(group,[Math.cos(a)*.063,.012,Math.sin(a)*.063],[Math.cos(a)*.077,.132,Math.sin(a)*.077],.0012,pot);}
  rod(group,[0,.13,0],[.005,.918,-.005],.007,bark);
  const needles=[],dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);
  for(let level=0;level<11;level++){
    const y=.21+level*.064,reach=.222*(1-level/12.0),count=level>7?4:7;
    for(let b=0;b<count;b++){
      const a=b/count*Math.PI*2+level*1.83+rnd()*.35;
      const end=new THREE.Vector3(Math.cos(a)*reach,y+.03+rnd()*.025,Math.sin(a)*reach);
      rod(group,[0,y,0],end.toArray(),.0026,bark);
      for(let j=1;j<=12;j++){
        const t=j/12,center=new THREE.Vector3().lerpVectors(new THREE.Vector3(0,y,0),end,t);
        for(const side of[-1,1]){
          const sideAngle=a+side*(.55+rnd()*.35),length=.045*(1-t*.35)+rnd()*.022;
          const twigEnd=center.clone().add(new THREE.Vector3(Math.cos(sideAngle)*length,.008,Math.sin(sideAngle)*length));
          rod(group,center.toArray(),twigEnd.toArray(),.0008,bark);
          for(let n=0;n<9;n++){
            const f=n/9,base=center.clone().lerp(twigEnd,f),theta=sideAngle+(rnd()-.5)*2.4;
            const dir=new THREE.Vector3(Math.cos(theta)*.65,.35+rnd()*.45,Math.sin(theta)*.65).normalize();
            needles.push({pos:base.clone().addScaledVector(dir,.009),dir,len:.024+rnd()*.016,color:new THREE.Color().setHSL(.28+rnd()*.045,.19+rnd()*.16,.13+rnd()*.12)});
          }
        }
      }
    }
  }
  for(let i=0;i<30;i++){const y=.85+i*.0022,a=i*2.4;needles.push({pos:new THREE.Vector3(Math.cos(a)*.008,y,Math.sin(a)*.008),dir:new THREE.Vector3(Math.cos(a)*.5,.8,Math.sin(a)*.5).normalize(),len:.025,color:new THREE.Color('#3b5340')});}
  const instanced=new THREE.InstancedMesh(new THREE.ConeGeometry(.0018,1,3),new THREE.MeshStandardMaterial({roughness:.9}),needles.length);
  needles.forEach((n,i)=>{dummy.position.copy(n.pos);dummy.quaternion.setFromUnitVectors(up,n.dir);dummy.scale.set(1,n.len,1);dummy.updateMatrix();instanced.setMatrixAt(i,dummy.matrix);instanced.setColorAt(i,n.color);});instanced.castShadow=true;group.add(instanced);
  mergeRigidParts(group,bark);mergeRigidParts(group,pot);
}
