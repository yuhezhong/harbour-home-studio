import {isFloorTextile} from './furniture-kinds.js';
import {createMirrorSurface} from './mirror-surface.js';
import {stabilizeSurfaceDepth} from './surface-depth.js';
import {enableThinPicking} from './thin-picking.js';
import {orientationOf,naturalDimensions,withOrientation,orientModel,canReorient} from './furniture-orientation.js?v=3';
import {createImmersiveTour,resolveTourStops} from './immersive-tour.js?v=4';
import * as THREE from 'three';
import {topSurface,baseElevation,descendants,applyAssemblyPose,validAssemblyPose,stackCandidate,volumesOverlap} from './stacking.js?v=6';
import {createCloseView} from './close-view.js?v=3';
import {canPlace,constrainMove,nearestPlacement,placementCorners} from './placement-limits.js?v=4';
import {restoreLayout,storeLayout} from './layout-storage.js';
import {clearSceneGroup as clear} from './scene-cleanup.js?v=2';
import {addWallOutlines,setWallAppearance} from './wall-outlines.js';
import {ADDITIONAL_CATALOG,buildCatalogFurniture} from './catalog-furniture.js?v=7';
import {removePlaced} from './placed-actions.js';
import {readLayoutDocument} from './layout-document.js?v=5';
import {KITCHEN_HOB,buildKitchenHob} from './kitchen-hob.js';
import {buildLampStand,buildNissedal,buildGreyCart} from './extra-furniture.js?v=3';
import {ENTRY_DOOR,ENTRY_SIDE_RETURN,BALCONY_WINDOW,WINDOW_STEP,buildEntranceDoor,buildBalconyWindow} from './opening-fixtures.js?v=5';
import {installViewerTouch} from './viewer-touch.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { LAYOUT_REVISION, STARTING_ITEMS, startingLayoutMetrics, footprintDimensions, UNIT, planX, OUTDOOR, ENTRY_CABINET } from './layout.js?v=16';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { leatherGrain, darkWoodGrain, eketWalnutGrain } from './materials.js?v=2';
import { buildLeatherLounge, buildNaturalPine, fitOuterDimensions } from './realistic-furniture.js';

