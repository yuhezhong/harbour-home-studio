import * as THREE from './vendor/three.module.js';
import {isFloorTextile} from './furniture-kinds.js';
export const ORIENTATIONS=['upright','side','back','inverted'];
export const orientationOf=item=>item.orientation||'upright';
// These models have extra parts outside their stated body size, or are floor textiles.
export const canReorient=item=>!isFloorTextile(item)&&!['foldingCart','laptopStand'].includes(item.type);
// Saved dimensions describe the current occupied width/depth/height.
// Axis swaps retain the original physical size rather than stretching the model.
export function naturalDimensions(item){
 if(orientationOf(item)==='side')return{w:item.h,d:item.d,h:item.w};
 if(orientationOf(item)==='back')return{w:item.w,d:item.h,h:item.d};
 return{w:item.w,d:item.d,h:item.h};
}
export function withOrientation(item,orientation){
 if(!ORIENTATIONS.includes(orientation))throw Error('摆放方向无效');
 if(orientation!=='upright'&&!canReorient(item))throw Error('这件家具暂不支持翻转');
 const n=naturalDimensions(item),next={...item};
 Object.assign(next,orientation==='side'?{w:n.h,d:n.d,h:n.w}:orientation==='back'?{w:n.w,d:n.h,h:n.d}:n);
 if(orientation==='upright')delete next.orientation;else next.orientation=orientation;
 return next;
}
export function orientModel(model,item){
 if(orientationOf(item)==='upright')return model;
 const pivot=new THREE.Group();pivot.add(model);
 // Rotate the complete scaled model, including its normal ground offset.
 const pose=orientationOf(item);
 if(pose==='inverted')pivot.rotation.z=Math.PI;
 else pivot.rotation[pose==='side'?'z':'x']=Math.PI/2;
 pivot.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(pivot),center=box.getCenter(new THREE.Vector3());
 const root=new THREE.Group();root.add(pivot);pivot.position.set(-center.x,-box.min.y,-center.z);
 return root;
}
