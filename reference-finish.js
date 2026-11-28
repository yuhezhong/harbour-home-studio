import * as THREE from './vendor/three.module.js';

// Matched visually to the user's latest interior photo; photographic lighting is not a measured paint code.
export const REFERENCE_FINISH={
 name:'照片参考 · 浅灰米色木纹',
 floorPalette:['#85817c','#908b85','#8a8680','#969089'],
 panelColor:'#aaa098',panelEdge:'#9f958d',estimatedFromPhoto:true
};
export function panelWoodGrain(){
 const c=document.createElement('canvas');c.width=256;c.height=1024;const ctx=c.getContext('2d');
 ctx.fillStyle='#f4f2ee';ctx.fillRect(0,0,c.width,c.height);
 let seed=710;const random=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
 for(let i=0;i<420;i++){
  const x=random()*256,bend=random()*6-3;ctx.lineWidth=.4+random()*.7;ctx.strokeStyle=`rgba(105,91,80,${.012+random()*.05})`;
  ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+bend,340,x-bend*.6,720,x+random()*2-1,1024);ctx.stroke();
 }
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;return map;
}