import {REFERENCE_FINISH,panelWoodGrain} from './reference-finish.js';
import {buildBjorkasen} from './bjorkasen.js';
import {buildGreyMattress} from './mattress.js';
import {buildMackapar} from './mackapar.js';
import {BATH_WINDOW,SHOWER,buildBathWindow,buildWallShower} from './bathroom-fixtures.js';
import {buildCoveredCabinet,buildACEnclosure,AC_ENCLOSURE} from './balcony-fixtures.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const STORE='harbour-space-layout-v5-original-plan';
const TYPES={
 ...ADDITIONAL_CATALOG,
 lampStand:{name:'SOLVINDEN 米黄橙底灯架',icon:'♧',w:.32,d:.24,h:1.6,color:'#d8d4b8',cat:'你的家具',path:'M15 7h27v33M18 40h31M22 43h21M15 7l3 4 3-4 3 4 3-4'},
 mirror:{name:'NISSEDAL 黑框镜',icon:'▯',w:.40,d:.025,h:1.5,color:'#1c2020',cat:'你的家具',path:'M21 3h22v41H21zM24 6h16v35H24zM25 33l13-19'},
 foldingCart:{name:'灰色折叠推车',icon:'▣',w:.43,d:.395,h:.46,color:'#8b8e8d',cat:'你的家具',path:'M11 20h42v20H11zM19 20V5h25v15M16 40v4m32-4v4M18 24v12m8-12v12m8-12v12m8-12v12'},
 laptopStand:{name:'BJÖRKÅSEN 电脑桌',icon:'▱',w:.46,d:.35,h:.65,color:'#b5ae9e',cat:'你的家具',path:'M9 8h46v10H9zM14 18v22m35-22v22M14 40h35M9 43l5-3m35 0 5 3M49 24h9v5h-9'},
 mattress:{name:'灰色床垫',icon:'▰',w:1.5,d:2,h:.26,color:'#8c9093',cat:'你的家具',path:'M9 15 45 6 57 23 20 34zM9 15v10l11 14 37-12v-4M20 34v5'},
 mackapar:{name:'MACKAPÄR 衣架鞋架',icon:'▥',w:.78,d:.32,h:2,color:'#eeeeea',cat:'你的家具',path:'M12 3h40v40M12 3v40M12 5h40M12 25h40M12 36h40M12 41h40M19 5v5m13-5v5m13-5v5'},
 coveredCabinet:{name:'白色布罩柜',icon:'▥',w:.74,d:.51,h:1.49,color:'#eeeee7',cat:'你的家具',path:'M15 5h34l5 38H10zM17 12h30v24H17zM10 38h44'},
 hyllis:{name:'HYLLIS 三层架',icon:'▥',w:.60,d:.27,h:.74,color:'#b6bdbb',cat:'你的家具',path:'M12 4v39m40-39v39M12 7h40M12 23h40M12 39h40M16 4v35m32-35v35'},
 kallax:{name:'KALLAX 横放',icon:'▦',w:1.465,d:.39,h:.765,color:'#292723',cat:'你的家具',path:'M5 9h54v30H5zM5 24h54M19 9v30m13-30v30m13-30v30'},
 tree:{name:'红盆自然松树',icon:'♠',w:.45,d:.45,h:.95,color:'#304837',cat:'软装占位',path:'M32 4 20 18h7L15 30h9l-8 7h32l-8-7h9L37 18h7zM29 37v7h6v-7'},
 lounge:{name:'黑色真皮单人沙发',icon:'▰',w:1.15,d:1.01,h:.94,color:'#171b1c',cat:'你的家具',path:'M10 24v14h44V24M12 24V8h40v16M10 28h44M12 38v5m40-5v5M32 8v20'},
 sofa:{name:'双人沙发',icon:'▰',w:1.6,d:.78,h:.8,color:'#92a697',cat:'客厅',path:'M8 21v15h48V21M12 21V10h40v11M8 25h48M15 36v5m34-5v5M32 12v13'},
 bed:{name:'双人床',icon:'▤',w:1.2,d:1.9,h:.7,color:'#c6b6a2',cat:'睡房',path:'M10 37V9h44v28M10 14h44M13 18h17v7H13zm21 0h17v7H34zM10 28h44M10 37v4m44-4v4'},
 wardrobe:{name:'衣柜',icon:'▥',w:1.0,d:.55,h:2.1,color:'#b0a399',cat:'收纳',path:'M12 5h40v35H12zM32 5v35M28 19v7m8-7v7M15 40v3m34-3v3'},
 desk:{name:'书桌',icon:'▱',w:.9,d:.45,h:.74,color:'#b9a282',cat:'办公',path:'M7 18h50v5H7zM12 23v18m40-18v18M38 23v10h14M22 18V7h20v11M29 13h6'},
 table:{name:'餐桌',icon:'▭',w:.75,d:.65,h:.74,color:'#b3a18b',cat:'客厅',path:'M9 12h46v17H9zM13 29v12m38-12v12M17 6v6m30-6v6M17 29v8m30-8v8'},
 tv:{name:'电视矮柜',icon:'▣',w:1.2,d:.3,h:.45,color:'#9c8e7b',cat:'客厅',path:'M13 5h38v23H13zM27 28v4m10-4v4M7 32h50v9H7zM32 32v9'},
 chair:{name:'单椅',icon:'▢',w:.5,d:.5,h:.8,color:'#af997e',cat:'通用',path:'M16 7h32v20H16zM12 27h40v6H12zM17 33v10m30-10v10M21 12v11m11-11v11m11-11v11'},
 rug:{name:'蓝色地毯',icon:'▧',w:2.35,d:1.875,h:.012,color:'#163d72',cat:'软装',path:'M9 10h46v28H9zM13 14h38v20H13zM5 13h4m-4 7h4m-4 7h4m-4 7h4m46-21h4m-4 7h4m-4 7h4m-4 7h4'}
};
let data=[],selected=null,history=[],floorTone='reference',height=2.7,mode='3d',drag=null,auto=false,toastTimer,editing=false,viewerTouchInput=null;
const viewport=$('#viewport');
const scene=new THREE.Scene();
scene.background=new THREE.Color('#eef3ef');
const perspectiveCamera=new THREE.PerspectiveCamera(36,1,.025,100),planCamera=new THREE.OrthographicCamera(-5,5,5,-5,.025,100);let camera=perspectiveCamera;
let renderer;
try {renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});}catch(e){$('#unsupported').hidden=false;$('#loading').hidden=true;throw e;}
renderer.localClippingEnabled=true;renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;viewport.prepend(renderer.domElement);const pmrem=new THREE.PMREMGenerator(renderer),environment=new RoomEnvironment();scene.environment=pmrem.fromScene(environment,.04).texture;scene.environmentIntensity=.65;environment.dispose();pmrem.dispose();
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.maxPolarAngle=Math.PI/2-.02;controls.minDistance=.08;controls.maxDistance=40;controls.zoomToCursor=true;controls.screenSpacePanning=true;controls.zoomSpeed=.85;controls.target.set(2.1,0,3.3);camera.position.set(10,10,13);controls.update();
scene.add(new THREE.HemisphereLight(0xffffff,0x8fa995,1.45));
const sun=new THREE.DirectionalLight(0xfff4e3,2.6);sun.position.set(-3,9,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:9,bottom:-8,near:.5,far:30});sun.shadow.normalBias=.035;sun.shadow.bias=-.0001;scene.add(sun);scene.add(new THREE.AmbientLight(0xffffff,.4));
const arch=new THREE.Group(),furniture=new THREE.Group(),annotations=new THREE.Group(),measurements=new THREE.Group();scene.add(arch,furniture,annotations,measurements);arch.scale.x=1;arch.position.x=0;
const grid=new THREE.GridHelper(30,60,0xd6e1d8,0xe2e9e2);grid.position.set(2,-.24,3);scene.add(grid);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.09}));ground.rotation.x=-Math.PI/2;ground.position.y=-.245;ground.receiveShadow=true;scene.add(ground);
const mat=(c,opts={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...opts});
const panelGrain=panelWoodGrain();
const materials={wall:mat('#f5f3eb'),cut:mat('#b9bcb2'),wood:mat(REFERENCE_FINISH.panelColor,{map:panelGrain,roughness:.7}),stone:mat('#514d47'),metal:mat('#414b4b',{metalness:.45,roughness:.35}),white:mat('#f8f7ef'),glass:mat('#a7d3d3',{transparent:true,opacity:.18,roughness:.08,depthWrite:false}),bath:mat('#8b8073')};
function box(parent,w,h,d,x,y,z,m){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof m==='string'?mat(m):m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function rounded(parent,w,h,d,r,x,y,z,m){const geo=new THREE.BoxGeometry(w,h,d,18,8,18),pos=geo.attributes.position,v=new THREE.Vector3(),inner=new THREE.Vector3(w/2-r,h/2-r,d/2-r),q=new THREE.Vector3();for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);q.copy(v).clamp(inner.clone().negate(),inner);v.sub(q).normalize().multiplyScalar(r).add(q);pos.setXYZ(i,v.x,v.y,v.z);}geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function bar(parent,a,b,r,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),dir=B.clone().sub(A);const mesh=cylinder(parent,r,r,dir.length(),0,0,0,m);mesh.position.copy(A.add(B).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return mesh;}
function cylinder(parent,r1,r2,h,x,y,z,m){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,28),typeof m==='string'?mat(m):m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function line(parent,points,color='#8caa98',dashed=false){const geo=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(parent===annotations?planX(p[0]):p[0],p[1],p[2])));const m=dashed?new THREE.LineDashedMaterial({color,dashSize:.07,gapSize:.04}):new THREE.LineBasicMaterial({color});const l=new THREE.Line(geo,m);l.computeLineDistances();parent.add(l);return l;}
function label(text,x,y,z,size=.30,color='#42634d',width=2.4,parent=annotations){const canvas=document.createElement('canvas');let ctx=canvas.getContext('2d');const font='500 38px -apple-system, "PingFang SC", sans-serif';ctx.font=font;canvas.width=Math.ceil(ctx.measureText(text).width)+32;canvas.height=76;ctx=canvas.getContext('2d');ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,canvas.width/2,38);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const obj=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));obj.scale.set(width*.52,width*.52*76/canvas.width,1);obj.position.set(parent===annotations?planX(x):x,y,z);obj.renderOrder=5;obj.userData.disposeMap=true;parent.add(obj);return obj;}
function woodTexture(tone){const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');const pal={reference:REFERENCE_FINISH.floorPalette,grey:['#a9aaa0','#bbbcb3','#afafa7','#c0bfb5'],oak:['#c8b18b','#d4bc96','#cbb48d','#dbc6a1'],walnut:['#7d6552','#8b725b','#9b8063','#816956']}[tone];let seed=44;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};for(let col=0;col<8;col++){for(let row=-1;row<5;row++){const y=row*256+(col%2)*128;g.fillStyle=pal[Math.floor(rnd()*4)];g.fillRect(col*64,y,64,256);for(let j=0;j<100;j++){g.strokeStyle=`rgba(50,42,32,${rnd()*.08})`;const x=col*64+rnd()*64;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+6,y+80,x-4,y+160,x+2,y+256);g.stroke();}g.strokeStyle='rgba(60,55,45,.1)';g.strokeRect(col*64,y,64,256);}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2.2,2.7);t.anisotropy=4;return t;}
let floorMaterial=mat('#ffffff',{map:woodTexture('reference')});
let wallRects=[],fixedRects=[],wallGroups=[],fixedUnits=[],navigationMode="orbit";
const closeView=createCloseView();let beforeTourWalls=false;
const immersiveTour=createImmersiveTour({canvas:renderer.domElement,viewport,controls,getCamera:()=>camera,getOccluders:()=>[arch,furniture],hotspots:$('#tour-hotspots'),selector:$('#tour-stop'),caption:$('#tour-location'),spinButton:$('#tour-spin'),onExit:()=>setView('3d')});
function fixedUnit(name,start){const group=new THREE.Group();group.name=name;for(const part of arch.children.slice(start))group.add(part);arch.add(group);fixedUnits.push(group);return group;}
function wall(x1,z1,x2,z2,th=.075,bath=false,opening=null){
 const w=Math.abs(x2-x1)||th,d=Math.abs(z2-z1)||th,h=$('#walls').checked?height:.68,g=new THREE.Group();
 const finish=bath?materials.bath:materials.wall;
 if(opening&&h>opening.sill){
  const low=opening.z-opening.width/2,high=opening.z+opening.width/2;
  box(g,w,h,low-z1,(x1+x2)/2,h/2,(z1+low)/2,finish.clone());
  box(g,w,h,z2-high,(x1+x2)/2,h/2,(z2+high)/2,finish.clone());
  box(g,w,opening.sill,opening.width,(x1+x2)/2,opening.sill/2,opening.z,finish.clone());
  if(h>opening.top)box(g,w,h-opening.top,opening.width,(x1+x2)/2,(h+opening.top)/2,opening.z,finish.clone());
 }else box(g,w,h,d,(x1+x2)/2,h/2,(z1+z2)/2,finish.clone());
 addWallOutlines(g);
 box(g,w+.005,.018,d+.005,(x1+x2)/2,h+.009,(z1+z2)/2,materials.cut.clone());
 if(!bath)box(g,w+.007,.07,d+.007,(x1+x2)/2,.035,(z1+z2)/2,materials.white.clone());
 g.children.forEach(mesh=>{mesh.userData.wallGroup=g;mesh.userData.dynamicMaterial=true;mesh.material.transparent=true;});
 g.userData.opacity=1;arch.add(g);wallGroups.push(g);wallRects.push({x:(x1+x2)/2,z:(z1+z2)/2,w,d,angle:0,name:'墙体'});
}
function floorRect(x1,z1,x2,z2,m){const floor=box(arch,x2-x1,.14,z2-z1,(x1+x2)/2,-.07,(z1+z2)/2,m);floor.userData.keepInCloseView=true;}
function windowFrame(x1,x2,z,sill=0){const h=$('#walls').checked?2.25:1.05;box(arch,x2-x1,h-sill,.026,(x1+x2)/2,(h+sill)/2,z,materials.glass);for(const x of[x1,(x1+x2)/2,x2])box(arch,.045,h-sill,.06,x,(h+sill)/2,z,materials.metal);for(const y of[sill,h])box(arch,x2-x1,.05,.06,(x1+x2)/2,y,z,materials.metal);}
function doorArc(x,z,r,start,end){const pts=[];for(let i=0;i<=40;i++){const a=start+(end-start)*i/40;pts.push([x+Math.cos(a)*r,.025,z+Math.sin(a)*r]);}line(arch,pts,'#8b9e8c',true);line(arch,[[x,.026,z],pts.at(-1)],'#a1a293');}
function buildEntryCabinet(){
 const spec=ENTRY_CABINET,g=new THREE.Group();g.name='fixed-entry-tall-cabinet';g.position.set(spec.x,0,spec.z);
 const w=spec.width,d=spec.depth,h=spec.height,face=-d/2-.008;
 const cream=materials.wood.clone(),edge=mat(REFERENCE_FINISH.panelEdge,{map:panelGrain,roughness:.7}),shadow=mat('#272b28',{roughness:.8});
 // The cabinet enclosure returns all the way to the entrance wall. No empty floor pocket behind it.
 const rearGap=Math.max(0,spec.z-w/2);
 if(rearGap>0){const back=box(g,d+.02,h,rearGap,-.01,h/2,-w/2-rearGap/2,cream);back.name='entry-cabinet-rear-return';}
 const side=ENTRY_SIDE_RETURN;
 if(side.w>0){const panel=box(g,side.w,h,side.d,side.x-spec.x,h/2,side.z-spec.z,cream);panel.name='entry-door-side-return';if($('#walls').checked&&height>h)box(g,side.w,height-h,side.d,side.x-spec.x,(height+h)/2,side.z-spec.z,materials.wall);}
 if($('#walls').checked&&height>h)box(g,d+.02,height-h,w+rearGap+.043,-.01,(height+h)/2,(-rearGap+.043)/2,materials.wall);
 // Retain full-height in cutaway mode: it is a real fixture, not a cut wall.
 box(g,d,h,w,0,h/2,0,edge);
 box(g,.021,.060,w-.018,face,.036,0,shadow);
 const lowerTop=spec.splitHeight-.016,lowerBottom=.075;
 box(g,.022,lowerTop-lowerBottom,w-.018,face,(lowerTop+lowerBottom)/2,0,cream);
 const upperBottom=spec.splitHeight+.018,upperTop=h-.018;
 box(g,.022,upperTop-upperBottom,w-.018,face,(upperTop+upperBottom)/2,0,cream);
 // A recessed black finger pull within the horizontal joint, not an added bar handle.
 box(g,.017,.030,w-.028,face+.006,spec.splitHeight,0,shadow);
 rounded(g,.019,.030,w*.73,.007,face-.004,spec.splitHeight-.004,-.025,shadow);
 for(const z of[-w/2+.006,w/2-.006])box(g,.028,h,.012,face+.008,h/2,z,cream);
 // Full-height end/filler panel adjoining the kitchen worktop.
 box(g,d+.025,h,.043,-.006,h/2,w/2+.0215,cream);
 box(g,d+.015,.018,w+.055,-.003,h+.009,.014,cream);
 arch.add(g);return g;
}
function buildArchitecture(){clear(arch);clear(annotations);wallRects=[];fixedRects=[];wallGroups=[];fixedUnits=[];
 floorRect(-.25,-.15,2.65,1.2,floorMaterial);floorRect(-.25,1.2,2.425,5.375,floorMaterial);floorRect(2.425,2.55,4.825,5.375,floorMaterial);floorRect(4.575,1.2,4.825,2.55,floorMaterial);
 floorRect(2.425,1.2,4.575,2.55,materials.bath);
 floorRect(0,OUTDOOR.startZ,OUTDOOR.balconyWidth,OUTDOOR.endZ,mat('#98978b'));
 floorRect(OUTDOOR.balconyWidth,OUTDOOR.startZ,OUTDOOR.combinedWidth,OUTDOOR.endZ,mat('#92958d'));
 // Colour difference and dashed line identify areas only; there is no partition wall.

 for(let x=.12;x<2.14;x+=.19)line(arch,[[x,.005,5.4],[x,.005,6.965]],'#7e8278');
 floorRect(2.138,5.675,2.748,6.9655,materials.metal);
 for(let z=5.72;z<6.95;z+=.1)line(arch,[[2.16,.01,z],[2.72,.01,z]],'#8b9b94');
 const acHousing=new THREE.Group();acHousing.name='fixed-ac-enclosure';buildACEnclosure(acHousing);acHousing.position.set(AC_ENCLOSURE.x,0,AC_ENCLOSURE.z);arch.add(acHousing);fixedUnits.push(acHousing);
 fixedRects.push({...AC_ENCLOSURE,angle:0,name:'冷气外机格栅箱'},{...ENTRY_SIDE_RETURN});
 wall(-.125,-.1,-.125,5.375,.25);wall(-.25,-.075,ENTRY_DOOR.left,-.075,.15);wall(ENTRY_DOOR.left+ENTRY_DOOR.openingWidth,-.075,2.65,-.075,.15);wall(2.5,0,2.5,1.2,.3);wall(2.425,1.15,4.825,1.15,.1,true);wall(4.7,1.2,4.7,2.55,.25,true,BATH_WINDOW);wall(4.7,2.55,4.7,5.375,.25);wall(2.3875,1.2,2.3875,2.625,.075,true);wall(2.425,2.5875,2.48,2.5875,.075,true);wall(3.23,2.5875,4.575,2.5875,.075,true);wall(2.3875,3.4,2.3875,5.375,.075);
 // Main entrance and bedroom door swing; bathroom uses a sliding door.
 doorArc(ENTRY_DOOR.left+(ENTRY_DOOR.openingWidth+ENTRY_DOOR.leafWidth)/2,0,ENTRY_DOOR.leafWidth,Math.PI,Math.PI/2);doorArc(2.425,2.625,.775,Math.PI/2,0);
 buildEntranceDoor(arch,{wood:materials.wood,metal:materials.metal,wall:materials.wall,height,fullWalls:$('#walls').checked});
 const cutH=$('#walls').checked?2.12:.6;
 box(arch,.775,cutH,.035,2.8125,cutH/2,2.55,mat(REFERENCE_FINISH.panelColor,{map:panelGrain,roughness:.7,transparent:true,opacity:.2}));
 buildBalconyWindow(arch,{wall:materials.wall,stone:materials.stone,metal:materials.metal,glass:materials.glass,fullWalls:$('#walls').checked});fixedRects.push({...WINDOW_STEP});windowFrame(2.55,4.575,5.375,.2);box(arch,2.025,.2,.12,3.5625,.1,5.375,materials.wall);
 for(const x of[0,2.138]){box(arch,.045,1.05,1.59,x,.525,6.17,materials.glass);box(arch,.065,.06,1.59,x,1.05,6.17,materials.metal);}
 box(arch,2.138,1.05,.03,1.069,.525,6.965,materials.glass);box(arch,2.24,.075,.08,1.069,1.05,6.965,materials.metal);
 for(const x of[0,1.069,2.138])box(arch,.055,1.05,.055,x,.525,6.965,materials.metal);
 // Open kitchen. Fixed fittings follow the dimensioned plan.
 const counterStart=arch.children.length;
 box(arch,.6,.86,1.75,2.05,.43,1.675,mat(REFERENCE_FINISH.panelEdge,{map:panelGrain,roughness:.72}));box(arch,.62,.045,1.78,2.04,.8825,1.675,materials.stone);
 for(const z of[1.09,1.65,2.24]){box(arch,.013,.72,.53,1.742,.44,z,materials.wood);box(arch,.025,.018,.19,1.725,.75,z,materials.metal);}
 box(arch,.48,.015,.4,2.05,.912,1.16,materials.metal);box(arch,.38,.018,.31,2.05,.921,1.16,mat('#8c9995'));cylinder(arch,.017,.017,.22,2.27,1.02,1.16,materials.metal);box(arch,.13,.025,.025,2.22,1.13,1.16,materials.metal);
 buildKitchenHob(arch);
 box(arch,.025,.46,.43,1.73,.45,2.23,materials.metal);box(arch,.03,.025,.3,1.708,.69,2.23,mat('#b8c1bc'));
 fixedUnit('厨房灶台及地柜',counterStart);
 const tallCabinet=buildEntryCabinet();fixedUnits.push(tallCabinet);
 const upperStart=arch.children.length;
 if($('#walls').checked){box(arch,.33,.7,1.72,2.185,1.94,1.67,materials.wood);box(arch,.37,.06,.5,2.14,1.58,2.2,materials.metal);box(arch,.13,.02,1.72,2.0,1.58,1.67,mat('#ffeac2',{emissive:'#ffda92',emissiveIntensity:.4}));}
 if(arch.children.length>upperStart)fixedUnit('厨房吊柜及抽油烟机',upperStart);
 fixedRects.push({x:2.05,z:1.675,w:.6,d:1.75,angle:0,name:'固定厨房地柜'},{x:ENTRY_CABINET.x-.01,z:(ENTRY_CABINET.z+ENTRY_CABINET.width/2+.043)/2,w:ENTRY_CABINET.depth+.02,d:ENTRY_CABINET.z+ENTRY_CABINET.width/2+.043,angle:0,name:ENTRY_CABINET.name});

 // Bathroom: vanity, WC, glass-enclosed shower. Detail reference from the second listing.
 const vanityStart=arch.children.length;
 box(arch,.55,.75,.48,2.74,.375,1.48,materials.wood);box(arch,.59,.13,.51,2.74,.81,1.48,materials.stone);box(arch,.42,.012,.31,2.74,.883,1.48,materials.metal);cylinder(arch,.014,.014,.2,2.75,.97,1.28,materials.metal);
 fixedUnit('浴室洗手台',vanityStart);const wcStart=arch.children.length;
 rounded(arch,.39,.5,.18,.035,3.37,.46,1.3,materials.white);rounded(arch,.26,.23,.34,.055,3.37,.115,1.61,materials.white);const bowl=new THREE.Mesh(new THREE.SphereGeometry(.23,32,20),materials.white);bowl.scale.set(1,.7,1.28);bowl.position.set(3.37,.26,1.65);bowl.castShadow=true;arch.add(bowl);const seat=new THREE.Mesh(new THREE.TorusGeometry(.19,.026,12,48),materials.white);seat.geometry.rotateX(Math.PI/2);seat.scale.set(1,.65,1.3);seat.position.set(3.37,.399,1.65);arch.add(seat);const hole=cylinder(arch,.16,.16,.004,3.37,.395,1.65,mat('#b7c5c1'));hole.scale.z=1.3;
 fixedUnit('坐厕',wcStart);const showerStart=arch.children.length;
 box(arch,.75,.07,1.3,4.18,.035,1.875,mat('#b5a797'));const sh=$('#walls').checked?2.15:1.05;box(arch,.018,sh,1.3,3.79,sh/2,1.875,materials.glass);box(arch,.025,sh,.025,3.79,sh/2,2.5,materials.metal);box(arch,.75,.018,.018,4.18,sh,2.5,materials.metal);
 buildWallShower(arch);if($('#walls').checked)buildBathWindow(arch);fixedUnit('淋浴间设施',showerStart);
 if($('#walls').checked){const bathMirror=createMirrorSurface(1.3,.78);bathMirror.position.set(3.15,1.48,1.235);arch.add(bathMirror);box(arch,1.32,.018,.035,3.15,1.08,1.2,mat('#ffdbab',{emissive:'#ffdaaa',emissiveIntensity:.6}));}
 fixedRects.push({x:2.74,z:1.48,w:.59,d:.51,angle:0,name:'洗手盆'},{x:3.37,z:1.55,w:.49,d:.7,angle:0,name:'坐厕'},{x:4.18,z:1.875,w:.8,d:1.35,angle:0,name:'淋浴间'});
 wallRects=wallRects.map(o=>({...o,x:planX(o.x)}));fixedRects=fixedRects.map(o=>({...o,x:planX(o.x)}));annotations.visible=false;
 if(mode==='tour'){
  const ceiling=mat('#eeefeb',{roughness:.92});
  if(height>2.25)box(arch,4.575,height-2.25,.15,2.2875,(height+2.25)/2,5.375,materials.wall);
  box(arch,2.90,.10,1.35,1.20,height+.05,.525,ceiling);
  box(arch,5.075,.10,4.175,2.2875,height+.05,3.2875,ceiling);
 }
 stabilizeSurfaceDepth(arch);
 closeView.prepare(arch,fixedUnits,wallGroups,new Set([...Object.values(materials),floorMaterial]));
}
function dimension(x1,z1,x2,z2,z,labelText){line(annotations,[[x1,.04,z],[x2,.04,z]],'#96aa98');for(const x of[x1,x2])line(annotations,[[x,.04,z-.12],[x,.04,z+.12]],'#96aa98');label(labelText,(x1+x2)/2,.12,z+.18,.2,'#6a836c',1.3);}

function rugWeave(){const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#a0a0a0';ctx.fillRect(0,0,128,128);for(let y=0;y<128;y+=4)for(let x=0;x<128;x+=4){ctx.fillStyle=(x+y)%8?'#747474':'#cccccc';ctx.fillRect(x,y,2,3);ctx.fillStyle='#949494';ctx.fillRect(x+2,y+1,2,3);}const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(14,12);texture.anisotropy=4;return texture;}
const weaveTexture=rugWeave(),grainTexture=leatherGrain(),oakTexture=darkWoodGrain(),eketTexture=eketWalnutGrain(),furnitureFootprints=new Map();
function buildItem(item){const t=TYPES[item.type],g=new THREE.Group(),natural=naturalDimensions(item),c=mat(item.color),wood=mat('#a38c6e'),fabric=mat(item.color,{roughness:.97}),dark=materials.metal,white=mat('#eeece1');const w=t.w,d=t.d,h=t.h;
 if(ADDITIONAL_CATALOG[item.type])buildCatalogFurniture(g,item.type,{color:item.color,grain:eketTexture});
 if(item.type==='lounge'){
  const leather=new THREE.MeshPhysicalMaterial({color:item.color,roughness:.62,metalness:0,clearcoat:.035,clearcoatRoughness:.65,bumpMap:grainTexture,bumpScale:.0018});
  buildLeatherLounge(g,{leather,chrome:mat('#cbd1cf',{metalness:.92,roughness:.19}),wood:mat('#65442b',{map:oakTexture,roughness:.6}),seam:mat('#262a29',{roughness:.8})});
 }

 if(item.type==='kallax'){
  c.map=oakTexture;c.roughness=.65;
  // 146.5cm horizontal x 39cm deep x 76.5cm high: four columns, two rows.
  const outer=.037,divider=.017,innerW=w-outer*2,innerH=h-outer*2,cell=(innerW-3*divider)/4;
  box(g,w,outer,d,0,outer/2,0,c);box(g,w,outer,d,0,h-outer/2,0,c);
  for(const x of[-w/2+outer/2,w/2-outer/2])box(g,outer,h-outer*2,d,x,h/2,0,c);
  box(g,innerW,divider,d,0,h/2,0,c);
  for(let i=1;i<4;i++)box(g,divider,innerH,d,-w/2+outer+i*cell+(i-.5)*divider,h/2,0,c);
  // Cabinet only: do not invent a television or contents the user has not provided.
 }
 if(item.type==='tree'){buildNaturalPine(g);}
 if(item.type==='lampStand'){buildLampStand(g,item.color);}
 if(item.type==='mirror'){buildNissedal(g);}
 if(item.type==='foldingCart'){buildGreyCart(g,item.color);}
 if(item.type==='laptopStand'){buildBjorkasen(g,item.color);}
 if(item.type==='mattress'){buildGreyMattress(g,item.color);}
 if(item.type==='mackapar'){buildMackapar(g,item.color);}
 if(item.type==='coveredCabinet'){buildCoveredCabinet(g,item.color);}
 if(item.type==='hyllis'){
  const zinc=mat(item.color,{metalness:.78,roughness:.38}),feet=mat('#343d38'),hole=mat('#68726e');
  for(const y of[.11,.405,.705]){
   box(g,w,.009,d,0,y,0,zinc);
   for(const z of[-d/2+.004,d/2-.004])box(g,w,.026,.008,0,y-.009,z,zinc);
   for(const x of[-w/2+.004,w/2-.004])box(g,.008,.026,d,x,y-.009,0,zinc);
  }
  for(const x of[-w/2+.012,w/2-.012])for(const z of[-d/2+.012,d/2-.012]){
   box(g,.022,h-.016,.004,x,h/2+.008,z,zinc);box(g,.004,h-.016,.022,x,h/2+.008,z,zinc);
   box(g,.025,.016,.025,x,.008,z,feet);
   for(const y of[.12,.415,.715])box(g,.004,.004,.001,x,y,z+.003,hole);
  }
 }


 if(item.type==='sofa'){box(g,w,.28,d,0,.25,0,fabric);box(g,w-.18,.37,.13,0,.61,-d/2+.065,fabric);for(const x of[-w/2+.065,w/2-.065])box(g,.13,.34,d,x,.49,0,fabric);for(const x of[-w/4,w/4])box(g,w/2-.1,.13,d-.2,x,.455,.04,mat(item.color));for(const x of[-w/2+.14,w/2-.14])for(const z of[-d/2+.13,d/2-.13])cylinder(g,.025,.018,.13,x,.065,z,wood);}
 if(item.type==='bed'){box(g,w,.25,d,0,.18,0,wood);box(g,w+.02,h,.07,0,h/2,-d/2+.035,c);box(g,w-.04,.18,d-.08,0,.39,.015,white);box(g,w-.03,.05,d*.64,0,.505,d*.13,mat(item.color));for(const x of[-w*.24,w*.24])box(g,w*.43,.1,.37,x,.53,-d*.3,white);box(g,w,.018,.2,0,.54,d*.32,mat('#8a9c8d'));}
 if(item.type==='wardrobe'){c.map=panelGrain;c.roughness=.7;box(g,w,h,d,0,h/2,0,c);box(g,.012,h-.06,.015,0,h/2,d/2+.008,mat('#7f7a6f'));for(const x of[-.035,.035])box(g,.012,.18,.025,x,h*.48,d/2+.02,dark);box(g,w+.025,.035,d+.02,0,h+.017,0,c);}
 if(['desk','table'].includes(item.type)){box(g,w,.045,d,0,h-.022,0,c);for(const x of[-w/2+.05,w/2-.05])for(const z of[-d/2+.05,d/2-.05])box(g,.04,h-.045,.04,x,(h-.045)/2,z,wood);if(item.type==='desk'){box(g,.3,.07,.2,0,h+.035,-.04,dark);box(g,.32,.2,.02,0,h+.16,-.12,dark);}}
 if(item.type==='tv'){box(g,w,.34,d,0,.23,0,c);box(g,.01,.26,.015,0,.23,d/2+.005,wood);for(const x of[-w*.4,w*.4])box(g,.04,.08,.04,x,.04,0,dark);}
 if(item.type==='chair'){box(g,w,.06,d,0,.43,0,c);box(g,w,h-.45,.05,0,(h+.45)/2,-d/2+.025,c);for(const x of[-w/2+.04,w/2-.04])for(const z of[-d/2+.04,d/2-.04])box(g,.035,.4,.035,x,.2,z,wood);}
 if(item.type==='rug'){const textile=mat(item.color,{roughness:1,map:weaveTexture,bumpMap:weaveTexture,bumpScale:.0025});box(g,w,h,d,0,h/2+.002,0,textile);for(const x of[-w/2+.012,w/2-.012])box(g,.012,.001,d-.016,x,h+.003,0,mat(item.color));}
 if(ADDITIONAL_CATALOG[item.type]||['lounge','tree','hyllis','coveredCabinet','mackapar','mattress','lampStand','mirror'].includes(item.type)){g.userData.renderedSize=fitOuterDimensions(g,natural.w,natural.d,natural.h);}else{g.scale.set(natural.w/w,natural.h/h,natural.d/d);}
 g.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(g),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 furnitureFootprints.set(item.type,{w:size.x/natural.w,d:size.z/natural.d,ox:center.x/natural.w,oz:center.z/natural.d});
 const root=orientModel(g,item);root.userData.groundOffsetY=root.position.y;root.position.set(item.x,root.position.y+baseElevation(item,data),item.z);root.rotation.y=-item.angle*Math.PI/180;root.userData.id=item.id;if(item.type==='lampStand')enableThinPicking(root);furniture.add(root);return root;}

let highlight=null;
function rebuildFurniture(){clear(furniture);for(const item of data)buildItem(item);updateHighlight();$('#count').textContent=data.length+' 件家具';updateFit();}
function updateHighlight(){if(highlight){scene.remove(highlight);highlight.geometry.dispose();highlight.material.dispose();highlight=null;}const obj=furniture.children.find(o=>o.userData.id===selected);if(obj){highlight=new THREE.BoxHelper(obj,0x3e8460);highlight.material.depthTest=false;highlight.material.transparent=true;highlight.material.opacity=.9;highlight.renderOrder=8;scene.add(highlight);highlight.visible=editing&&mode!=='inside';}updateMeasurements();}
function updateMeasurements(){clear(measurements);const item=data.find(i=>i.id===selected);if(!item||mode!=='top'||!editing)return;const pts=corners(item),xs=pts.map(p=>p.x),zs=pts.map(p=>p.z),left=Math.min(...xs),right=Math.max(...xs),back=Math.min(...zs),front=Math.max(...zs);line(measurements,[[left,.03,back],[right,.03,back],[right,.03,front],[left,.03,front],[left,.03,back]],'#437f9a',true);line(measurements,[[left,.03,back-.18],[right,.03,back-.18]],'#437f9a');label(Math.round((right-left)*100)+' cm',item.x,.06,back-.32,.2,'#355f77',1.3,measurements);line(measurements,[[right+.16,.03,back],[right+.16,.03,front]],'#437f9a');label(Math.round((front-back)*100)+' cm',right+.43,.06,item.z,.2,'#355f77',1.3,measurements);}
function setEditing(value){viewerTouchInput?.cancel();editing=value;endDrag();$('#edit-mode').textContent=value?'锁定布局':'编辑布局';$('#edit-mode').setAttribute('aria-pressed',String(value));document.body.classList.toggle('editing',value);for(const el of $$('#catalog button,#properties input,#properties button,#starter,#empty,#floor,#height,#import'))el.disabled=!value;$('#lock-hint').textContent=value?'编辑中：选中家具后拖动可移动，完成后请锁定。':'布局已锁定：拖动只观察，不会移动家具。';const current=data.find(i=>i.id===selected);$('#f-orientation').disabled=!value||!current||!canReorient(current);updateSelectionActions();if(!value)$('#undo').disabled=true;else $('#undo').disabled=!history.length;updateHighlight();refreshHelp();}
function refreshHelp(){ $('#help').textContent=editing?'编辑中：拖动家具移动 · 空白处调整视角':mode==='inside'?'单指转向 · 双指平移和缩放':mode==='top'?'拖动平移 · 滚轮或双指缩放':'拖动旋转 · 右键或切换「平移」 · 滚轮缩放 · 双击聚焦'; }
$('#edit-mode').onclick=()=>{if(mode==='tour')setView('3d');setEditing(!editing);toast(editing?'已进入编辑模式':'布局已锁定，家具不会被误拖动');};
function select(id){selected=id;const item=data.find(i=>i.id===id);$('#no-selection').hidden=!!item;$('#properties').hidden=!item;$('#selection-count').textContent=item?'1 件家具':'未选中';if(item){$('#item-title').textContent=item.name;$('#item-reference').hidden=!['lounge','coveredCabinet','mackapar','laptopStand'].includes(item.type);$('#item-reference').src=item.type==='laptopStand'?'photos/bjorkasen-reference.jpg':item.type==='mackapar'?'photos/mackapar-reference.jpg':item.type==='coveredCabinet'?'photos/balcony-cabinet-reference.jpg':'photos/sofa-reference.jpg';$('#item-reference').alt=item.type==='laptopStand'?'用户提供的BJÖRKÅSEN电脑桌参考':item.type==='mackapar'?'用户提供的1号 MACKAPÄR 衣架鞋储物单元':item.type==='coveredCabinet'?'用户提供的白色布罩柜参考照片':'用户提供的真实沙发参考照片';$('#item-note').textContent=item.type==='kallax'?'柜体按商品尺寸横放，四列两层共八格；不添加电视或未提供的柜内物件。':item.type==='tree'?'按实物照片及163cm女生腰高估算：高约95cm、树冠约45cm。仅为估算，可输入实测尺寸。当前放在HYLLIS朝客厅的一面前方。':item.type==='lounge'?'实际外形已校准：宽115 × 深101 × 高94cm；115沿墙，101伸入客厅。进深约占235cm客厅宽度的43%。':item.type==='lampStand'?'SOLVINDEN 橙色／米黄色，货号706.193.95。官方高160cm；32 × 24cm占地仍为照片估算。按官方组装图修正同向波浪挂杆及弯管、橙色横配重；不含灯具。':item.type==='mirror'?'NISSEDAL 黑框镜：宽40 × 高150cm；厚度约2.5cm为占位估算。暂放厨房对面。':item.type==='foldingCart'?'灰色折叠推车：展开箱体43 × 39.5 × 46cm；拉杆伸出后约90cm为照片估算。':item.type==='laptopStand'?'商品标示宽46 × 深35cm；高度可调60–70cm，当前65cm。侧杯架外伸按照片估算，另计入摆放占位。':item.type==='mattress'?'按你提供的尺寸：宽150 × 长200cm，高约26cm。2m长边沿窗，1.5m短边贴紧与浴室竖窗同侧的外墙；仅床垫，不含床架。':item.type==='mackapar'?'1号 MACKAPÄR：宽78 × 深32 × 高200cm。厨房对面靠墙，开口朝卧室门；保留原沙发与HYLLIS位置。':item.type==='coveredCabinet'?'按图片尺寸：宽74 × 深51 × 高149cm，上部收窄至约51cm。沿露台进深摆在右侧空调外机旁，开口朝露台中间。':item.type==='hyllis'?'按商品尺寸：宽60 × 深27 × 高74cm。三层镀锌钢架，位于沙发右侧靠露台玻璃与外墙的角位。':item.type==='rug'?'按当前图则估算，覆盖客厅全宽；从睡房门靠阳台侧的门边铺到阳台门前，未延伸至室外露台。长度182.5cm为避开窗下台阶后的推算覆盖范围，并非已确认的商品或现场尺寸。':'';if(item.type==='mirror'){$('#item-reference').hidden=false;$('#item-reference').src='photos/nissedal-product-reference.jpg';$('#item-reference').alt='NISSEDAL 黑框镜 · 商品截图40 × 150cm';}if(item.type==='lampStand'){$('#item-reference').hidden=false;$('#item-reference').src='photos/solvinden-reference.jpg';$('#item-reference').alt='IKEA SOLVINDEN 706.193.95 官方外形';}if(ADDITIONAL_CATALOG[item.type]){const spec=ADDITIONAL_CATALOG[item.type];$('#item-reference').hidden=!spec.photo;if(spec.photo)$('#item-reference').src=spec.photo;else $('#item-reference').removeAttribute('src');$('#item-reference').alt=spec.name+' · 用户商品截图';$('#item-note').textContent=spec.note;}$('#item-icon').textContent=TYPES[item.type].icon;for(const key of['name','w','d','h','x','z','color'])$('#f-'+key).value=['w','d','h','x','z'].includes(key)?Math.round(item[key]*1000)/10:item[key];$('#f-orientation').value=orientationOf(item);$('#f-orientation').disabled=!editing||!canReorient(item);$('#f-angle').value=item.angle;$('#angle-label').textContent=item.angle+'°';}updateSelectionActions();updateHighlight();updateFit();}
function updateSelectionActions(){const item=data.find(i=>i.id===selected),bar=$('#selection-actions');bar.hidden=!editing;bar.classList.toggle('no-selection',!item);for(const control of bar.querySelectorAll('input,button'))control.disabled=!(editing&&item);$('#selected-name').textContent=item?item.name:'点选房屋内家具，即可旋转、复制或移出';$('#selected-name').title=item?item.name:'';$('#bag-wardrobe-top').hidden=!(editing&&item?.type==='storageBag');if(item)$('#selection-angle').value=Math.round(item.angle*10)/10;}
function snapshot(){history.push(JSON.stringify({data,floorTone,height}));if(history.length>40)history.shift();$('#undo').disabled=false;}
function save(){try{storeLayout(localStorage,STORE,{version:1,layoutRevision:LAYOUT_REVISION,data,floorTone,height});$('#saved').textContent='已保存最新布局';}catch{$('#saved').textContent='请导出方案保存';}updateFit();}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600);}
function uuid(){return crypto.randomUUID?.()??'item-'+Date.now()+'-'+Math.random().toString(36).slice(2);}
function newItem(type,x=1,z=3.5,extra={}){const t=TYPES[type];return {id:uuid(),type,name:t.name,w:t.w,d:t.d,h:t.h,color:t.color,angle:0,x,z,...extra};}
function defaultLayout(){return STARTING_ITEMS.map(item=>({...item}));}
function placementObstacles(layout=data,ceiling=height){const list=[...wallRects,...fixedRects];list.footprints=furnitureFootprints;list.validate=item=>validAssemblyPose(item,layout,ceiling,furnitureFootprints);return list;}

