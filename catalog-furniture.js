import * as THREE from './vendor/three.module.js';
import {buildKyrre,KYRRE} from './kyrre.js';
import {buildStorageBag,buildWoolRug} from './soft-furniture.js?v=2';
// User-supplied product screenshots. Metres, in width × depth × height order.
const walnut='#51402d',cubePath='M13 6h38v36H13zM17 10h30v28H17z';
export const ADDITIONAL_CATALOG={
 storageBag:{name:'白色环保收纳袋',icon:'▱',w:.62,d:.53,h:.19,color:'#eeede6',cat:'你的家具',photo:'photos/storage-bag-reference.jpg',path:'M8 17 32 8 56 17 32 27zM8 17v19l24 8 24-8V17M32 27v17M10 21l22 8 22-8',note:'商品截图：宽62 × 深53 × 高19cm，100%聚丙烯纤维。暖白色软袋、纤维纹理、包边和拉链。可用「放到衣柜顶」或「叠放」放在尺寸足够的柜顶；袋子自身不承托其他家具。'},
 woolRug:{name:'乳白色羊毛地毯 · 同蓝毯尺寸',icon:'▧',w:2.35,d:1.825,h:.016,color:'#f0eee5',cat:'软装',path:'M8 9h48v31H8zM11 12h42v25H11zM14 16h36M14 21h36M14 26h36M14 31h36',note:'按你指定沿用蓝色地毯尺寸：宽235 × 长182.5cm。乳白色羊毛短绒效果；厚度约1.6cm为模型估算，未提供实物地毯照片。'},
 woolRug140:{name:'乳白色羊毛地毯 · 140×200',icon:'▧',w:1.40,d:2.00,h:.016,color:'#f0eee5',cat:'软装',path:'M17 3h30v42H17zM20 6h24v36H20zM23 12h18M23 18h18M23 24h18M23 30h18M23 36h18',note:'按你指定尺寸：宽140 × 长200cm。乳白色羊毛短绒效果；厚度约1.6cm为模型估算，未提供实物地毯照片。'},
 storklintaFour:{name:'STORKLINTA 四格抽屉柜',icon:'▤',w:.70,d:.50,h:.98,color:'#eeefeb',cat:'你的家具',photo:'photos/storklinta-four-reference.jpg',path:'M15 3h34v42H15zM16 14h32M16 24h32M16 34h32M18 6h28M18 17h28M18 27h28M18 37h28',note:'白色四格抽屉柜；你提供的商品截图尺寸：宽70 × 深50 × 高98cm。'},
 storklintaThree:{name:'STORKLINTA 三层抽屉柜',icon:'▤',w:.70,d:.50,h:.75,color:'#eeefeb',cat:'你的家具',photo:'photos/storklinta-three-reference.jpg',path:'M13 7h38v36H13zM14 19h36M14 30h36M16 10h32M16 22h32M16 33h32',note:'白色三层抽屉柜；你提供的商品截图尺寸：宽70 × 深50 × 高75cm。'},
 kyrre:{name:'KYRRE 樺木三腳凳',icon:'▱',w:KYRRE.w,d:KYRRE.d,h:KYRRE.h,color:'#b7a07a',cat:'你的家具',photo:'photos/kyrre-reference.jpg',source:KYRRE.source,path:'M14 11Q32 3 50 11Q48 21 32 26Q16 21 14 11zM17 19l-5 23M47 19l5 23M32 26v19',note:'單張凳，樺木；官方外尺寸：寬42 × 深48 × 高45cm。座面34 × 35cm，載重量110kg；貨號804.200.40。'},
 gursken:{name:'GURSKEN 浅米色衣柜',icon:'▯',w:.49,d:.55,h:1.86,color:'#c4bd9f',cat:'你的家具',photo:'photos/gursken-reference.jpg',path:'M20 3h24v42H20zM22 5h20v36H22zM38 24h1',note:'浅米黄色；商品截图尺寸：宽49 × 深55 × 高186cm。单门、黑色圆拉手。'},
 baggebo:{name:'BAGGEBO 白色单门柜',icon:'▯',w:.50,d:.30,h:.80,color:'#eeefeb',cat:'你的家具',photo:'photos/baggebo-reference.jpg',path:'M17 8h30v34M17 8v34M19 9h26v27H19zM27 10v25M29 23h1',note:'白色；商品截图尺寸：宽50 × 深30 × 高80cm。底部留空、两侧板落地。'},
 eketWhiteDoubleDoor:{name:'EKET 白色双门连层板柜',icon:'▥',w:.70,d:.35,h:.70,color:'#eeefeb',cat:'你的家具',photo:'photos/eket-white-double-door-reference.jpg',path:'M12 5h40v38H12zM32 7v34M15 8h34v32H15z',note:'白色，独立于胡桃木纹款；商品截图尺寸：宽70 × 深35 × 高70cm。'},
 kleppstad:{name:'KLEPPSTAD 白色双门衣柜',icon:'▥',w:.79,d:.55,h:1.76,color:'#eeefeb',cat:'你的家具',photo:'photos/kleppstad-reference.jpg',path:'M16 3h32v42H16zM32 5v36M28 24h1M35 24h1M18 41h28',note:'白色；商品截图尺寸：宽79 × 深55 × 高176cm。双门、白色圆拉手及底座。'},
 mulig:{name:'MULIG 白色衣帽架',icon:'▥',w:.74,d:.42,h:.90,color:'#eeefeb',cat:'你的家具',photo:'photos/mulig-reference.jpg',path:'M14 42V10q0-5 5-5h26q5 0 5 5v32M9 43h13m22 0h12M14 35h36',note:'商品截图尺寸：宽74 × 深42 × 高90cm。'},
 eketFour:{name:'EKET 四格开放柜',icon:'▦',w:.70,d:.35,h:.70,color:walnut,cat:'你的家具',photo:'photos/eket-four-reference.jpg',path:'M12 5h40v38H12zM32 5v38M12 24h40',note:'褐色胡桃木纹，商品截图尺寸：宽70 × 深35 × 高70cm。'},
 eketCube:{name:'EKET 单格开放柜',icon:'□',w:.35,d:.35,h:.35,color:walnut,cat:'你的家具',photo:'photos/eket-cube-reference.jpg',path:cubePath,note:'褐色胡桃木纹，商品截图尺寸：宽35 × 深35 × 高35cm。'},
 eketSingleDoor:{name:'EKET 单门连层板柜',icon:'▯',w:.35,d:.35,h:.70,color:walnut,cat:'你的家具',photo:'photos/eket-single-door-reference.jpg',path:'M20 3h24v42H20zM23 6h18v36H23z',note:'褐色胡桃木纹，商品截图尺寸：宽35 × 深35 × 高70cm。'},
 eketDoubleDoor:{name:'EKET 双门连层板柜',icon:'▥',w:.70,d:.35,h:.70,color:walnut,cat:'你的家具',photo:'photos/eket-double-door-reference.jpg',path:'M12 5h40v38H12zM32 7v34M15 8h34v32H15z',note:'褐色胡桃木纹，商品截图尺寸：宽70 × 深35 × 高70cm。'}
};
function box(g,w,h,d,x,y,z,m,name){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.name=name??'';mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);return mesh;}
function rod(g,a,b,r,m){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(start),mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),20),m);mesh.position.copy(start.add(end).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());mesh.castShadow=true;g.add(mesh);return mesh;}
// Rendering-only correction also covers instances saved with the former default.
// Custom user colors and persisted layout documents are never rewritten.
export function eketFinishColor(color){return color?.toLowerCase()==='#8b7156'?walnut:color;}
export function buildCatalogFurniture(g,type,{color=ADDITIONAL_CATALOG[type]?.color,grain=null}={}){
 const s=ADDITIONAL_CATALOG[type];if(!s)return false;
 if(type==='storageBag'){buildStorageBag(g,color);return true;}
 if(['woolRug','woolRug140'].includes(type)){buildWoolRug(g,color,ADDITIONAL_CATALOG[type]);return true;}
 if(type==='kyrre'){buildKyrre(g,{color,grain});return true;}
 if(type==='mulig'){
  const steel=new THREE.MeshStandardMaterial({color,metalness:.08,roughness:.53}),pad=new THREE.MeshStandardMaterial({color:'#d5d8d3',roughness:.9});
  const path=new THREE.CurvePath(),V=(x,y)=>new THREE.Vector3(x,y,0);
  path.add(new THREE.LineCurve3(V(-.361,.035),V(-.361,.856)));
  path.add(new THREE.CubicBezierCurve3(V(-.361,.856),V(-.361,.875),V(-.345,.891),V(-.326,.891)));
  path.add(new THREE.LineCurve3(V(-.326,.891),V(.326,.891)));
  path.add(new THREE.CubicBezierCurve3(V(.326,.891),V(.345,.891),V(.361,.875),V(.361,.856)));
  path.add(new THREE.LineCurve3(V(.361,.856),V(.361,.035)));
  const frame=new THREE.Mesh(new THREE.TubeGeometry(path,100,.009,10,false),steel);frame.castShadow=true;frame.name='mulig-rounded-frame';g.add(frame);
  rod(g,[-.361,.066,0],[.361,.066,0],.009,steel);
  for(const x of[-.361,.361]){rod(g,[x,.014,-.196],[x,.014,.196],.009,steel);for(const z of[-.196,.196])box(g,.018,.010,.028,x,.005,z,pad,'mulig-foot');}
  return true;
 }
 const {w,d,h}=s,t=.018,back=.008;
 if(['storklintaFour','storklintaThree'].includes(type)){
  const body=new THREE.MeshStandardMaterial({color,roughness:.72}),shadow=new THREE.MeshStandardMaterial({color:'#969b90',roughness:.9});
  const bottom=.045,top=h-.022,front=d/2,drawers=type==='storklintaFour'?4:3,gap=.004,drawerH=(top-bottom)/drawers;
  for(const x of[-w/2+t/2,w/2-t/2])box(g,t,h,d-.018,x,h/2,-.009,body,'storklinta-side');
  box(g,w,.022,d,0,h-.011,0,body,'storklinta-top');
  box(g,w-2*t,h-.022,.008,0,(h-.022)/2,-d/2+.004,body,'storklinta-back');
  box(g,w-2*t,.022,d-.028,0,bottom-.011,-.014,body,'storklinta-bottom');
  box(g,w-2*t,bottom,.018,0,bottom/2,front-.045,shadow,'storklinta-recessed-plinth');
  box(g,w-2*t,.031,.014,0,.0155,front-.023,body,'storklinta-plinth-face');
  for(let i=0;i<drawers;i++){
   const y=bottom+(i+.5)*drawerH;
   box(g,w-.008,drawerH-gap,.018,0,y,front-.014,body,'storklinta-drawer-front');
   // Full-width integrated lip; no invented knobs or extra furniture contents.
   box(g,w-.010,.012,.012,0,y+drawerH/2-.009,front-.006,body,'storklinta-drawer-lip');
   box(g,w-.012,.002,.002,0,y+drawerH/2-.017,front-.008,shadow,'storklinta-handle-shadow');
  }
  g.traverse(o=>{if(o.isMesh)o.userData.dynamicMaterial=true;});
  return true;
 }
 if(['gursken','baggebo','kleppstad'].includes(type)){
  const m=new THREE.MeshStandardMaterial({color,roughness:.78}),knob=new THREE.MeshStandardMaterial({color:type==='gursken'?'#252420':color,roughness:.58});
  const openBase=type==='baggebo',floor=openBase?.12:.065;
  // Side panels extend to the floor; the recessed toe panel leaves the plinth shadow.
  for(const x of[-w/2+t/2,w/2-t/2])box(g,t,h,d,x,h/2,0,m,'cabinet-side');
  box(g,w-2*t,t,d,0,h-t/2,0,m,'cabinet-top');
  box(g,w-2*t,t,d,0,floor+t/2,0,m,'cabinet-bottom');
  box(g,w-2*t,h-floor-t,back,0,(h+floor-t)/2,-d/2+back/2,m,'cabinet-back');
  if(!openBase)box(g,w-2*t,floor-t,.016,0,(floor-t)/2,d/2-.035,m,'cabinet-plinth');
  box(g,w-2*t,t,d-.035,0,(h+floor)/2,0,m,'cabinet-internal-shelf');
  const gap=.003,doorD=.016,doorH=h-floor-2*gap;
  if(openBase){
   const fixedW=.135;box(g,fixedW,doorH,doorD,-w/2+t+fixedW/2,(h+floor)/2,d/2-doorD/2,m,'baggebo-fixed-panel');
   box(g,w-2*t-fixedW-gap,doorH,doorD,(fixedW+gap)/2,(h+floor)/2,d/2-doorD/2,m,'cabinet-door');
  }else{
   const n=type==='kleppstad'?2:1,dw=(w-2*gap-(n-1)*gap)/n;
   for(let i=0;i<n;i++)box(g,dw,doorH,doorD,-w/2+gap+dw/2+i*(dw+gap),(h+floor)/2,d/2-doorD/2,m,'cabinet-door');
  }
  const handles=openBase?[-w/2+t+.135+.021]:type==='gursken'?[w/2-.055]:[-.028,.028];
  for(const x of handles){const mesh=new THREE.Mesh(new THREE.SphereGeometry(.009,16,12),knob);mesh.scale.z=.6;mesh.position.set(x,h*.51,d/2+.006);mesh.name='cabinet-round-knob';mesh.castShadow=true;g.add(mesh);}
  return true;
 }
 const m=new THREE.MeshStandardMaterial({color:eketFinishColor(color),map:type==='eketWhiteDoubleDoor'?null:grain,roughness:.78,metalness:0});
 box(g,w,h,back,0,h/2,-d/2+back/2,m,'eket-back');
 for(const y of[t/2,h-t/2])box(g,w,t,d,0,y,0,m,'eket-shell');
 for(const x of[-w/2+t/2,w/2-t/2])box(g,t,h-2*t,d,x,h/2,0,m,'eket-shell');
 if(type==='eketFour'){box(g,t,h-2*t,d-back,0,h/2,back/2,m,'eket-divider');box(g,w-2*t,t,d-back,0,h/2,back/2,m,'eket-shelf');}
 if(['eketSingleDoor','eketDoubleDoor','eketWhiteDoubleDoor'].includes(type)){
  box(g,w-2*t,t,d-back-t,0,h/2,0,m,'eket-hidden-shelf');
  const leaves=type==='eketSingleDoor'?1:2,gap=.003,leafW=(w-2*gap-(leaves-1)*gap)/leaves;
  for(let i=0;i<leaves;i++){const x=-w/2+gap+leafW/2+i*(leafW+gap);box(g,leafW,h-2*gap,.016,x,h/2,d/2-.008,m,'eket-flush-door');}
 }
 return true;
}
