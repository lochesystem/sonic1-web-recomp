import {createSonicSprites,palette} from './sprites.js?v=0.11.2';

// Only Sonic's four blue palette entries change. Whites, skin, gloves and shoes
// retain their ROM colors. These are visual-study palettes, not Sonic 2 assets.
export const SUPER_RAMPS=Object.freeze([
 [[146,109,0],[219,182,0],[255,219,36],[255,255,146]],
 [[182,146,0],[255,219,36],[255,255,109],[255,255,219]],
 [[219,182,36],[255,255,109],[255,255,219],[255,255,255]],
]);
export function superPalette(bytes,level=12,phase=0){
 const colors=palette(bytes,0x2388),ramp=SUPER_RAMPS[phase%SUPER_RAMPS.length],mix=Math.max(0,Math.min(12,level))/12;
 for(let i=0;i<4;i++)colors[i+2]=colors[i+2].map((v,c)=>Math.round(v+(ramp[i][c]-v)*mix));
 return colors;
}
export function createSuperSprites(bytes){
 const caches=new Map();
 return (frame,level=12,phase=0)=>{
  const key=Math.max(0,Math.min(12,Math.round(level)))+':'+phase%3;
  if(!caches.has(key))caches.set(key,createSonicSprites(bytes,{colors:superPalette(bytes,Number(key.split(':')[0]),phase)}));
  return caches.get(key)(frame);
 };
}
export function drawSuperAura(pixels,p,cx,cy,level=12,flash=0){
 if(level<=0||p.dead)return;
 const t=p.ticks,put=(x,y,color,alpha=1)=>{x=Math.round(x);y=Math.round(y);if(x<0||x>=320||y<0||y>=224)return;const at=(y*320+x)*4;for(let c=0;c<3;c++)pixels[at+c]=Math.round(pixels[at+c]*(1-alpha)+color[c]*alpha);pixels[at+3]=255;};
 const strength=level/12;
 for(let i=0;i<6;i++){
  const angle=t*.045+i*Math.PI/3,radius=22+(i%3)*4,x=cx+Math.cos(angle)*radius,y=cy+Math.sin(angle)*radius*.8-3;
  const bright=(t+i*7)%36<20;if(!bright)continue;
  put(x,y,[255,255,219],strength);for(const d of [-1,1]){put(x+d,y,[255,219,36],strength*.8);put(x,y+d,[255,219,36],strength*.8);}
 }
 if(flash>0){const radius=12+(36-flash)*1.5;for(let a=0;a<Math.PI*2;a+=.07)put(cx+Math.cos(a)*radius,cy+Math.sin(a)*radius,[255,255,219],Math.min(.85,flash/24));}
}
