// These operations affect placed instances only. Furniture catalog definitions are never changed.
export const normalizeAngle=value=>((value%360)+360)%360;
export function rotatePlaced(items,id,angle){const item=items.find(i=>i.id===id);if(!item||!Number.isFinite(angle))return null;item.angle=normalizeAngle(angle);return item;}
export function copyPlaced(items,id,makeId){const item=items.find(i=>i.id===id);if(!item)return null;const copy={...item,id:makeId(),x:item.x+.2,z:item.z+.2};items.push(copy);return copy;}
export function removePlaced(items,id){return items.filter(i=>i.id!==id);}
