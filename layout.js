// Metres; origin at the entrance-side inner left corner.
// These are the user's requested starting positions, separate from saved edits.
export const LAYOUT_REVISION = 15;
export const UNIT = {tower:'1A',floor:5,flat:'B',floorToFloor:3.15,planWidth:4.575,orientation:'user-original'};
// The user's FIRST supplied floor plan is authoritative: living left, bedroom right.
export const planX = x => x;
export const LIVING = {width: 2.35, doorBalconyEdge: 3.4, balconyThreshold: 5.275};
// Fixed built-in next to the entrance and kitchen sink. Size is photo-estimated.
// Door width follows z (the kitchen run); depth follows x (towards the hall).
export const ENTRY_CABINET = {name:'厨房入户侧通高柜',width:.65,depth:.60,height:2.25,x:2.05,z:.43,splitHeight:1.13,estimated:true};
// Original plan dimensions (mm): 1195 + 943 = 2138; common depth 1590.5.
// The 610mm A/C platform is a separate, non-walkable service area.
export const OUTDOOR = {
  balconyWidth:1.195,utilityWidth:.943,depth:1.5905,startZ:5.375,
  get combinedWidth(){return this.balconyWidth+this.utilityWidth;},
  get endZ(){return this.startZ+this.depth;},
  acWidth:.610,acDepth:1.2905,acSetback:.300
};
const designItems = [
  {id:'user-nissedal',type:'mirror',name:'NISSEDAL 黑框镜',w:.40,d:.025,h:1.5,color:'#1c2020',angle:270,x:.04,z:.90},
  {id:'user-lamp-stand',type:'lampStand',name:'白色橙底灯架 · 高1.6m',w:.32,d:.24,h:1.6,color:'#e7e8df',angle:270,x:.14,z:1.40},
  {id:'user-grey-cart',type:'foldingCart',name:'灰色折叠推车',w:.43,d:.395,h:.46,color:'#8b8e8d',angle:270,x:.2175,z:2.01},
  {id:'user-bjorkasen',type:'laptopStand',name:'IKEA BJÖRKÅSEN 电脑桌',w:.46,d:.35,h:.65,color:'#b5ae9e',angle:90,x:1.36,z:4.00},
  {id:'user-grey-mattress',type:'mattress',name:'灰色床垫 · 1.5 × 2m',w:1.5,d:2,h:.26,color:'#8c9093',angle:90,x:3.575,z:4.505},
  {id:'user-blue-rug',type:'rug',name:'蓝色地毯 · 门边铺至阳台',w:2.35,d:1.825,h:.012,color:'#163d72',angle:0,x:1.175,z:4.3125},
  {id:'user-leather-sofa',type:'lounge',name:'我的黑色真皮沙发',w:1.15,d:1.01,h:.94,color:'#171b1c',angle:270,x:.545,z:4.00},
  {id:'user-kallax',type:'kallax',name:'IKEA KALLAX · 横放四列两层',w:1.465,d:.39,h:.765,color:'#292723',angle:90,x:2.135,z:4.1525},
  {id:'user-mackapar',type:'mackapar',name:'IKEA MACKAPÄR 衣架鞋储物单元',w:.78,d:.32,h:2,color:'#eeeeea',angle:270,x:.18,z:3.0125},
  {id:'user-balcony-cabinet',type:'coveredCabinet',name:'阳台白色布罩柜',w:.74,d:.51,h:1.49,color:'#eeeee7',angle:90,x:1.843,z:6.48},
  {id:'user-hyllis',type:'hyllis',name:'IKEA HYLLIS 三层置物架',w:.60,d:.27,h:.74,color:'#b6bdbb',angle:270,x:.155,z:4.905},
  {id:'user-christmas-tree',type:'tree',name:'我的红盆松树 · 估算尺寸',w:.45,d:.45,h:.95,color:'#304837',angle:0,x:.60,z:4.965}
];
// Unit label does not override the user-confirmed floor-plan orientation.
export const STARTING_ITEMS = designItems.map(item=>({...item}));

export function footprintDimensions(item){
 // Account separately for the photo-estimated cup holder outside the stand's stated main width.
 return item.type==='laptopStand'?{w:item.w*(.535/.46),d:item.d,offset:item.w*(.0375/.46)}:{w:item.w,d:item.d,offset:0};
}
export function itemBounds(item) {
 const angle=item.angle*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle),foot=footprintDimensions(item);
 const dx=Math.abs(c)*foot.w/2+Math.abs(s)*foot.d/2,dz=Math.abs(s)*foot.w/2+Math.abs(c)*foot.d/2;
 const x=item.x+foot.offset*c,z=item.z+foot.offset*s;
 return {left:x-dx,right:x+dx,back:z-dz,front:z+dz};
}

export function startingLayoutMetrics() {
  const cabinet=itemBounds(STARTING_ITEMS.find(i=>i.type==='kallax'));
  const sofa=itemBounds(STARTING_ITEMS.find(i=>i.type==='lounge'));
  const tree=itemBounds(STARTING_ITEMS.find(i=>i.type==='tree'));
  const rug=itemBounds(STARTING_ITEMS.find(i=>i.type==='rug'));
  return {cabinet,sofa,tree,rug,treeBay:LIVING.balconyThreshold-cabinet.front,clearBetweenFurniture:cabinet.left-sofa.right};
}

// Correct only unchanged starting placements; preserve user-edited positions on existing saves.
export function migrateWindowStepLayout(data){
 let changed=false;
 const corrections=[['user-leather-sofa',.545,4.04,270],['user-bjorkasen',1.36,4.04,90],['user-hyllis',.155,4.945,270],['user-blue-rug',1.175,4.3375,0]];
 for(const [id,x,z,angle]of corrections){const item=data.find(i=>i.id===id),next=STARTING_ITEMS.find(i=>i.id===id);if(!item||Math.abs(item.x-x)>.001||Math.abs(item.z-z)>.001||item.angle!==angle)continue;if(id==='user-blue-rug'&&(Math.abs(item.d-1.875)>.001||Math.abs(item.w-2.35)>.001))continue;item.x=next.x;item.z=next.z;if(item.type==='rug')item.d=next.d;changed=true;}
 return changed;
}
