import {normalizeAngle} from './placed-actions.js';
import {ORIENTATIONS,canReorient} from './furniture-orientation.js?v=3';
export function readLayoutDocument(input,{types,makeId,unit}){
 if(input.version!==1||!Array.isArray(input.data)||input.data.length>200)throw Error('方案格式不正确');
 const legacy=input.layoutRevision===4,seen=new Set();
 const data=input.data.map(o=>{
  if(!types[o.type]||typeof o.name!=='string'||!/^#[a-f0-9]{6}$/i.test(o.color)||!['w','d','h','x','z','angle'].every(k=>typeof o[k]==='number'&&Number.isFinite(o[k]))||o.w<.01||o.w>4||o.d<.01||o.d>4||o.h<.01||o.h>3||o.x<-.5||o.x>8||o.z<-.5||o.z>8)throw Error('方案含无效家具尺寸');
  const id=typeof o.id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(o.id)&&!seen.has(o.id)?o.id:makeId();seen.add(id);
  const item={id,type:o.type,name:o.name.slice(0,36),w:o.w,d:o.d,h:o.h,x:legacy?unit.planWidth-o.x:o.x,z:o.z,angle:normalizeAngle(legacy?-o.angle:o.angle),color:o.color};if(o.orientation!==undefined){if(!ORIENTATIONS.includes(o.orientation))throw Error('摆放方向无效');if(o.orientation!=='upright'){if(!canReorient(item))throw Error('这件家具不支持翻转');item.orientation=o.orientation;}}if(typeof o.supportId==='string'&&o.supportId)item.supportId=o.supportId;return item;
 });
 for(const item of data){const seenSupport=new Set([item.id]);let current=item;while(current.supportId){const base=data.find(i=>i.id===current.supportId);if(!base||seenSupport.has(base.id))throw Error('叠放关系无效');seenSupport.add(base.id);current=base;}}
 return{data,floorTone:['reference','grey','oak','walnut'].includes(input.floorTone)?input.floorTone:'reference',height:Number.isFinite(input.height)&&input.height>=2.3&&input.height<=3.3?input.height:2.7};
}