function corners(o){return placementCorners(o,furnitureFootprints);}
function overlaps(a,b){const A=corners(a),B=corners(b);for(const p of[A,B])for(let i=0;i<2;i++){const q=p[i],r=p[i+1],axis={x:r.z-q.z,z:q.x-r.x},proj=v=>v.x*axis.x+v.z*axis.z;const aa=A.map(proj),bb=B.map(proj);if(Math.max(...aa)<=Math.min(...bb)+.002||Math.max(...bb)<=Math.min(...aa)+.002)return false;}return true;}
function isInside(p){p={...p,x:planX(p.x)};return(p.x>=0&&p.x<=2.35&&p.z>=0&&p.z<=5.275)||(p.x>=2.425&&p.x<=4.575&&p.z>=1.2&&p.z<=5.275)||(p.x>=0&&p.x<=2.138&&p.z>=5.275&&p.z<=6.9655)||(p.x>=2.35&&p.x<=2.425&&p.z>=2.625&&p.z<=3.4);}
function fitWarnings(item){const errors=[];if(!corners(item).every(isInside))errors.push('部分超出可摆放范围或穿过墙体');for(const other of[...wallRects,...fixedRects])if(overlaps(item,other)){errors.push('碰到'+other.name);break;}if(!isFloorTextile(item))for(const other of data)if(other.id!==item.id&&!isFloorTextile(other)&&volumesOverlap(item,other,data,furnitureFootprints)){errors.push('与「'+other.name+'」重叠');break;}
 const doorway=[{x:ENTRY_DOOR.left+ENTRY_DOOR.openingWidth/2,z:ENTRY_DOOR.leafWidth/2,w:ENTRY_DOOR.leafWidth,d:ENTRY_DOOR.leafWidth,angle:0},{x:2.81,z:3.01,w:.775,d:.775,angle:0},{x:2.82,z:2.68,w:.75,d:.3,angle:0},{x:.62,z:5.15,w:1.05,d:.5,angle:0}];if(doorway.map(o=>({...o,x:planX(o.x)})).some(o=>overlaps(item,o)))errors.push('接近门口或开门范围，请检查通道');return errors;}
