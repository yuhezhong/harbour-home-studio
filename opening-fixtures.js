import * as THREE from './vendor/three.module.js';
import {ENTRY_CABINET} from './layout.js?v=16';
// Geometry read from the official 3/F & 5/F–7/F drawing, keeping the first supplied orientation.
// 700 is a longitudinal annotation, not the door-leaf width. Door spans below are graphical estimates.
// Approximate drawing scale: 2775mm reference / 52.56 PDF points; left strip ≈12.3pt,
// door leaf ≈16.9pt and outer opening ≈18.0pt -> ≈0.65m, 0.90m and 0.95m respectively.
export const ENTRY_DOOR={left:.650,openingWidth:.950,leafWidth:.900,jamb:.025,height:2.12,frameHeight:2.20,estimatedOpening:true,estimatedLeafWidth:true,estimatedLeftOffset:true,rightReveal:0,source:'official-plan-geometry',sourceReference:'2775mm drawing reference; 700mm mark is longitudinal'};
// The cabinet is unchanged; the finishing span follows the corrected outer jamb.
const returnFront=ENTRY_CABINET.x-ENTRY_CABINET.depth/2-.02;
export const ENTRY_SIDE_RETURN={x:(ENTRY_DOOR.left+ENTRY_DOOR.openingWidth+returnFront)/2,z:(ENTRY_CABINET.z-ENTRY_CABINET.width/2)/2,w:returnFront-ENTRY_DOOR.left-ENTRY_DOOR.openingWidth,d:ENTRY_CABINET.z-ENTRY_CABINET.width/2,angle:0,name:'入户门旁固定收口',estimated:true};
// Fixed glazing is on the original plan's left; it appears on the viewer's right when looking from the entrance.
export const BALCONY_WINDOW={left:.08,split:1.165,right:2.25,z:5.375,height:2.25};
export const WINDOW_STEP={x:(.08+1.165)/2,z:5.375-.15/2,w:1.165-.08,d:.15,h:.20,angle:0,name:'窗下台阶（进深暂估15cm）',estimated:true};
function box(g,w,h,d,x,y,z,m,name){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.name=name??'';o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
export function buildEntranceDoor(parent,{wood,metal,wall,height=2.7,fullWalls}){
 const s=ENTRY_DOOR,g=new THREE.Group();g.name='entry-door-assembly';
 const right=s.left+s.openingWidth,center=(s.left+right)/2,leafH=fullWalls?s.height:.60,jambH=fullWalls?s.frameHeight:.68;
 box(g,s.leafWidth,leafH,.04,center,leafH/2,-.024,wood,'entry-door-leaf');
 for(const x of[s.left+s.jamb/2,right-s.jamb/2])box(g,s.jamb,jambH,.065,x,jambH/2,-.027,wood,'entry-door-jamb');
 if(fullWalls){
  if(height>s.frameHeight)box(g,s.openingWidth,height-s.frameHeight,.15,center,(height+s.frameHeight)/2,-.075,wall,'entry-door-lintel');
  box(g,s.openingWidth,.08,.065,center,s.height+.04,-.027,wood,'entry-door-head');
  // The lock is on the left in the supplied entrance photograph; hinge is on the right.
  const lockX=center-s.leafWidth/2+.085;
  box(g,.045,.25,.022,lockX,1.03,.008,metal,'entry-lock');box(g,.105,.018,.030,lockX+.035,.96,.029,metal,'entry-handle');
 }
 // Visible wall/reveal between right jamb and the kitchen tall cabinet, not an extension of the door leaf.
 if(s.rightReveal>0)box(g,s.rightReveal,jambH,.018,right+s.rightReveal/2,jambH/2,.007,wood,'entry-right-reveal');
 if(fullWalls&&height>s.frameHeight)box(g,right,height-s.frameHeight,.30,right/2,(height+s.frameHeight)/2,.15,wall,'entry-overdoor-soffit');
 parent.add(g);return g;
}
export function buildBalconyWindow(parent,{wall,stone,metal,glass,fullWalls}){
 const s=BALCONY_WINDOW,t=WINDOW_STEP,g=new THREE.Group();g.name='balcony-window-assembly';
 const top=fullWalls?s.height:1.05;
 box(g,t.w,t.h-.015,t.d,t.x,(t.h-.015)/2,t.z,wall,'window-step-body');
 box(g,t.w,.015,t.d,t.x,t.h-.0075,t.z,stone,'window-step-cap');
 box(g,s.split-s.left,top-t.h,.026,(s.left+s.split)/2,(top+t.h)/2,s.z,glass,'fixed-balcony-glass');
 box(g,s.right-s.split,top-.04,.026,(s.split+s.right)/2,(top+.04)/2,s.z,glass,'balcony-door-glass');
 for(const x of[s.left,s.split,s.right])box(g,.045,top,.06,x,top/2,s.z,metal,'balcony-frame');
 box(g,s.split-s.left,.045,.06,(s.left+s.split)/2,t.h,s.z,metal,'fixed-glass-bottom');
 box(g,s.right-s.split,.035,.06,(s.split+s.right)/2,.025,s.z,metal,'balcony-door-track');
 for(const y of[1.0,top])box(g,s.right-s.left,.045,.06,(s.left+s.right)/2,y,s.z,metal,'balcony-frame-rail');
 parent.add(g);return g;
}
