import { createTerrain } from './terrain.js';
import { calcSine } from './core.js';
// Initial GHZ section. Full loop adhesion and object platforms are not implemented.
export function groundSpeed(speed,direction){
  if(direction<0)return speed>0?(speed-128<0?-128:speed-128):Math.max(-1536,speed-12);
  if(direction>0)return speed<0?(speed+128>=0?128:speed+128):Math.min(1536,speed+12);
  return speed>0?Math.max(0,speed-12):Math.min(0,speed+12);
}
export const SECTION_END=1024;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function newPlayer(){return {x:80*256,y:944*256,vx:0,vy:0,inertia:0,angle:0,grounded:true,facing:1,wasJump:false,ticks:0,cameraX:0,cameraY:808,reachedEnd:false};}
export function stepTerrainPlayer(p,input,world,rom){
  if(p.grounded){
    const slope=calcSine(rom,p.angle).sine;
    if(p.inertia&&((p.angle+96)&255)<192)p.inertia+=(slope*32)>>8;
    if(input.left)p.inertia=groundSpeed(p.inertia,-1);if(input.right)p.inertia=groundSpeed(p.inertia,1);if(!input.left&&!input.right)p.inertia=groundSpeed(p.inertia,0);
    const {sine,cosine}=calcSine(rom,p.angle);p.vx=(p.inertia*cosine)>>8;p.vy=(p.inertia*sine)>>8;
    if(input.left&&p.inertia<=0)p.facing=-1;if(input.right&&p.inertia>=0)p.facing=1;
    if(input.jump&&!p.wasJump){
      const x=Math.floor(p.x/256),y=Math.floor(p.y/256);
      const room=Math.min(...[-7,7].map(dx=>world.probe(x+dx,(y-19)^15,{step:-16,solidBit:14,eor:0x1000}).distance));
      if(room>=6){const launch=calcSine(rom,(p.angle-64)&255);p.vx+=(launch.cosine*1664)>>8;p.vy+=(launch.sine*1664)>>8;p.y+=5*256;p.grounded=false;}
    }
  }else{
    if(!input.jump&&p.vy<-1024)p.vy=-1024;
    if(input.left){p.vx=Math.max(-1536,p.vx-24);p.facing=-1;}if(input.right){p.vx=Math.min(1536,p.vx+24);p.facing=1;}
    if(p.vy>=-1024&&p.vy<0)p.vx-=p.vx>>5;
  }
  const radius=p.grounded?19:14,width=p.grounded?9:7;
  // Swept horizontal movement prevents stepping through a narrow solid wall.
  const steps=Math.max(1,Math.ceil(Math.abs(p.vx)/256));let remaining=p.vx;
  for(let i=steps;i>0;i--){const delta=Math.trunc(remaining/i);p.x+=delta;remaining-=delta;if(!delta)continue;
    const side=Math.sign(delta),x=Math.floor(p.x/256),y=Math.floor(p.y/256);
    const sensorX=side>0?x+width:(x-width)^15;
    const offsets=p.grounded?[8]:[-7,0,7];
    const distance=Math.min(...offsets.map(dy=>world.probe(sensorX,y+dy,{axis:'wall',step:side*16,solidBit:14,eor:side<0?0x800:0}).distance));
    if(distance<0&&distance>=-16){p.x+=side*distance*256;p.vx=0;p.inertia=0;break;}
  }
  p.y+=p.vy;
  let x=Math.floor(p.x/256),y=Math.floor(p.y/256);
  if(!p.grounded&&p.vy<0){
    const ceiling=Math.min(...[-width,width].map(dx=>world.probe(x+dx,(y-radius)^15,{step:-16,solidBit:14,eor:0x1000}).distance));
    if(ceiling<0&&ceiling>=-16){p.y-=ceiling*256;p.vy=0;y=Math.floor(p.y/256);}
  }
  if(p.grounded||p.vy>=0){
    const sensors=[world.probe(x+width,y+radius),world.probe(x-width,y+radius)],floor=sensors[1].distance<=sensors[0].distance?sensors[1]:sensors[0];
    const attach=p.grounded?floor.distance>=-14&&floor.distance<=14:floor.distance<=0&&floor.distance>=-Math.max(14,(p.vy>>8)+8);
    if(attach){
      p.y+=floor.distance*256;if(!p.grounded){p.y-=5*256;p.inertia=p.vx;}
      p.grounded=true;p.angle=floor.angle&1?(p.angle+32)&192:floor.angle;p.vy=0;
    }else if(p.grounded){p.grounded=false;p.angle=0;}
  }
  if(!p.grounded)p.vy+=56;
  if(p.x<20*256){p.x=20*256;p.vx=0;p.inertia=0;}
  if(p.x>(SECTION_END-12)*256){p.x=(SECTION_END-12)*256;p.vx=0;p.inertia=0;p.reachedEnd=true;}
  if(p.y>world.height*256){Object.assign(p,newPlayer());p.fell=true;}
  p.wasJump=input.jump;p.ticks++;
  const targetX=clamp(p.x/256-160,0,SECTION_END-320);p.cameraX+=clamp(targetX-p.cameraX,-16,16);
  let targetY=p.cameraY;if(p.grounded)targetY=p.y/256-136;else if(p.y/256-p.cameraY<80)targetY=p.y/256-80;else if(p.y/256-p.cameraY>184)targetY=p.y/256-184;
  p.cameraY=clamp(p.cameraY+clamp(targetY-p.cameraY,-16,16),0,world.height-224);
}
export class PlayLab {
  constructor(bytes,title){
    this.bytes=bytes;this.title=title;this.terrain=createTerrain(bytes);this.view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    this.canvas=document.getElementById('play');this.ctx=this.canvas.getContext('2d');this.input={left:false,right:false,jump:false};this.active=false;this.last=0;this.accumulator=0;
    this.reset();this.cache=new Map();this.removers=[];
    const on=(el,event,fn,options)=>{el.addEventListener(event,fn,options);this.removers.push(()=>el.removeEventListener(event,fn,options));};
    on(document.getElementById('resetPlay'),'click',()=>this.start());
    for(const [id,key]of [['playLeft','left'],['playRight','right'],['playJump','jump']]){
      const el=document.getElementById(id);on(el,'pointerdown',e=>{e.preventDefault();if(!this.active)this.start();this.input[key]=true;el.setPointerCapture(e.pointerId);});
      for(const event of ['pointerup','pointercancel','lostpointercapture'])on(el,event,()=>{this.input[key]=false;});
    }
    const keys={ArrowLeft:'left',ArrowRight:'right',Space:'jump',KeyZ:'jump'};
    on(window,'keydown',e=>{if(!this.active||!keys[e.code]||e.target.tagName==='INPUT')return;e.preventDefault();this.input[keys[e.code]]=true;});
    on(window,'keyup',e=>{if(keys[e.code])this.input[keys[e.code]]=false;});
    on(window,'blur',()=>this.clear());on(document,'visibilitychange',()=>{this.clear();this.last=0;});
    for(const id of ['resetPlay','playLeft','playRight','playJump'])document.getElementById(id).disabled=false;
    this.draw();
  }
  reset(){this.player=newPlayer();this.clear();this.last=0;this.accumulator=0;}
  clear(){for(const key of Object.keys(this.input))this.input[key]=false;}
  start(){this.reset();this.active=true;document.getElementById('playStatus').textContent='Green Hill: trecho inicial · ← → para andar · Espaço/Z para pular.';this.canvas.focus();this.draw();}
  destroy(){this.active=false;for(const remove of this.removers)remove();this.clear();this.ctx.clearRect(0,0,320,224);for(const id of ['resetPlay','playLeft','playRight','playJump'])document.getElementById(id).disabled=true;}
  update(time){if(!this.active)return;if(this.last)this.accumulator+=Math.min(100,time-this.last);this.last=time;let changed=false;while(this.accumulator>=1000/60){stepTerrainPlayer(this.player,this.input,this.terrain,this.view);this.accumulator-=1000/60;changed=true;}if(changed)this.draw();}
  sprite(frame){
    if(this.cache.has(frame))return this.cache.get(frame);
    const b=this.bytes,v=this.view,plc=0x217fe+v.getUint16(0x217fe+frame*2,false),tiles=[];
    for(let i=0;i<b[plc];i++){const code=v.getUint16(plc+1+i*2,false),at=0x21afe+(code&4095)*32,count=((code>>12)+1)*32;tiles.push(...b.slice(at,at+count));}
    const mapping=0x211e2+v.getUint16(0x211e2+frame*2,false),pieces=[];
    for(let i=0;i<b[mapping];i++){const at=mapping+1+i*5,size=b[at+1];pieces.push({x:v.getInt8(at+4),y:v.getInt8(at),w:((size>>2)&3)+1,h:(size&3)+1,tile:v.getUint16(at+2,false)});}
    const data={tiles,pieces};this.cache.set(frame,data);return data;
  }
  draw(){
    const p=this.player,ctx=this.ctx;
    const terrainFrame=this.terrain.render(p.cameraX,p.cameraY,p.ticks);
    ctx.putImageData(new ImageData(terrainFrame.rgba,320,224),0,0);
    const speed=Math.abs(p.vx);let frame=1;
    if(!p.grounded)frame=46+Math.floor(p.ticks/4)%5;
    else if(speed>0)frame=(speed>=0x600?30:6)+Math.floor(p.ticks/Math.max(2,8-(speed>>8)))%(speed>=0x600?4:6);
    const {tiles,pieces}=this.sprite(frame),image=ctx.getImageData(0,0,320,224),colors=Array.from({length:16},(_,i)=>{const w=this.view.getUint16(0x2388+i*2,false);return [1,5,9].map(shift=>Math.round(((w>>shift)&7)*255/7));});
    const cx=Math.floor(p.x/256)-Math.floor(p.cameraX),cy=Math.floor(p.y/256)-Math.floor(p.cameraY);
    for(const piece of pieces)for(let x=0;x<piece.w*8;x++)for(let y=0;y<piece.h*8;y++){
      const lx=piece.x+x,px=cx+(p.facing<0?-lx-1:lx),py=cy+piece.y+y;if(px<0||px>=320||py<0||py>=224)continue;
      const tile=(piece.tile&2047)+(x>>3)*piece.h+(y>>3),packed=tiles[tile*32+(y&7)*4+((x&7)>>1)],pixel=x&1?packed&15:packed>>4;
      if(pixel)image.data.set([...colors[pixel],255],(py*320+px)*4);
    }
    for(let i=0;i<terrainFrame.front.length;i+=4)if(terrainFrame.front[i+3])image.data.set(terrainFrame.front.subarray(i,i+4),i);
    ctx.putImageData(image,0,0);document.getElementById('playSpeed').textContent=(p.vx/256).toFixed(2)+' px/quadro';document.getElementById('playPosition').textContent='X '+Math.floor(p.x/256)+' · Y '+Math.floor(p.y/256)+' · '+(p.grounded?'no chão':'no ar');
    if(p.reachedEnd)document.getElementById('playStatus').textContent='Fim do primeiro trecho. Reinicie para testar novamente; pontes e objetos vêm depois.';
    else if(p.fell)document.getElementById('playStatus').textContent='Queda detectada. Sonic voltou ao começo do trecho.';
  }
}