function updateFit(){const item=data.find(i=>i.id===selected);if(!item)return;const errors=fitWarnings(item);$('#fit-message').className='fit'+(errors.length?' warning':'');$('#fit-message').textContent=errors.length?'⚠ '+errors.join('；')+'。':'✓ 当前未发现平面碰撞。仍需核对开柜、拉椅及通行空间。';}
function setNavigation(value){
 viewerTouchInput?.cancel();navigationMode=value;controls.mouseButtons.LEFT=mode==='top'||value==='pan'?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE;
 controls.mouseButtons.RIGHT=THREE.MOUSE.PAN;controls.touches.ONE=mode==='top'||value==='pan'?THREE.TOUCH.PAN:THREE.TOUCH.ROTATE;controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;
 $('#orbit-mode').setAttribute('aria-pressed',String(value==='orbit'&&mode!=='top'));$('#pan-mode').setAttribute('aria-pressed',String(value==='pan'||mode==='top'));$('#orbit-mode').disabled=mode==='top';
}
function setView(v){
 viewerTouchInput?.cancel();if(typeof endLook==='function')endLook();
 const leavingTour=mode==='tour';
 if(leavingTour){immersiveTour.stop();$('#walls').checked=beforeTourWalls;document.body.classList.remove('tour-expanded');$('#tour-fullscreen').textContent='全屏';}
 if(v==='tour'){beforeTourWalls=$('#walls').checked;setEditing(false);select(null);$('#walls').checked=true;}
 auto=false;$('#tour').textContent='▷ 自动环绕';mode=v;document.body.classList.toggle('immersive-view',v==='tour');
 grid.visible=ground.visible=!['inside','tour'].includes(v);scene.background.set(['inside','tour'].includes(v)?'#d9e4e7':'#eef3ef');
 camera=v==='top'?planCamera:perspectiveCamera;controls.object=camera;camera.up.set(0,v==='top'?0:1,v==='top'?-1:0);camera.zoom=1;
 if(camera.isPerspectiveCamera)camera.fov=v==='inside'?72:v==='tour'?76:42;
 if(leavingTour||v==='tour')buildArchitecture();
 resize();$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===v));$('#room-views').hidden=v==='top'||v==='tour';$('#tour-controls').hidden=v!=='tour';$('#tour-hotspots').hidden=v!=='tour';
 controls.enablePan=true;controls.enableRotate=v!=='top';controls.minPolarAngle=.01;controls.maxPolarAngle=v==='inside'?Math.PI-.03:Math.PI/2-.01;controls.minDistance=.08;controls.maxDistance=40;
 if(v==='top'){controls.target.set(2.3,0,3.4);camera.position.set(2.3,16,3.4);$('#view-caption').textContent='平面视图';}
 else if(v==='inside'){roomView('living');$('#view-caption').textContent='室内自由观察';}
 else if(v==='tour'){
  const stops=resolveTourStops(data,[...wallRects,...fixedRects],height,furnitureFootprints);
  $('#view-caption').textContent='360° 模拟看房';
  if(!immersiveTour.start(stops))toast('当前家具占满了看房点位，请先调整布局');
 }
 else{controls.target.set(2.1,.25,3.3);const distance=11.7*Math.max(1,viewport.clientHeight/viewport.clientWidth);camera.position.copy(controls.target).add(new THREE.Vector3(7.5,9.4,9.3).normalize().multiplyScalar(distance));$('#view-caption').textContent='自由观察';}
 setNavigation(navigationMode);if(v!=='tour')controls.update();updateHighlight();refreshHelp();
}
function roomView(room){
 viewerTouchInput?.cancel();if(mode!=='inside')setView('inside');
 const views={living:[[1.3,1.5,2.8],[.95,.9,4.85]],bedroom:[[2.73,1.35,2.96],[3.62,.40,4.52]],kitchen:[[.28,1.4,.62],[1.95,1.12,.95]],bath:[[2.85,1.5,2.46],[3.78,1.20,1.55]],balcony:[[1.18,1.58,5.04],[1.28,.95,6.42]]};
 const [pos,target]=views[room];camera.up.set(0,1,0);camera.position.fromArray(pos);controls.target.fromArray(target);controls.update();
}
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),floorPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function setRay(event){const r=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);}
function floorPoint(event,elevation=0){setRay(event);floorPlane.constant=-elevation;return raycaster.ray.intersectPlane(floorPlane,new THREE.Vector3());}
renderer.domElement.addEventListener('pointerdown',e=>{if(mode==='tour'||e.button!==0)return;setRay(e);let hits=raycaster.intersectObjects(furniture.children,true);if(hits.length){let obj=hits[0].object;while(obj.parent!==furniture)obj=obj.parent;select(obj.userData.id);if(!editing)return;const item=data.find(i=>i.id===selected),dragElevation=Math.max(baseElevation(item,data),hits[0].point.y),p=floorPoint(e,dragElevation);if(!p)return;auto=false;$('#tour').textContent='▷ 自动环绕';drag={id:selected,elevation:dragElevation,dx:item.x-p.x,dz:item.z-p.z,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,moved:false};controls.enabled=false;renderer.domElement.setPointerCapture(e.pointerId);renderer.domElement.style.cursor='grabbing';e.stopImmediatePropagation();}else if(mode!=='inside')select(null);},true);
// Indoor dragging turns the view from the camera position rather than orbiting a distant point.
let lookDrag=null;
renderer.domElement.addEventListener('pointerdown',e=>{
 if(mode!=='inside'||navigationMode!=='orbit'||e.button!==0||e.pointerType==='touch')return;
 auto=false;const direction=controls.target.clone().sub(camera.position);
 lookDrag={pointer:e.pointerId,x:e.clientX,y:e.clientY,yaw:Math.atan2(direction.x,direction.z),pitch:Math.asin(direction.y/direction.length()),distance:Math.max(.4,direction.length())};
 controls.enabled=false;renderer.domElement.setPointerCapture(e.pointerId);e.stopImmediatePropagation();
},true);
renderer.domElement.addEventListener('pointermove',e=>{
 if(!lookDrag)return;const yaw=lookDrag.yaw-(e.clientX-lookDrag.x)*.004,pitch=THREE.MathUtils.clamp(lookDrag.pitch+(e.clientY-lookDrag.y)*.004,-1.48,1.48);
 controls.target.copy(camera.position).add(new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(lookDrag.distance));controls.update();
});
function endLook(){if(lookDrag){lookDrag=null;controls.enabled=true;}}
renderer.domElement.addEventListener('pointerup',endLook);renderer.domElement.addEventListener('pointercancel',endLook);renderer.domElement.addEventListener('lostpointercapture',endLook);
renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.moved){if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<7)return;snapshot();drag.moved=true;}const item=data.find(i=>i.id===drag.id),p=floorPoint(e,drag.elevation);if(!p||!item)return;const step=$('#snap').checked?.05:.001;const target={...item,x:Math.round(Math.max(-.5,Math.min(5.2,p.x+drag.dx))/step)*step,z:Math.round(Math.max(-.5,Math.min(7.4,p.z+drag.dz))/step)*step},bounded=constrainMove(item,target,placementObstacles());if(!bounded)return;if((Math.abs(bounded.x-target.x)>.002||Math.abs(bounded.z-target.z)>.002)&&!drag.blockedNotified){toast('已停在墙体或固定设施边界');drag.blockedNotified=true;}applyAssemblyPose(data,bounded);syncFurniturePoses();highlight?.update();updateMeasurements();$('#f-x').value=Math.round(item.x*100);$('#f-z').value=Math.round(item.z*100);updateFit();});
function syncFurniturePoses(){for(const object of furniture.children){const item=data.find(i=>i.id===object.userData.id);if(!item)continue;object.position.set(item.x,(object.userData.groundOffsetY||0)+baseElevation(item,data),item.z);object.rotation.y=-item.angle*Math.PI/180;}}
function endDrag(){if(!drag)return;const changed=drag.moved;drag=null;controls.enabled=true;renderer.domElement.style.cursor='';if(changed)save();}renderer.domElement.addEventListener('pointerup',endDrag);renderer.domElement.addEventListener('pointercancel',endDrag);

