import {Vector3,Spherical,MathUtils} from './vendor/three.module.js';

// One owner for touch camera gestures, separate from furniture editing and native page scrolling.
export function installViewerTouch({viewport,canvas,controls,getCamera,getMode,getNavigation,isEditing,onStart=()=>{},lifecycleTarget=globalThis}){
 const pointers=new Map();let previous=null,savedDamping=controls.enableDamping,ownsControls=false,touchStarts=0,touchMoves=0;
 canvas.style.touchAction='none';viewport.style.touchAction='none';viewport.style.overscrollBehavior='none';
 const preventScroll=event=>{if(event.cancelable)event.preventDefault();};
 // Apply to the entire viewer, including overlaid controls, rather than the canvas alone.
 viewport.addEventListener('touchmove',preventScroll,{capture:true,passive:false});
 viewport.addEventListener('touchstart',event=>{if(event.target===canvas)preventScroll(event);},{capture:true,passive:false});
 viewport.addEventListener('gesturestart',preventScroll,{capture:true,passive:false});
 viewport.addEventListener('gesturechange',preventScroll,{capture:true,passive:false});
 viewport.addEventListener('wheel',preventScroll,{capture:true,passive:false});
 function sample(){const points=[...pointers.values()].slice(0,2);if(!points.length)return null;if(points.length===1)return{x:points[0].x,y:points[0].y,distance:0,count:1};return{x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2,distance:Math.hypot(points[1].x-points[0].x,points[1].y-points[0].y),count:2};}
 function releaseControls(){if(ownsControls){controls.enableDamping=savedDamping;controls.enabled=true;ownsControls=false;}}
 function cancel(){const ids=[...pointers.keys()];pointers.clear();previous=null;for(const id of ids){if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);}releaseControls();}
 function claim(event){preventScroll(event);event.stopImmediatePropagation();}
 function pan(dx,dy){
  const camera=getCamera(),height=Math.max(1,canvas.clientHeight);camera.updateMatrixWorld(true);
  const units=camera.isOrthographicCamera?(camera.top-camera.bottom)/camera.zoom/height:2*camera.position.distanceTo(controls.target)*Math.tan(camera.fov*Math.PI/360)/height;
  const right=new Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new Vector3().setFromMatrixColumn(camera.matrixWorld,1),offset=right.multiplyScalar(-dx*units).addScaledVector(up,dy*units);
  camera.position.add(offset);controls.target.add(offset);
 }
 function rotate(dx,dy){
  const camera=getCamera(),speed=2*Math.PI/Math.max(1,canvas.clientHeight);
  if(getMode()==='inside'){
   const direction=controls.target.clone().sub(camera.position),distance=Math.max(.08,direction.length());
   const yaw=Math.atan2(direction.x,direction.z)-dx*speed,pitch=MathUtils.clamp(Math.asin(MathUtils.clamp(direction.y/distance,-1,1))+dy*speed,-1.48,1.48);
   controls.target.copy(camera.position).add(new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance));
  }else{
   const spherical=new Spherical().setFromVector3(camera.position.clone().sub(controls.target));spherical.theta-=dx*speed;spherical.phi=MathUtils.clamp(spherical.phi-dy*speed,controls.minPolarAngle,controls.maxPolarAngle);spherical.makeSafe();camera.position.copy(controls.target).add(new Vector3().setFromSpherical(spherical));
  }
 }
 function pinch(scale){
  const camera=getCamera();if(camera.isOrthographicCamera){camera.zoom=MathUtils.clamp(camera.zoom/scale,.25,12);camera.updateProjectionMatrix();}
  else{const offset=camera.position.clone().sub(controls.target),distance=offset.length();if(distance>.0001)camera.position.copy(controls.target).add(offset.multiplyScalar(MathUtils.clamp(distance*scale,controls.minDistance,controls.maxDistance)/distance));}
 }
 canvas.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='touch'||(isEditing()&&getMode()!=='inside'))return;
  if(!pointers.size){onStart();savedDamping=controls.enableDamping;controls.enableDamping=false;controls.update();controls.enabled=false;ownsControls=true;}
  touchStarts++;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});previous=sample();canvas.setPointerCapture(event.pointerId);claim(event);
 },{capture:true,passive:false});
 canvas.addEventListener('pointermove',event=>{
  if(!pointers.has(event.pointerId))return;touchMoves++;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});const next=sample();
  if(previous&&next.count===previous.count){const dx=next.x-previous.x,dy=next.y-previous.y;
   if(next.count===2){pan(dx,dy);if(previous.distance>1&&next.distance>1)pinch(previous.distance/next.distance);}
   else if(getMode()==='top'||getNavigation()==='pan')pan(dx,dy);else rotate(dx,dy);
   controls.update();
  }
  previous=next;claim(event);
 },{capture:true,passive:false});
 function end(event){if(!pointers.has(event.pointerId))return;pointers.delete(event.pointerId);previous=sample();if(canvas.hasPointerCapture?.(event.pointerId))canvas.releasePointerCapture(event.pointerId);if(!pointers.size)releaseControls();claim(event);}
 canvas.addEventListener('pointerup',end,{capture:true,passive:false});canvas.addEventListener('pointercancel',end,{capture:true,passive:false});
 canvas.addEventListener('lostpointercapture',event=>{if(pointers.delete(event.pointerId)){previous=sample();if(!pointers.size)releaseControls();}},{capture:true});
 lifecycleTarget.addEventListener?.('blur',cancel);
 return{cancel,activePointers:()=>pointers.size,getDiagnostics:()=>({touchStarts,touchMoves})};
}
