import{nemesis}from'./codecs.js?v=0.13.0';import{mapping,palette,rasterSprite}from'./sprites.js?v=0.13.0';
export const RING_ROM=Object.freeze({objects:0x6b096,spacing:0x9b3e,mapping:0x9f92,art:0x39564});
export function readRings(bytes,end=1024,layout=RING_ROM.objects){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),out=[];
 for(let at=layout;at+6<=bytes.length;at+=6){const x=v.getUint16(at);if(x===65535)break;if((bytes[at+4]&127)!==0x25)continue;const y=v.getUint16(at+2)&4095,sub=bytes[at+5],count=Math.min(sub&7,6)+1,spacing=RING_ROM.spacing+(sub>>4)*2,dx=v.getInt8(spacing),dy=v.getInt8(spacing+1);
  for(let i=0;i<count;i++){const rx=x+dx*i;if(rx>=0&&rx<end)out.push({id:`${at.toString(16)}-${i}`,x:rx,y:y+dy*i,collected:false,spark:0});}
 }return out;
}
export function newRingSession(bytes,end=1024,layout=RING_ROM.objects){return {rings:readRings(bytes,end,layout),count:0,ticks:0};}
export function stepRings(session,p){if(!p.reachedEnd)session.ticks++;
 for(const r of session.rings){if(r.collected){if(r.spark)r.spark--;continue;}const x=Math.floor(p.x/256),y=Math.floor(p.y/256),height=p.grounded?19:14;
  const visible=r.x+8>=p.cameraX&&r.x-8<p.cameraX+320&&r.y+8>=p.cameraY&&r.y-8<p.cameraY+224;
  if((p.invulnerable||0)<90&&visible&&Math.abs(r.x-x)<=14&&Math.abs(r.y-y)<=height-3+6){r.collected=true;r.spark=24;session.count++;}
 }
}
export function createRingSprites(bytes){const tiles=nemesis(bytes,RING_ROM.art),colors=palette(bytes,0x23a8);return Array.from({length:8},(_,frame)=>rasterSprite(tiles,mapping(bytes,RING_ROM.mapping,frame),colors));}
export function blitSprite(image,s,cx,cy,flip=false,flipY=false){for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){
 const at=(y*s.width+x)*4;if(!s.rgba[at+3])continue;const px=cx+(flip?s.originX-x-1:x-s.originX),py=cy+(flipY?s.originY-y-1:y-s.originY);if(px>=0&&px<320&&py>=0&&py<224)image.set(s.rgba.subarray(at,at+4),(py*320+px)*4);
}}
export function formatTime(ticks){const seconds=Math.floor(ticks/60);return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;}