for(const[type,t]of Object.entries(TYPES).filter(([type])=>ADDITIONAL_CATALOG[type]||STARTING_ITEMS.some(item=>item.type===type))){const b=document.createElement('button');b.title='添加'+t.name;b.setAttribute('aria-label','添加'+t.name);b.innerHTML=`<span class="plus">+</span><svg viewBox="0 0 64 48" fill="none" stroke="#718d77" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="${t.path}"/></svg><span>${t.name}</span><small>${Math.round(t.w*1000)/10} × ${Math.round(t.d*1000)/10} × ${Math.round(t.h*1000)/10} cm</small>`;b.onclick=()=>{if(!editing)return;const candidate=newItem(type,planX(1.1),3.7),item=nearestPlacement(candidate,placementObstacles());if(!item){toast('当前户型放不下这个尺寸');return;}snapshot();data.push(item);rebuildFurniture();select(item.id);save();toast('已添加'+t.name+'，可拖动调整位置');};$('#catalog').append(b);}
for(const key of['name','w','d','h','x','z','color'])$('#f-'+key).addEventListener('change',()=>{const item=data.find(i=>i.id===selected);if(!item||!editing)return;let val=$('#f-'+key).value;if(['w','d','h','x','z'].includes(key)){val=Number(val)/100;if(!Number.isFinite(val)||(['w','d','h'].includes(key)&&(val<.01||val>4))||(['x','z'].includes(key)&&(val<-.5||val>8))){select(selected);toast('请输入有效尺寸或位置');return;}}if(key==='name')val=val.trim()||TYPES[item.type].name;let candidate={...item,[key]:val};if(['x','z'].includes(key)){candidate=constrainMove(item,candidate,placementObstacles());if(!candidate){select(selected);return;}}else if(['w','d','h'].includes(key)&&!canPlace(candidate,placementObstacles())){select(selected);toast('该尺寸会超出墙界或碰到固定设施，已保留原尺寸');return;}snapshot();applyAssemblyPose(data,candidate);rebuildFurniture();select(item.id);save();});
function turnSelected(angle){if(!editing||!data.some(i=>i.id===selected)||!Number.isFinite(angle))return;const current=data.find(i=>i.id===selected);if(!canPlace({...current,angle},placementObstacles())){select(selected);toast('该角度放不下，请先将家具移离墙面');return;}snapshot();const item=applyAssemblyPose(data,{...current,angle});rebuildFurniture();select(item.id);save();}
$('#f-orientation').onchange=()=>{const item=data.find(i=>i.id===selected);if(!editing||!item)return;const pose=withOrientation(item,$('#f-orientation').value);if(!canPlace(pose,placementObstacles())){select(item.id);toast('这个方向会超出承托面、墙界或净高，请先移到空位或地面');return;}snapshot();applyAssemblyPose(data,pose);rebuildFurniture();select(item.id);save();};
function copySelected(){const original=data.find(i=>i.id===selected);if(!editing||!original)return;const candidate={...original,id:uuid(),x:original.x+.2,z:original.z+.2};delete candidate.supportId;const copy=nearestPlacement(candidate,placementObstacles());if(!copy){toast('当前户型放不下这个尺寸');return;}snapshot();data.push(copy);rebuildFurniture();select(copy.id);save();toast('已在房屋内复制一件，可继续移动');}
function removeSelected(){if(!editing||!selected||!data.some(i=>i.id===selected))return;if(data.some(item=>item.supportId===selected)){toast('上面还有家具，请先将它们移到其他承托面或地面');return;}snapshot();data=removePlaced(data,selected);select(null);rebuildFurniture();save();toast('已移出房屋；家具库保留，可撤销');}
$('#f-angle').addEventListener('pointerdown',()=>{if(editing)snapshot();});$('#f-angle').addEventListener('change',()=>{if(editing)save();});$('#f-angle').addEventListener('input',()=>{if(!editing)return;const current=data.find(i=>i.id===selected),angle=Number($('#f-angle').value);if(!current)return;if(!canPlace({...current,angle},placementObstacles())){$('#f-angle').value=current.angle;updateSelectionActions();return;}const item=applyAssemblyPose(data,{...current,angle});rebuildFurniture();$('#angle-label').textContent=item.angle+'°';updateSelectionActions();});
$('#selection-angle').onchange=()=>{const value=Number($('#selection-angle').value);if($('#selection-angle').value.trim()===''||!Number.isFinite(value)){updateSelectionActions();return;}turnSelected(value);};
$('#rotate').onclick=$('#selection-rotate').onclick=()=>{const item=data.find(i=>i.id===selected);if(item)turnSelected(item.angle+90);};
let stackChoices=new Map(),wardrobeTopsOnly=false;
const isWardrobeTop=base=>['wardrobe','gursken','kleppstad'].includes(base.type);
function refreshStackChoices(){const original=data.find(i=>i.id===selected);if(!original)return;const item=withOrientation(original,$('#stack-orientation').value),select=$('#stack-target'),previous=select.value;select.replaceChildren();stackChoices=new Map();
 const floor={...item};delete floor.supportId;const floorObstacles=placementObstacles();for(const other of data)if(other.id!==item.id&&!descendants(item.id,data).has(other.id)&&!isFloorTextile(other))floorObstacles.push(other);const floorPose=nearestPlacement(floor,floorObstacles);const option=document.createElement('option');option.value='floor';option.textContent='地面';option.disabled=!floorPose;select.append(option);if(floorPose)stackChoices.set('floor',floorPose);
 for(const [index,base] of data.entries()){const surface=topSurface(base);if(wardrobeTopsOnly&&!isWardrobeTop(base))continue;if(!surface||base.id===item.id||descendants(item.id,data).has(base.id))continue;const pose=stackCandidate(item,base,data,height,furnitureFootprints),valid=pose&&canPlace(pose,placementObstacles()),opt=document.createElement('option');opt.value=base.id;opt.textContent=base.name+' · 第'+(index+1)+'件 · '+Math.round(surface.w*100)+'×'+Math.round(surface.d*100)+'cm'+(valid?'':'（尺寸、高度或占位不合适）');opt.disabled=!valid;select.append(opt);if(valid)stackChoices.set(base.id,pose);}
 const compatible=[...stackChoices.keys()].filter(id=>id!=='floor');$('#stack-guidance').hidden=!wardrobeTopsOnly;$('#stack-guidance').textContent=wardrobeTopsOnly?(compatible.length?'选择房屋内的衣柜；会自动放到柜顶，并随衣柜一起移动。':'目前没有能放下完整收纳袋的衣柜顶。袋子占地 '+Math.round(item.w*100)+' × '+Math.round(item.d*100)+' cm；可添加合适的衣柜，或切换袋子方向后再试。'):'';
 const desired=stackChoices.has(previous)?previous:item.supportId&&stackChoices.has(item.supportId)?item.supportId:[...stackChoices.keys()].find(id=>id!=='floor')||'floor';select.value=desired;
 const update=()=>{const pose=stackChoices.get(select.value);$('#stack-apply').disabled=!pose;$('#stack-height').textContent=pose?'占地 '+pose.w.toFixed(2)+' × '+pose.d.toFixed(2)+' m · 离地 '+baseElevation(pose,data).toFixed(2)+' m · 合计高 '+(baseElevation(pose,data)+pose.h).toFixed(2)+' m':'';};select.onchange=update;update();}
