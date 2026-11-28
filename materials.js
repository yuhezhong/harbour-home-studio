import * as THREE from './vendor/three.module.js';

function texture(canvas,repeat=1){const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=4;return t;}
export function leatherGrain(){const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d'),img=ctx.createImageData(512,512);let seed=83;for(let i=0;i<img.data.length;i+=4){seed=(seed*16807)%2147483647;const v=119+seed%36;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255;}ctx.putImageData(img,0,0);ctx.lineWidth=.6;for(let i=0;i<900;i++){seed=(seed*16807)%2147483647;const x=seed%512;seed=(seed*16807)%2147483647;const y=seed%512;ctx.strokeStyle='rgba(45,45,45,.18)';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+4,y+2,x+7,y+8);ctx.stroke();}return texture(c,3);}
export function darkWoodGrain(){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#dad5ce';ctx.fillRect(0,0,256,256);for(let i=0;i<350;i++){const x=(i*73)%256;ctx.strokeStyle=`rgba(68,48,33,${.012+(i%8)*.006})`;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+3,80,x-4,170,x+1,256);ctx.stroke();}return texture(c,2);}

// Neutral walnut grain modulation: the cabinet tint supplies the brown, avoiding
// the old beige-on-brown multiplication that washed the veneer toward grey.
export function eketWalnutGrain(){
 const c=document.createElement('canvas');c.width=256;c.height=512;
 const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height);let seed=129;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  seed=(seed*16807)%2147483647;
  const u=x+1.8*Math.sin(y*.012)+.65*Math.sin(y*.039+x*.027);
  const broad=Math.sin(u*.12+Math.sin(u*.031)*1.7),fine=Math.sin(u*1.13+Math.sin(y*.017)*.7);
  const pores=Math.pow(Math.max(0,Math.sin(u*2.37+y*.003)),14);
  const v=Math.round(235+8*broad+3*fine-9*pores+(seed/2147483647-.5)*3),i=(y*c.width+x)*4;
  img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255;
 }
 ctx.putImageData(img,0,0);const t=texture(c,1);t.colorSpace=THREE.SRGBColorSpace;return t;
}

// Broad patina and varying polish stay visible at normal room viewing distances.
export function vintageLeatherMaps(){
 const size=256,diffuse=new Uint8Array(size*size*4),rough=new Uint8Array(size*size*4);let seed=452;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  seed=seed*16807%2147483647;const n=seed/2147483647;
  const patch=(Math.sin(x*.037+Math.sin(y*.024)*1.7)+Math.sin(y*.051+x*.014))*.5;
  const crease=Math.pow(Math.max(0,Math.sin(x*.21+Math.sin(y*.071)*2)),14);
  const value=Math.round(224+patch*16-crease*18+(n-.5)*7),r=Math.round(174+patch*36+crease*30),i=(y*size+x)*4;
  diffuse[i]=diffuse[i+1]=diffuse[i+2]=value;diffuse[i+3]=255;rough[i]=rough[i+1]=rough[i+2]=r;rough[i+3]=255;
 }
 function map(data,color=false){const t=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);if(color)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;}
 return{map:map(diffuse,true),roughnessMap:map(rough)};
}
