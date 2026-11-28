import {isFloorTextile} from './furniture-kinds.js';
import * as THREE from './vendor/three.module.js';
import {canPlace,placementCorners} from './placement-limits.js?v=4';
// Station positions are suggestions, resolved against the CURRENT user layout on entry.
export const TOUR_STOPS=[
 {id:'entry',name:'入户',x:.82,z:.52,look:[1.1,3.0],area:[.22,1.5,.22,.77],links:['kitchen']},
 {id:'kitchen',name:'厨房',x:1.1,z:1.65,look:[2.1,1.65],area:[.28,1.52,.95,2.45],links:['entry','living']},
 {id:'living',name:'客厅',x:1.28,z:3.12,look:[1.15,4.8],area:[.28,2.12,2.7,3.55],links:['kitchen','sofa','bedroom','bath']},
 {id:'sofa',name:'客厅窗边',x:1.42,z:4.55,look:[.45,4.0],area:[.22,2.12,3.65,5.02],links:['living','balcony']},
 {id:'bedroom',name:'睡房',x:2.86,z:3.25,look:[3.6,4.8],area:[2.62,4.38,2.84,3.55],links:['living','bath']},
 {id:'bath',name:'浴室',x:3.2,z:2.17,look:[4.1,1.5],area:[2.65,3.55,1.95,2.35],links:['bedroom','living']},
 {id:'balcony',name:'露台',x:1.22,z:5.95,look:[1.15,4.6],area:[.22,1.86,5.62,6.66],links:['sofa']}
];
export function resolveTourStops(items,solidObstacles,height=2.7,footprints){
 const blockers=[...solidObstacles];
 for(const item of items){if(isFloorTextile(item))continue;const pts=placementCorners(item,footprints),a=item.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),center=pts.reduce((v,p)=>({x:v.x+p.x/4,z:v.z+p.z/4}),{x:0,z:0});const p=pts.map(v=>({x:(v.x-center.x)*c+(v.z-center.z)*s,z:-(v.x-center.x)*s+(v.z-center.z)*c}));blockers.push({x:center.x,z:center.z,w:Math.max(...p.map(v=>v.x))-Math.min(...p.map(v=>v.x)),d:Math.max(...p.map(v=>v.z))-Math.min(...p.map(v=>v.z)),angle:item.angle});}
 return TOUR_STOPS.map(stop=>{const[l,r,b,f]=stop.area,candidates=[{x:stop.x,z:stop.z}];for(let x=l;x<=r+.001;x+=.10)for(let z=b;z<=f+.001;z+=.10)candidates.push({x,z});candidates.sort((a,b)=>(a.x-stop.x)**2+(a.z-stop.z)**2-((b.x-stop.x)**2+(b.z-stop.z)**2));const free=candidates.find(p=>canPlace({...p,w:.24,d:.24,angle:0},blockers));return{...stop,available:!!free,position:free?[free.x,Math.min(1.55,height-.30),free.z]:null};});
}
export function viewDirection(yaw,pitch){const c=Math.cos(pitch);return new THREE.Vector3(Math.sin(yaw)*c,Math.sin(pitch),Math.cos(yaw)*c);}
export function createImmersiveTour({canvas,viewport,controls,getCamera,getOccluders,hotspots,selector,caption,spinButton,onExit}){
 let active=false,current=null,stops=[],yaw=0,pitch=-.06,spinning=false,jump=null,pending=null,clock=0,lastOcclusion=-Infinity;
 const pointers=new Map(),buttons=new Map(),occluded=new Map(),ray=new THREE.Raycaster(),v=new THREE.Vector3(),target=new THREE.Vector3();let previous=null;
 const claim=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();};
 function cancelPointers(){for(const id of pointers.keys())if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);pointers.clear();previous=null;}
 function setSpin(value){spinning=value;spinButton.setAttribute('aria-pressed',String(value));spinButton.textContent=value?'暂停环顾':'自动环顾';}
 function paint(){if(!active||!current)return;const camera=getCamera();camera.up.set(0,1,0);camera.position.fromArray(current.position);camera.lookAt(target.copy(camera.position).add(viewDirection(yaw,pitch)));camera.updateMatrixWorld(true);controls.target.copy(target);}
 function applyStop(stop){current=stop;const p=stop.position;yaw=Math.atan2(stop.look[0]-p[0],stop.look[1]-p[2]);pitch=-.06;selector.value=stop.id;caption.textContent=stop.name;lastOcclusion=-Infinity;occluded.clear();paint();}
 function go(id,instant=false){const stop=stops.find(s=>s.id===id&&s.available);if(!active||!stop||stop.id===current?.id)return false;cancelPointers();setSpin(false);if(instant){applyStop(stop);return true;}pending=stop;jump={start:clock,switched:false};viewport.classList.add('tour-jumping');return true;}
 function start(nextStops,id='living'){stop();stops=nextStops;selector.replaceChildren();hotspots.replaceChildren();buttons.clear();for(const s of stops){const option=document.createElement('option');option.value=s.id;option.textContent=s.name+(s.available?'':'（没有可站立位置）');option.disabled=!s.available;selector.append(option);if(!s.available)continue;const b=document.createElement('button');b.className='tour-hotspot';b.setAttribute('aria-label','前往'+s.name);b.innerHTML='<span class="tour-ring" aria-hidden="true">◎</span><span class="tour-place"></span>';b.querySelector('.tour-place').textContent=s.name;b.onclick=e=>{e.stopPropagation();go(s.id);};hotspots.append(b);buttons.set(s.id,b);}
  const first=stops.find(s=>s.id===id&&s.available)||stops.find(s=>s.available);if(!first){caption.textContent='没有可用点位';return false;}active=true;controls.enabled=false;getCamera().fov=76;getCamera().updateProjectionMatrix();applyStop(first);canvas.focus({preventScroll:true});return true;}
 function stop(){active=false;cancelPointers();jump=pending=null;current=null;viewport.classList.remove('tour-jumping');setSpin(false);hotspots.replaceChildren();buttons.clear();controls.enabled=true;}
 selector.onchange=()=>go(selector.value);spinButton.onclick=()=>setSpin(!spinning);
 function sample(){const p=[...pointers.values()].slice(0,2);return p.length?{x:p.reduce((s,v)=>s+v.x,0)/p.length,y:p.reduce((s,v)=>s+v.y,0)/p.length,n:p.length,d:p.length===2?Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y):0}:null;}
 canvas.addEventListener('pointerdown',e=>{if(!active)return;claim(e);if(jump)return;setSpin(false);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});previous=sample();canvas.setPointerCapture(e.pointerId);},{capture:true,passive:false});
 canvas.addEventListener('pointermove',e=>{if(!active)return;claim(e);if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const next=sample();if(previous&&next.n===previous.n){if(next.n===1){const speed=2*Math.PI/Math.max(300,canvas.clientHeight);yaw-=(next.x-previous.x)*speed;pitch=THREE.MathUtils.clamp(pitch+(next.y-previous.y)*speed,-1.48,1.48);paint();}else if(previous.d>0&&next.d>0)zoom(previous.d/next.d);}previous=next;},{capture:true,passive:false});
 function end(e){if(!active)return;claim(e);pointers.delete(e.pointerId);previous=sample();if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);}
 for(const event of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,end,{capture:true,passive:false});
 function zoom(factor){if(!active)return;const camera=getCamera();camera.fov=THREE.MathUtils.clamp(camera.fov*factor,45,95);camera.updateProjectionMatrix();}
 canvas.addEventListener('wheel',e=>{if(!active)return;claim(e);zoom(Math.exp(THREE.MathUtils.clamp(e.deltaY,-100,100)*.0015));},{capture:true,passive:false});
 canvas.addEventListener('dblclick',e=>{if(active)claim(e);},{capture:true,passive:false});
 canvas.addEventListener('contextmenu',e=>{if(active)claim(e);},{capture:true,passive:false});
 canvas.addEventListener('keydown',e=>{if(!active)return;if(e.key==='Escape'){claim(e);onExit();return;}const keys={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,.10],ArrowDown:[0,-.10]};if(keys[e.key]){claim(e);setSpin(false);yaw+=keys[e.key][0];pitch=THREE.MathUtils.clamp(pitch+keys[e.key][1],-1.48,1.48);paint();}else if(['+','=','-'].includes(e.key)){claim(e);zoom(e.key==='-'?1.1:.9);}},{capture:true});
 globalThis.addEventListener?.('blur',cancelPointers);
 function isSolid(hit){let object=hit.object;while(object){if(!object.visible)return false;object=object.parent;}const m=hit.object.material;return !Array.isArray(m)&&m&&m.visible!==false&&(!m.transparent||m.opacity>.55);}
 function update(time,dt){clock=time;if(!active)return;if(jump){const elapsed=time-jump.start;if(elapsed>=140&&!jump.switched){applyStop(pending);jump.switched=true;}if(elapsed>=300){jump=pending=null;viewport.classList.remove('tour-jumping');}}if(spinning&&!jump&&!pointers.size)yaw+=dt*.18;paint();const camera=getCamera(),w=viewport.clientWidth,h=viewport.clientHeight,check=time-lastOcclusion>100;if(check)lastOcclusion=time;
  for(const [id,b]of buttons){const s=stops.find(s=>s.id===id),linked=current.links.includes(id);if(!linked||id===current.id||jump){b.hidden=true;continue;}v.set(s.position[0],.65,s.position[2]);const delta=v.clone().sub(camera.position),distance=delta.length(),projection=v.clone().project(camera);const inView=projection.z>-1&&projection.z<1&&Math.abs(projection.x)<.88&&Math.abs(projection.y)<.78;if(!inView){b.hidden=true;continue;}if(check){ray.set(camera.position,delta.normalize());ray.far=Math.max(.01,distance-.16);occluded.set(id,ray.intersectObjects(getOccluders(),true).some(isSolid));}b.hidden=occluded.get(id)===true;if(!b.hidden){b.style.left=(projection.x*.5+.5)*w+'px';b.style.top=(-projection.y*.5+.5)*h+'px';}}
 }
 return{start,stop,go,update,zoom,getState:()=>({active,station:current?.id,yaw,pitch,spinning,transitioning:!!jump,stops:stops.map(s=>({id:s.id,available:s.available,position:s.position}))})};
}