function openStackDialog(wardrobesOnly=false){const item=data.find(i=>i.id===selected);if(!editing||!item)return;wardrobeTopsOnly=wardrobesOnly;$('#stack-title').textContent=wardrobesOnly?'收纳袋放到衣柜顶':'叠放家具';$('#stack-name').textContent=item.name;$('#stack-orientation').value=orientationOf(item);$('#stack-orientation').disabled=!canReorient(item);$('#stack-target').replaceChildren();refreshStackChoices();$('#stack-dialog').showModal();}
$('#selection-stack').onclick=()=>openStackDialog();$('#bag-wardrobe-top').onclick=()=>openStackDialog(true);
$('#stack-orientation').onchange=refreshStackChoices;
$('#stack-close').onclick=()=>$('#stack-dialog').close();$('#stack-apply').onclick=()=>{const pose=stackChoices.get($('#stack-target').value);if(!editing||!pose||pose.id!==selected||!canPlace(pose,placementObstacles()))return;snapshot();applyAssemblyPose(data,pose);rebuildFurniture();select(pose.id);save();$('#stack-dialog').close();toast(pose.supportId?'已按承托面尺寸叠放；底座移动时会一起移动':'已放回地面');};
$('#duplicate').onclick=$('#selection-copy').onclick=copySelected;
$('#delete').onclick=$('#selection-remove').onclick=removeSelected;
$('#undo').onclick=()=>{if(!editing||!history.length)return;const prev=JSON.parse(history.pop());data=prev.data;floorTone=prev.floorTone;height=prev.height;applySpace();select(null);rebuildFurniture();save();$('#undo').disabled=!history.length;toast('已撤销上一步');};$('#undo').disabled=true;
$('#starter').onclick=()=>{if(!editing)return;snapshot();data=defaultLayout();rebuildFurniture();select(null);save();toast('已恢复初始方案；可撤销返回之前布局');};
$('#empty').onclick=()=>{if(!editing)return;snapshot();data=[];rebuildFurniture();select(null);save();toast('家具已清空，固定厨卫保留；可撤销');};
function applySpace(){$('#floor').value=floorTone;$('#height').value=height*100;$('#height-label').textContent=Math.round(height*100)+' cm';floorMaterial.map?.dispose();floorMaterial.map=woodTexture(floorTone);floorMaterial.needsUpdate=true;buildArchitecture();}
$('#floor').onchange=()=>{snapshot();floorTone=$('#floor').value;applySpace();save();};
$('#height').addEventListener('pointerdown',snapshot);$('#height').oninput=()=>{const nextHeight=Number($('#height').value)/100;if(data.some(item=>baseElevation(item,data)+item.h>nextHeight+1e-6)){$('#height').value=height*100;toast('当前叠放高度超过这个净高，请先调整家具');return;}height=nextHeight;$('#height-label').textContent=Math.round(height*100)+' cm';if($('#walls').checked)buildArchitecture();};$('#height').onchange=save;
$('#walls').onchange=()=>{buildArchitecture();updateFit();};
$('#orbit-mode').onclick=()=>setNavigation('orbit');$('#pan-mode').onclick=()=>setNavigation('pan');
$$('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));$$('[data-room]').forEach(b=>b.onclick=()=>roomView(b.dataset.room));$('#home').onclick=()=>setView('3d');
$('#tour-exit').onclick=()=>setView('3d');
$('#tour-fullscreen').onclick=()=>{const expanded=document.body.classList.toggle('tour-expanded');$('#tour-fullscreen').textContent=expanded?'退出全屏':'全屏';resize();};
function focusPoint(point){const delta=point.clone().sub(controls.target);camera.position.add(delta);controls.target.copy(point);controls.update();}
$('#focus-item').onclick=()=>{const item=data.find(i=>i.id===selected);if(item)focusPoint(new THREE.Vector3(item.x,baseElevation(item,data)+item.h*.5,item.z));else toast('先点击一件家具，再居中查看');};
renderer.domElement.tabIndex=0;
renderer.domElement.addEventListener('dblclick',e=>{if(editing||mode==='tour')return;setRay(e);const hits=raycaster.intersectObjects(furniture.children,true);if(hits.length){let obj=hits[0].object;while(obj.parent!==furniture)obj=obj.parent;focusPoint(new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3()));}else{const point=floorPoint(e);if(point)focusPoint(point);}});
// Fade only walls intersecting the line of sight; restore them as the camera moves.
const obstructionRay=new THREE.Raycaster(),occlusionTarget=new THREE.Vector3(),viewRight=new THREE.Vector3();
function updateWallVisibility(dt){
 if(mode==='tour'){closeView.update(camera,controls.target,{enabled:false,mode:'top'});for(const group of wallGroups){group.userData.opacity=1;setWallAppearance(group,1);}return;}
 const near=closeView.update(camera,controls.target,{enabled:$('#see-through').checked,mode});
 const blocked=new Set();
 if(!near&&$('#see-through').checked&&mode!=='top'){
  viewRight.setFromMatrixColumn(camera.matrixWorld,0);
  for(const offset of[0,-1.8,-1.2,-.6,.6,1.2,1.8]){
   occlusionTarget.copy(controls.target).addScaledVector(viewRight,offset);occlusionTarget.y=Math.max(.5,occlusionTarget.y);
   const direction=occlusionTarget.clone().sub(camera.position),distance=direction.length();obstructionRay.set(camera.position,direction.normalize());obstructionRay.far=Math.max(0,distance-.12);
   for(const hit of obstructionRay.intersectObjects(wallGroups,true))blocked.add(hit.object.userData.wallGroup);
  }
 }
 for(const group of wallGroups){const target=!near&&blocked.has(group)?.10:1;group.userData.opacity=THREE.MathUtils.damp(group.userData.opacity,target,14,dt);setWallAppearance(group,group.userData.opacity);}
}
function zoom(f){if(mode==='tour'){immersiveTour.zoom(f);return;}if(camera.isOrthographicCamera){camera.zoom=Math.max(.25,Math.min(12,camera.zoom/f));camera.updateProjectionMatrix();return;}camera.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update();}$('#zoom-in').onclick=()=>zoom(.82);$('#zoom-out').onclick=()=>zoom(1.22);
controls.addEventListener('start',()=>{auto=false;$('#tour').textContent='▷ 自动环绕';});
$('#tour').onclick=()=>{if(mode!=='3d')setView('3d');auto=!auto;$('#tour').textContent=auto?'Ⅱ 暂停环绕':'▷ 自动环绕';};
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
$('#export').onclick=()=>{const payload={version:1,project:'维港双钻 · 1A座5楼B室',unit:UNIT,layoutRevision:LAYOUT_REVISION,units:'meters',data,floorTone,height,source:'user-original-floor-plan',heightSource:'https://www.twinvictoria.com.hk/upload/document/3/document/6ac8a12898fbf.pdf#page=24',note:'户型尺寸按图则，层高及门窗为估算；可导入本工具继续编辑。'};download(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),'居所-家具布局-'+new Date().toISOString().slice(0,10)+'.json');toast('已导出方案，可导入继续编辑');};
function validateLayout(input){return readLayoutDocument(input,{types:TYPES,makeId:uuid,unit:UNIT});}
$('#import').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>1000000)throw Error('文件过大');const incoming=validateLayout(JSON.parse(await file.text()));if(incoming.data.some(item=>!canPlace(item,placementObstacles(incoming.data,incoming.height))))throw Error('方案有家具超出墙界或碰到固定设施，请先修正位置');snapshot();data=incoming.data;floorTone=incoming.floorTone;height=incoming.height;applySpace();rebuildFurniture();select(null);save();toast('方案已导入');}catch(error){toast('无法导入：'+error.message);}e.target.value='';};
$('#screenshot').onclick=()=>{renderer.render(scene,camera);renderer.domElement.toBlob(blob=>{if(blob)download(blob,'居所-布局视图.png');},'image/png');toast('已保存当前视图');};
document.addEventListener('keydown',e=>{if(!editing||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)||$('dialog[open]'))return;if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();$('#undo').click();}if(e.key==='Delete'||e.key==='Backspace'){$('#delete').click();e.preventDefault();}if(e.key.toLowerCase()==='r')$('#rotate').click();if(e.key==='Escape')select(null);});
const photos=[['photos/storage-bag-dimensions.jpg','白色收纳袋 · 商品尺寸62 × 53 × 19cm · 聚丙烯纤维'],['photos/solvinden-reference.jpg','SOLVINDEN 官方商品图 · 706.193.95 · 高160cm'],['photos/nissedal-product-reference.jpg','NISSEDAL 黑色镜 · 补充商品截图40 × 150cm'],...Object.values(ADDITIONAL_CATALOG).filter(s=>s.photo).map(s=>[s.photo,s.name+' · '+s.note]),['photos/mulig-dimensions.jpg','MULIG 商品尺寸 · 74 × 42 × 90cm'],['photos/kitchen-hob-reference.jpg','窄身双头灶 · 前后排列 · 宽约30 × 深52cm为照片估算'],['photos/entrance-clearance-reference.jpg','入户门及右侧柜旁间距 · 用户补充'],['photos/window-step-reference.jpg','固定玻璃下台阶 · 进深暂估15cm'],['photos/lamp-stand-reference.jpg','灯架外形 · 用户参考'],['photos/lamp-stand-dimensions.jpg','灯架独立尺寸图 · 高160cm'],['photos/nissedal-reference.jpg','NISSEDAL 黑色镜 · 40 × 150cm'],['photos/cart-reference.jpg','推车结构参考 · 用户指定实际为灰色'],['photos/cart-dimensions.jpg','推车展开箱体430 × 395 × 460mm'],['photos/bjorkasen-reference.jpg','BJÖRKÅSEN · 用户提供的米黄色外观'],['photos/bjorkasen-dimensions.jpg','BJÖRKÅSEN · 商品尺寸46 × 35cm，高60–70cm'],['photos/user-wood-finish-reference.jpg','用户指定的地板、柜门与房门木纹颜色参考'],['photos/mackapar-reference.jpg','1号 MACKAPÄR · 商品尺寸78 × 32 × 200cm'],['photos/bathroom-correction-reference.jpg','浴室补充实景 · 花洒后墙、右墙竖窗位置参考'],['photos/balcony-cabinet-reference.jpg','白色布罩柜 · 用户提供的外观'],['photos/balcony-cabinet-dimensions.jpg','白色布罩柜尺寸 · 74 × 51 × 149 cm'],['photos/supplement-3.jpg','厨房入户侧通高柜 · 位置与外观参考'],['plan.jpg','用户最初提供的平面图 · 户型方向以此为准'],['photos/room-6.jpg','清晰尺寸图 · 客厅左、睡房右'],['photos/official-height-table.png','官方高度表 · 5楼层间315cm'],['photos/user-pine.jpg','你的实物 · 红盆自然松树'],['photos/kallax-horizontal.jpg','你的家具 · KALLAX 横放四列两层'],['photos/kallax-dimensions.jpg','KALLAX 尺寸 · 横放 146.5 × 39 × 76.5 cm'],['photos/kallax-cubes.jpg','KALLAX 八格结构参考'],['photos/blue-rug-room.jpg','蓝色地毯 · 空间效果参考'],['photos/blue-rug-detail.jpg','蓝色地毯 · 织纹与颜色参考'],['photos/sofa-reference.jpg','你的家具 · 黑色无扶手真皮沙发'],['photos/sofa-dimensions.jpg','你的家具尺寸 · 115 × 101 × 94 cm'],['photos/room-2.jpg','开放式厨房与客厅 · 原C室装修参考'],['photos/room-3.jpg','客厅望入户 · 原C室装修参考'],['photos/room-5.jpg','睡房与窗 · 原C室装修参考'],['photos/room-4.jpg','浴室入口 · 原C室装修参考'],['photos/room-1.jpg','露台 · 原C室装修参考'],['photos/supplement-6.jpg','浴室全景 · 另一座补充参考'],['photos/supplement-5.jpg','浴室与睡房门 · 另一座补充参考'],['photos/unit-plan.jpg','整洁户型参考 · 原C室装修参考']];
for(const[src,title]of photos){const b=document.createElement('button');b.className='photo-card';const img=document.createElement('img');img.src=src;img.alt=title;img.loading='lazy';const span=document.createElement('span');span.textContent=title;b.append(img,span);b.onclick=()=>{$('#large-image').src=src;$('#large-image').alt=title;$('#image-dialog').showModal();};$('#photos').append(b);}
$('#reference').onclick=()=>$('#reference-dialog').showModal();$('#close-reference').onclick=()=>$('#reference-dialog').close();$('#close-image').onclick=()=>$('#image-dialog').close();for(const d of $$('dialog'))d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
const touchViewer=installViewerTouch({viewport,canvas:renderer.domElement,controls,getCamera:()=>camera,getMode:()=>mode,getNavigation:()=>navigationMode,isEditing:()=>editing,onStart:()=>{auto=false;$('#tour').textContent='▷ 自动环绕';}});viewerTouchInput=touchViewer;
// A saved user layout is authoritative, including old revision numbers, removals and an empty room.
// Only document-format conversion is allowed in readLayoutDocument; no placement migrations on update.
let restored;try{restored=restoreLayout(localStorage,{key:STORE,legacyKey:'harbour-space-layout-v4-5b-locked',readDocument:validateLayout});}catch{restored={status:'unavailable'};}
if(restored.document){({data,floorTone,height}=restored.document);}else data=restored.status==='invalid'?[]:defaultLayout();
applySpace();rebuildFurniture();select(null);setView('3d');setEditing(false);$('#loading').hidden=true;
if(restored.status==='unavailable')$('#saved').textContent='本机保存受限，请导出方案备份';
if(restored.status==='saved')$('#saved').textContent='已载入你最新保存的布局';
if(restored.status==='backup'){$('#saved').textContent='已载入上次保存的备份';toast('当前保存暂无法读取，已载入备份；原数据保留');}
if(restored.status==='invalid'){$('#saved').textContent='保存方案暂无法读取，原数据保留';toast('请导入已导出的方案备份；没有用初始布局覆盖原数据');}


