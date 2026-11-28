import * as THREE from './vendor/three.module.js';
import {Reflector} from './vendor/Reflector.js';
const rendering=new WeakSet();
// One reflection bounce, bounded render targets, no camera/furniture data changes.
export function createMirrorSurface(width,height){
 const mirror=new Reflector(new THREE.PlaneGeometry(width,height),{color:0x7f7f7f,textureWidth:512,textureHeight:512,multisample:0,clipBias:.003});
 mirror.name='live-mirror-surface';mirror.userData.dynamicMaterial=true;
 mirror.userData.keepInCloseView=true;mirror.castShadow=mirror.receiveShadow=false;
 const reflect=mirror.onBeforeRender;
 mirror.onBeforeRender=function(renderer,scene,camera,...args){
  if(rendering.has(renderer)||camera.isOrthographicCamera)return;
  rendering.add(renderer);
  try{reflect.call(this,renderer,scene,camera,...args);}finally{rendering.delete(renderer);}
 };
 return mirror;
}
