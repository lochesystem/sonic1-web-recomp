import {nemesis,enigma,kosinski} from './codecs.js?v=0.11.2';
// Qualified REV00 addresses, checked against the original cartridge and disassembly.
export const TITLE=Object.freeze({palette:0x2288,foreground:0x1e26e,sonic:0x1f27a,tm:0x20c48,map:0x1e15a,ghz:0x3c692,blocks:0x3bcf2,chunks:0x3f09a,layout:0x68f62,sonicMaps:0xa888,psbMaps:0xa7c4,waterCycle:0x1b66});
const mod=(n,d)=>((n%d)+d)%d;
export function titleState(tick){
  tick=Math.max(0,Math.floor(tick));
  // TitleSonic: 30-tick delay, 9 steps of -8px, then AnimateSprite delay=7.
  const rise=Math.max(0,Math.min(9,tick-29));
  const animationStep=Math.max(0,Math.floor((tick-38)/8));
  const frame=animationStep<8?animationStep:6+((animationStep-8)&1);
  return {visible:tick>=29,y:94-rise*8,frame,water:Math.floor(tick/6)%4};
}
export function createTitle(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),vram=new Uint8Array(65536);
  const load=(source,tile)=>{const data=nemesis(bytes,source);if(tile*32+data.length>65536)throw new Error('VRAM excedida.');vram.set(data,tile*32);return data.length;};
  load(TITLE.foreground,0x200);load(TITLE.sonic,0x300);load(TITLE.tm,0x510);load(TITLE.ghz,0);
  const fg=enigma(bytes,TITLE.map),blocks=enigma(bytes,TITLE.blocks),chunks=kosinski(bytes,TITLE.chunks);
  if(fg.length!==34*22)throw new Error('Mapa da tela inicial inesperado.');
  const cv=new DataView(chunks.buffer,chunks.byteOffset,chunks.byteLength);
  const palette=Array.from({length:64},(_,i)=>view.getUint16(TITLE.palette+i*2,false));
  const palettes=Array.from({length:4},(_,step)=>{
    const colors=palette.slice();for(let i=0;i<4;i++)colors[40+i]=view.getUint16(TITLE.waterCycle+step*8+i*2,false);
    return colors.map(w=>[((w>>1)&7),((w>>5)&7),((w>>9)&7)].map(c=>Math.round(c*255/7)));
  });
  const pixel=(word,x,y)=>{
    if(word&0x800)x=7-x;if(word&0x1000)y=7-y;
    const value=vram[(word&0x7ff)*32+y*4+(x>>1)];return x&1?value&15:value>>4;
  };
  const sampleBG=(worldX,worldY)=>{
    const col=Math.floor(mod(worldX,16384)/256),row=Math.floor(mod(worldY,2048)/256);
    const width=bytes[TITLE.layout]+1,height=bytes[TITLE.layout+1]+1;
    if(col>=width||row>=height)return [0,0];
    const chunk=bytes[TITLE.layout+2+row*width+col];if(!chunk)return [0,0];
    const localX=mod(worldX,256),localY=mod(worldY,256);
    const address=(((chunk-1)&127)*512+Math.floor(localY/16)*32+Math.floor(localX/16)*2);
    if(address+2>chunks.length)throw new Error('Chunk fora dos dados descompactados.');
    const block=cv.getUint16(address,false);let bx=localX&15,by=localY&15;
    if(block&0x800)bx=15-bx;if(block&0x1000)by=15-by;
    const word=blocks[(block&1023)*4+(by>>3)*2+(bx>>3)];
    return [word,pixel(word,bx&7,by&7)];
  };
  const spritePieces=(table,frame)=>{
    const address=table+view.getInt16(table+frame*2,false),count=bytes[address];
    if(count>80)throw new Error('Quantidade de sprites inválida.');
    return Array.from({length:count},(_,i)=>{const p=address+1+i*5,size=bytes[p+1];return {x:view.getInt8(p+4),y:view.getInt8(p),w:((size>>2)&3)+1,h:(size&3)+1,word:view.getUint16(p+2,false)};});
  };
  const frames=Array.from({length:8},(_,i)=>spritePieces(TITLE.sonicMaps,i)),trademark=spritePieces(TITLE.psbMaps,3);
  // Cache background color indices/priority in a full 512px plane for parallax.
  const bg=new Uint8Array(512*256),bgPriority=new Uint8Array(bg.length);
  for(let y=0;y<256;y++)for(let x=0;x<512;x++){
    const [word,p]=sampleBG(x,y);if(p){bg[y*512+x]=((word>>13)&3)*16+p;bgPriority[y*512+x]=word>>>15;}
  }
  const foreground=new Uint8Array(320*224),fgPriority=new Uint8Array(foreground.length);
  // Original REV00 is shifted 8px left: copyTilemap to foreground+$206.
  for(let ty=0;ty<22;ty++)for(let tx=0;tx<34;tx++){
    const word=fg[ty*34+tx];for(let y=0;y<8;y++)for(let x=0;x<8;x++){
      const px=24+tx*8+x,py=32+ty*8+y,p=pixel(word,x,y);if(p&&px<320&&py<224){foreground[py*320+px]=((word>>13)&3)*16+p;fgPriority[py*320+px]=word>>>15;}
    }
  }
  return {background(tick=0){
    const colors=palettes[Math.floor(tick/6)%4],out=new Uint8ClampedArray(320*224*4);
    for(let y=0;y<224;y++)for(let x=0;x<320;x++){const color=bg[(y+12)*512+x]||32,i=(y*320+x)*4;out.set(colors[color],i);out[i+3]=255;}return out;
  },render(tick=120){
    const state=titleState(tick),colors=palettes[state.water],indices=new Uint8Array(320*224),priorities=new Uint8Array(indices.length);
    indices.fill(32);
    const bgY=12;
    for(let y=0;y<224;y++){
      for(let x=0;x<320;x++){
        const i=y*320+x,j=mod(y+bgY,256)*512+x,color=bg[j];
        if(color){indices[i]=color;priorities[i]=bgPriority[j]?3:0;}
        if(foreground[i]&&(!priorities[i]||fgPriority[i])){indices[i]=foreground[i];priorities[i]=fgPriority[i]?4:1;}
      }
    }
    const drawSprite=(pieces,originX,originY,base,clipBottom)=>{
      const occupied=new Uint8Array(320*224);
      for(const piece of pieces){
        const word=(piece.word+base)&65535,xf=word&0x800,yf=word&0x1000;
        for(let y=0;y<piece.h*8;y++)for(let x=0;x<piece.w*8;x++){
          const px=originX+piece.x+x,py=originY+piece.y+y;if(px<0||px>=320||py<0||py>=224||py>=clipBottom)continue;
          const sx=xf?piece.w*8-1-x:x,sy=yf?piece.h*8-1-y:y;
          const tile=((word&0x7ff)+(sx>>3)*piece.h+(sy>>3))&0x7ff;
          const packed=vram[tile*32+(sy&7)*4+((sx&7)>>1)],p=sx&1?packed&15:packed>>4,i=py*320+px;
          if(!p||occupied[i])continue;occupied[i]=1;
          if(priorities[i]<3||(word&0x8000)){indices[i]=((word>>13)&3)*16+p;priorities[i]=word&0x8000?5:2;}
        }
      }
    };
    drawSprite(trademark,240,120,0x2510,224);
    // Original PSBTM sprite-line limiter masks Sonic from line 104 downward.
    if(state.visible)drawSprite(frames[state.frame],112,state.y,0x2300,104);
    const rgba=new Uint8ClampedArray(indices.length*4);
    for(let i=0;i<indices.length;i++){rgba.set(colors[indices[i]],i*4);rgba[i*4+3]=255;}
    return {rgba,state};
  },stats:{foregroundWords:fg.length,blockWords:blocks.length,chunkBytes:chunks.length,sonicFrames:frames.length}};
}
