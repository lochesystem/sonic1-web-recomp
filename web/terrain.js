import {nemesis,enigma,kosinski} from './codecs.js?v=0.14.0';
export const GHZ=Object.freeze({layout:0x68c7e,background:0x68f62,blocks:0x3bcf2,chunks:0x3f09a,art1:0x3c692,art2:0x3dcf2,palette:0x23a8,sonicPalette:0x2388,cycle:0x1b86,collision:0x64a00,angles:0x62900,heights:0x62a00,widths:0x63a00});
const mod=(v,n)=>((v%n)+n)%n;
const signed8=n=>(n<<24)>>24;
export function ghzScroll(cameraX,cameraY,row){
  const sourceY=row+38-((cameraY&2047)>>5);
  const hills=cameraX>>1;
  const waterStep=Math.trunc((cameraX-512-hills)*256/104)*256;
  const scroll=sourceY<112?Math.floor(cameraX*3/8):sourceY<152?hills:hills+Math.floor(waterStep*(sourceY-152)/65536);
  return {sourceY,scroll};
}
export function createTerrain(bytes,{act=0}={}){
  const layout=[GHZ.layout,0x68d74,0x68e40][act]??GHZ.layout;
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),blocks=enigma(bytes,GHZ.blocks),chunks=kosinski(bytes,GHZ.chunks),cv=new DataView(chunks.buffer);
  const vram=new Uint8Array(65536);vram.set(nemesis(bytes,GHZ.art1));vram.set(nemesis(bytes,GHZ.art2),0x1cd*32);
  const palette=[];for(let i=0;i<16;i++)palette.push(view.getUint16(GHZ.sonicPalette+i*2,false));for(let i=0;i<48;i++)palette.push(view.getUint16(GHZ.palette+i*2,false));
  const palettes=Array.from({length:4},(_,step)=>{const colors=palette.slice();for(let i=0;i<4;i++)colors[40+i]=view.getUint16(GHZ.cycle+step*8+i*2,false);return colors.map(w=>[1,5,9].map(s=>Math.round(((w>>s)&7)*255/7)));});
  const width=bytes[layout]+1,height=bytes[layout+1]+1;
  function chunkAt(x,y,background=false){
    const at=background?GHZ.background:layout,w=bytes[at]+1,h=bytes[at+1]+1;
    const col=Math.floor((x&0x7fff)/256),row=Math.floor((y&0x7ff)/256);if(col>=w||row>=h)return 0;
    return bytes[at+2+row*w+col];
  }
  function blockAt(x,y,behind=false){
    let chunk=chunkAt(x,y);if(!chunk)return 0;
    if((chunk&128)&&behind){chunk=(chunk&127)+1;if(chunk===0x29)chunk=0x51;}
    const at=(((chunk&127)-1)&127)*512+((y&255)>>4)*32+((x&255)>>4)*2;
    return at+2<=chunks.length?cv.getUint16(at,false):0;
  }
  // Translation of FindFloor/FindFloor2 and FindWall/FindWall2, angle output included.
  function probe(x,y,{axis='floor',step=16,solidBit=axis==='floor'?13:14,eor=0,angle=3,behind=false}={}){
    x&=65535;y&=65535;let resultAngle=angle;
    function scan(px,py,secondary){
      const word=blockAt(px,py,behind),block=word&2047,local=(axis==='floor'?py:px)&15;
      const blank=()=>secondary?15-local:scan((px+(axis==='wall'?step:0))&65535,(py+(axis==='floor'?step:0))&65535,true)+16;
      if(!block||!(word&(1<<solidBit)))return blank();
      const id=bytes[GHZ.collision+block];if(!id)return blank();
      resultAngle=bytes[GHZ.angles+id];if(word&0x800)resultAngle=(-resultAngle)&255;if(word&0x1000)resultAngle=(-resultAngle-128)&255;
      let column=axis==='floor'?px:py;if(word&(axis==='floor'?0x800:0x1000))column=~column;
      let value=signed8(bytes[(axis==='floor'?GHZ.heights:GHZ.widths)+id*16+(column&15)]);
      if((word^eor)&(axis==='floor'?0x1000:0x800))value=-value;
      if(!value)return blank();
      if(value<0){if(value+local>=0)return blank();if(secondary)return ~local;}
      else if(secondary||value!==16)return 15-local-value;
      return scan((px-(axis==='wall'?step:0))&65535,(py-(axis==='floor'?step:0))&65535,true)-16;
    }
    const distance=scan(x,y,false);return {distance,angle:resultAngle};
  }
  const cache=new Map();
  function pixels(chunk){
    if(!chunk)return null;const id=(chunk-1)&127;if(cache.has(id))return cache.get(id);
    if(id*512+512>chunks.length)return null;
    const out=new Uint8Array(256*256);
    for(let by=0;by<16;by++)for(let bx=0;bx<16;bx++){
      const block=cv.getUint16(id*512+by*32+bx*2,false),index=block&1023;
      for(let y=0;y<16;y++)for(let x=0;x<16;x++){
        const sx=block&0x800?15-x:x,sy=block&0x1000?15-y:y;
        const word=blocks[index*4+(sy>>3)*2+(sx>>3)]||0;
        const tx=word&0x800?7-(sx&7):sx&7,ty=word&0x1000?7-(sy&7):sy&7;
        const packed=vram[(word&2047)*32+ty*4+(tx>>1)],p=tx&1?packed&15:packed>>4;
        if(p)out[(by*16+y)*256+bx*16+x]=p+((word>>13)&3)*16+((word>>15)*64);
      }
    }
    cache.set(id,out);return out;
  }
  function sample(x,y,background){const data=pixels(chunkAt(x,y,background));return data?data[mod(y,256)*256+mod(x,256)]:0;}
  function render(cameraX,cameraY,tick=0){
    cameraX=Math.floor(cameraX);cameraY=Math.floor(cameraY);
    const colors=palettes[Math.floor(tick/6)%4],rgba=new Uint8ClampedArray(320*224*4),front=new Uint8ClampedArray(rgba.length),bgY=38-((cameraY&2047)>>5);
    for(let y=0;y<224;y++){
      const {sourceY,scroll}=ghzScroll(cameraX,cameraY,y);
      for(let x=0;x<320;x++){
        const bg=sample(x+scroll,sourceY,true),fg=sample(x+cameraX,y+cameraY,false),at=(y*320+x)*4;
        const chosen=fg&&(!(bg&64)||(fg&64))?fg:bg;
        rgba.set(colors[chosen?chosen&63:32],at);rgba[at+3]=255;
        if(chosen&64)front.set(rgba.subarray(at,at+4),at);
      }
    }
    return {rgba,front};
  }
  return {act:act+1,layout,probe,blockAt,chunkAt,render,width:width*256,height:height*256,chunks,blocks,vram};
}