function resize(){const w=viewport.clientWidth,h=viewport.clientHeight,aspect=w/h;perspectiveCamera.aspect=aspect;perspectiveCamera.updateProjectionMatrix();const span=Math.max(8.8,6.4/aspect);planCamera.left=-span*aspect/2;planCamera.right=span*aspect/2;planCamera.top=span/2;planCamera.bottom=-span/2;planCamera.updateProjectionMatrix();renderer.setSize(w,h);}
new ResizeObserver(resize).observe(viewport);resize();
let lastTime=0;function animate(time){requestAnimationFrame(animate);const dt=Math.min((time-lastTime)/1000,.05);lastTime=time;if(auto&&!drag&&mode!=='tour'){const p=camera.position.clone().sub(controls.target);p.applyAxisAngle(new THREE.Vector3(0,1,0),dt*.15);camera.position.copy(controls.target).add(p);}if(mode!=='tour')controls.update();else immersiveTour.update(time,dt);updateWallVisibility(dt);renderer.render(scene,camera);
}

requestAnimationFrame(animate);
// Read-only diagnostics for checking dimensional and interaction behavior.
window.spaceStudio={getState:()=>JSON.parse(JSON.stringify({data,floorTone,height,mode,selected,editing,layoutRevision:LAYOUT_REVISION})),startingLayoutMetrics,outdoor:OUTDOOR,finishes:REFERENCE_FINISH,acEnclosure:AC_ENCLOSURE,bathWindow:BATH_WINDOW,shower:SHOWER,entryCabinet:ENTRY_CABINET,kitchenHob:KITCHEN_HOB,entryDoor:ENTRY_DOOR,entrySideReturn:ENTRY_SIDE_RETURN,windowStep:WINDOW_STEP,balconyWindow:BALCONY_WINDOW,getRenderedDimensions:()=>furniture.children.map(o=>({id:o.userData.id,size:o.userData.renderedSize})),checkFit:()=>data.map(o=>({name:o.name,warnings:fitWarnings(o)})),getTouchState:()=>({activePointers:touchViewer.activePointers(),...touchViewer.getDiagnostics(),scrollY:window.scrollY}),getCloseView:()=>closeView.getState(),getImmersiveTour:()=>immersiveTour.getState(),getCamera:()=>({position:camera.position.toArray(),target:controls.target.toArray(),navigationMode,fullWalls:$('#walls').checked,fadedWalls:wallGroups.filter(g=>g.userData.opacity<.5).length})};
