// Original mappings + DPLC; assets exist only in the user's ROM.
export const SONIC_FRAMES=88;
export function palette(bytes,offset){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);return Array.from({length:16},(_,i)=>[1,5,9].map(s=>Math.round(((v.getUint16(offset+i*2)>>s)&7)*255/7)));}
export function mapping(bytes,base,frame){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),at=base+v.getUint16(base+frame*2);return Array.from({length:bytes[at]},(_,i)=>{const p=at+1+i*5,size=bytes[p+1];return {x:v.getInt8(p+4),y:v.getInt8(p),w:((size>>2)&3)+1,h:(size&3)+1,tile:v.getUint16(p+2)};});}
export function rasterSprite(tiles,pieces,colors){
  const left=Math.min(0,...pieces.map(p=>p.x)),top=Math.min(0,...pieces.map(p=>p.y)),right=Math.max(1,...pieces.map(p=>p.x+p.w*8)),bottom=Math.max(1,...pieces.map(p=>p.y+p.h*8));
  const width=right-left,height=bottom-top,rgba=new Uint8ClampedArray(width*height*4);
  // Earlier mapping entries have sprite priority.
  for(const p of [...pieces].reverse())for(let y=0;y<p.h*8;y++)for(let x=0;x<p.w*8;x++){
    const sx=p.tile&0x800?p.w*8-1-x:x,sy=p.tile&0x1000?p.h*8-1-y:y,tile=(p.tile&2047)+(sx>>3)*p.h+(sy>>3),packed=tiles[tile*32+(sy&7)*4+((sx&7)>>1)]||0,pixel=sx&1?packed&15:packed>>4;
    if(pixel)rgba.set([...colors[(colors.length>16?((p.tile>>13)&3)*16:0)+pixel],255],((p.y+y-top)*width+p.x+x-left)*4);
  }
  return {width,height,originX:-left,originY:-top,rgba};
}
export function createSonicSprites(bytes,{colors:customColors}={}){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),colors=customColors??palette(bytes,0x2388),cache=new Map();return frame=>{
  if(!Number.isInteger(frame)||frame<0||frame>=SONIC_FRAMES)throw new Error('Quadro fora do intervalo 0–87.');if(cache.has(frame))return cache.get(frame);
  const plc=0x217fe+v.getUint16(0x217fe+frame*2),tiles=[];
  for(let i=0;i<bytes[plc];i++){const code=v.getUint16(plc+1+i*2),at=0x21afe+(code&4095)*32,count=((code>>12)+1)*32;tiles.push(...bytes.slice(at,at+count));}
  const result=rasterSprite(tiles,mapping(bytes,0x211e2,frame),colors);cache.set(frame,result);return result;
};}
export const PREVIEWS={parado:[1,2,3,4,3,2],andando:[6,7,8,9,10,11],correndo:[30,31,32,33],pulando:[46,47,48,49,50],freando:[55,56],equilibrando:[58,59],ferido:[85],todos:Array.from({length:88},(_,i)=>i)};
