import {createSonicSprites,SONIC_FRAMES,PREVIEWS} from './sprites.js?v=0.13.0';
const $=id=>document.getElementById(id);
function canvasSprite(s){const c=document.createElement('canvas');c.width=s.width;c.height=s.height;c.getContext('2d').putImageData(new ImageData(s.rgba,s.width,s.height),0,0);return c;}
function blob(c){return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('Não foi possível gerar PNG.')),'image/png'));}
function download(data,name){const url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
// Uncompressed ZIP, CRC32 and UTF-8 filenames. No network dependency.
export function zipStore(files){const enc=new TextEncoder(),chunks=[],central=[];let offset=0;
 const u16=(v,p,n)=>v.setUint16(p,n,true),u32=(v,p,n)=>v.setUint32(p,n,true);
 for(const {name,data}of files){const n=enc.encode(name);let crc=0xffffffff;for(const b of data){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}crc=(crc^0xffffffff)>>>0;
  const h=new Uint8Array(30+n.length),v=new DataView(h.buffer);u32(v,0,0x04034b50);u16(v,4,20);u16(v,6,0x800);u32(v,14,crc);u32(v,18,data.length);u32(v,22,data.length);u16(v,26,n.length);h.set(n,30);chunks.push(h,data);
  const c=new Uint8Array(46+n.length),cv=new DataView(c.buffer);u32(cv,0,0x02014b50);u16(cv,4,20);u16(cv,6,20);u16(cv,8,0x800);u32(cv,16,crc);u32(cv,20,data.length);u32(cv,24,data.length);u16(cv,28,n.length);u32(cv,42,offset);c.set(n,46);central.push(c);offset+=h.length+data.length;
 }
 const size=central.reduce((s,c)=>s+c.length,0),end=new Uint8Array(22),ev=new DataView(end.buffer);u32(ev,0,0x06054b50);u16(ev,8,files.length);u16(ev,10,files.length);u32(ev,12,size);u32(ev,16,offset);return new Blob([...chunks,...central,end],{type:'application/zip'});
}
export class SpriteViewer{
 constructor(bytes){this.get=createSonicSprites(bytes);this.frame=1;this.playing=false;this.clock=0;this.listeners=[];this.canvases=new Map();this.busy=false;this.alive=true;
  const on=(id,event,fn)=>{const el=$(id);el.addEventListener(event,fn);this.listeners.push(()=>el.removeEventListener(event,fn));};
  for(const id of ['spriteFrame','spriteSequence','spritePlay','spritePNG','spriteSheet','spriteJSON','spriteZIP'])$(id).disabled=false;
  on('spriteFrame','input',()=>{this.stop();this.frame=Number($('spriteFrame').value);this.draw();});
  on('spriteSequence','change',()=>{this.clock=0;this.frame=PREVIEWS[$('spriteSequence').value][0];this.draw();});
  on('spritePlay','click',()=>{this.playing=!this.playing;this.clock=0;$('spritePlay').textContent=this.playing?'Pausar prévia':'Animar prévia';});
  for(const [id,kind]of [['spritePNG','png'],['spriteSheet','sheet'],['spriteJSON','json'],['spriteZIP','zip']])on(id,'click',()=>this.export(kind));this.draw();
 }
 stop(){this.playing=false;$('spritePlay').textContent='Animar prévia';}
 image(frame){if(!this.canvases.has(frame))this.canvases.set(frame,canvasSprite(this.get(frame)));return this.canvases.get(frame);}
 update(time){if(!this.playing)return;if(!this.clock)this.clock=time;const seq=PREVIEWS[$('spriteSequence').value],frame=seq[Math.floor((time-this.clock)/120)%seq.length];if(frame!==this.frame){this.frame=frame;this.draw();}}
 draw(){const s=this.get(this.frame),c=$('spritePreview'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=false;const scale=4;ctx.drawImage(this.image(this.frame),128-s.originX*scale,128-s.originY*scale,s.width*scale,s.height*scale);$('spriteFrame').value=this.frame;$('spriteInfo').textContent=`Quadro ${this.frame} / 87 · ${s.width}×${s.height} px · origem ${s.originX}, ${s.originY}`;}
 sheet(){const cell=96,cols=8,c=document.createElement('canvas');c.width=cols*cell;c.height=Math.ceil(SONIC_FRAMES/cols)*cell;const ctx=c.getContext('2d'),frames=[];
  for(let i=0;i<SONIC_FRAMES;i++){const s=this.get(i),x=(i%cols)*cell+48-s.originX,y=Math.floor(i/cols)*cell+48-s.originY;ctx.drawImage(this.image(i),x,y);frames.push({id:i,x,y,width:s.width,height:s.height,originX:s.originX,originY:s.originY});}
  return {canvas:c,metadata:{version:1,image:'sonic-spritesheet.png',width:c.width,height:c.height,cell,columns:cols,transparent:true,source:'User supplied Sonic 1 REV00 ROM; mappings 0x211e2, DPLC 0x217fe, art 0x21afe, palette 0x2388',previews:PREVIEWS,previewTimingMs:120,previewTimingNote:'Fixed timing for inspection, not original animation scripts',frames}};
 }
 async export(kind){if(this.busy)return;this.busy=true;$('spriteExportStatus').textContent='Preparando extração local…';try{
   if(kind==='png')download(await blob(this.image(this.frame)),`sonic-${String(this.frame).padStart(2,'0')}.png`);
   else{const {canvas,metadata}=this.sheet(),json=JSON.stringify(metadata,null,2);
    if(kind==='sheet')download(await blob(canvas),'sonic-spritesheet.png');
    else if(kind==='json')download(new Blob([json],{type:'application/json'}),'sonic-spritesheet.json');
    else{const files=[{name:'sonic-spritesheet.png',data:new Uint8Array(await (await blob(canvas)).arrayBuffer())},{name:'sonic-spritesheet.json',data:new TextEncoder().encode(json)}];
     for(let i=0;i<SONIC_FRAMES;i++)files.push({name:`frames/sonic-${String(i).padStart(2,'0')}.png`,data:new Uint8Array(await (await blob(this.image(i))).arrayBuffer())});
     if(this.alive)download(zipStore(files),'sonic-sprites.zip');
    }
   }if(this.alive)$('spriteExportStatus').textContent='Extração concluída. Confira os downloads do navegador.';
  }catch(e){if(this.alive)$('spriteExportStatus').textContent=e.message;}finally{this.busy=false;}
 }
 destroy(){this.alive=false;this.stop();for(const fn of this.listeners)fn();for(const id of ['spriteFrame','spriteSequence','spritePlay','spritePNG','spriteSheet','spriteJSON','spriteZIP'])$(id).disabled=true;$('spritePreview').getContext('2d').clearRect(0,0,256,256);$('spriteInfo').textContent='Carregue sua ROM para inspecionar os 88 quadros.';$('spriteExportStatus').textContent='';}
}
