import { createTerrain } from './terrain.js?v=0.6.0';
import { calcSine } from './core.js?v=0.6.0';
import {createSonicSprites} from './sprites.js?v=0.6.0';
import {newRingSession,stepRings,createRingSprites,blitSprite,formatTime} from './rings.js?v=0.6.0';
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
  p.fell=false;
  if(p.grounded){
    if(input.jump&&!p.wasJump){
      const x=Math.floor(p.x/256),y=Math.floor(p.y/256);
      const room=Math.min(...[-7,7].map(dx=>world.probe(x+dx,(y-19)^15,{step:-16,solidBit:14,eor:0x1000}).distance));
      if(room>=6){const launch=calcSine(rom,(p.angle-64)&255);p.vx+=(launch.cosine*1664)>>8;p.vy+=(launch.sine*1664)>>8;p.y+=5*256;p.grounded=false;p.jumping=true;p.wasJump=input.jump;p.ticks++;return;}
    }
    const slope=calcSine(rom,p.angle).sine;
    if(p.inertia&&((p.angle+96)&255)<192)p.inertia+=(slope*32)>>8;
    if(input.left)p.inertia=groundSpeed(p.inertia,-1);if(input.right)p.inertia=groundSpeed(p.inertia,1);if(!input.left&&!input.right)p.inertia=groundSpeed(p.inertia,0);
    const {sine,cosine}=calcSine(rom,p.angle);p.vx=(p.inertia*cosine)>>8;p.vy=(p.inertia*sine)>>8;
    if(input.left&&p.inertia<=0)p.facing=-1;if(input.right&&p.inertia>=0)p.facing=1;

  }else{
    if(p.jumping&&!input.jump&&p.vy<-1024)p.vy=-1024;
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
  if(!p.grounded){p.vy+=56;p.angle=p.angle>128?Math.min(256,p.angle+2)&255:Math.max(0,p.angle-2);}
  let x=Math.floor(p.x/256),y=Math.floor(p.y/256);
  if(!p.grounded&&p.vy<0){
    const ceiling=Math.min(...[-width,width].map(dx=>world.probe(x+dx,(y-radius)^15,{step:-16,solidBit:14,eor:0x1000}).distance));
    if(ceiling<0&&ceiling>=-16){p.y-=ceiling*256;p.vy=0;y=Math.floor(p.y/256);}
  }
  if(p.grounded||p.vy>=0){
    const sensors=[world.probe(x+width,y+radius),world.probe(x-width,y+radius)],floor=sensors[1].distance<=sensors[0].distance?sensors[1]:sensors[0];
    const attach=p.grounded?floor.distance>=-14&&floor.distance<=14:floor.distance<0&&(sensors[0].distance>=-((p.vy>>8)+8)||sensors[1].distance>=-((p.vy>>8)+8));
    if(attach){
      p.y+=floor.distance*256;if(!p.grounded){p.y-=5*256;p.jumping=false;const angle=floor.angle;if((angle+32)&64){p.vx=0;p.vy=Math.min(p.vy,0xfc0);p.inertia=angle&128?-p.vy:p.vy;}else if((angle+16)&32){p.vy>>=1;p.inertia=angle&128?-p.vy:p.vy;}else{p.vy=0;p.inertia=p.vx;}}
      p.grounded=true;p.angle=floor.angle&1?(p.angle+32)&192:floor.angle;
    }else if(p.grounded){p.grounded=false;p.angle=0;}
  }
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
    this.sonicSprites=createSonicSprites(bytes);this.ringSprites=createRingSprites(bytes);this.reset();this.removers=[];
    const on=(el,event,fn,options)=>{el.addEventListener(event,fn,options);this.removers.push(()=>el.removeEventListener(event,fn,options));};
    on(document.getElementById('resetPlay'),'click',()=>this.start());
    for(const [id,key]of [['playLeft','left'],['playRight','right'],['playJump','jump']]){
      const el=document.getElementById(id);on(el,'pointerdown',e=>{e.preventDefault();if(!this.active)this.start();this.input[key]=true;el.setPointerCapture(e.pointerId);});
      for(const event of ['pointerup','pointercancel','lostpointercapture'])on(el,event,()=>{this.input[key]=false;});
    }
    const keys={ArrowLeft:'left',ArrowRight:'right',Space:'jump',KeyZ:'jump'};
    on(window,'keydown',e=>{if(!this.active||!keys[e.code]||['INPUT','SELECT','BUTTON'].includes(e.target.tagName))return;e.preventDefault();this.input[keys[e.code]]=true;});
    on(window,'keyup',e=>{if(keys[e.code])this.input[keys[e.code]]=false;});
    on(window,'blur',()=>this.clear());on(document,'visibilitychange',()=>{this.clear();this.last=0;});
    for(const id of ['resetPlay','playLeft','playRight','playJump'])document.getElementById(id).disabled=false;
    this.draw();
  }
  reset(){this.player=newPlayer();this.session=newRingSession(this.bytes);this.clear();this.last=0;this.accumulator=0;}
  clear(){for(const key of Object.keys(this.input))this.input[key]=false;}
  start(){this.reset();this.active=true;document.getElementById('playStatus').textContent='Green Hill: trecho inicial · ← → para andar · Espaço/Z para pular.';this.canvas.focus();this.draw();}
  destroy(){this.active=false;for(const remove of this.removers)remove();this.clear();this.ctx.clearRect(0,0,320,224);for(const id of ['resetPlay','playLeft','playRight','playJump'])document.getElementById(id).disabled=true;}
  update(time){if(!this.active)return;if(this.last)this.accumulator+=Math.min(100,time-this.last);this.last=time;let changed=false;while(this.accumulator>=1000/60){stepTerrainPlayer(this.player,this.input,this.terrain,this.view);if(this.player.fell)this.session=newRingSession(this.bytes);else stepRings(this.session,this.player);this.accumulator-=1000/60;changed=true;}if(changed)this.draw();}
  draw(){
    const p=this.player,ctx=this.ctx;
    const terrainFrame=this.terrain.render(p.cameraX,p.cameraY,p.ticks);
    ctx.putImageData(new ImageData(terrainFrame.rgba,320,224),0,0);
    const speed=Math.abs(p.inertia);let frame=1;
    if(!p.grounded)frame=46+Math.floor(p.ticks/4)%5;
    else if((this.input.left&&p.inertia>0x400)||(this.input.right&&p.inertia< -0x400))frame=55+Math.floor(p.ticks/4)%2;
    else if(speed>0)frame=(speed>=0x600?30:6)+Math.floor(p.ticks/Math.max(2,8-(speed>>8)))%(speed>=0x600?4:6);
    const image=ctx.getImageData(0,0,320,224);
    const cx=Math.floor(p.x/256)-Math.floor(p.cameraX),cy=Math.floor(p.y/256)-Math.floor(p.cameraY);
    for(const r of this.session.rings){if(r.collected&&!r.spark)continue;const ringFrame=r.collected?4+Math.min(3,Math.floor((24-r.spark)/6)):Math.floor(p.ticks/8)%4;blitSprite(image.data,this.ringSprites[ringFrame],r.x-Math.floor(p.cameraX),r.y-Math.floor(p.cameraY));}
    blitSprite(image.data,this.sonicSprites(frame),cx,cy,p.facing<0);
    for(let i=0;i<terrainFrame.front.length;i+=4)if(terrainFrame.front[i+3])image.data.set(terrainFrame.front.subarray(i,i+4),i);
    ctx.putImageData(image,0,0);ctx.fillStyle='rgba(8,15,34,.8)';ctx.fillRect(5,5,118,29);ctx.font='bold 10px monospace';ctx.fillStyle='#ffd04f';ctx.fillText('ANÉIS '+String(this.session.count).padStart(2,'0'),10,17);ctx.fillStyle='#fff';ctx.fillText('TEMPO '+formatTime(this.session.ticks),10,29);document.getElementById('playRings').textContent=this.session.count;document.getElementById('playTime').textContent=formatTime(this.session.ticks);document.getElementById('playSpeed').textContent=(p.vx/256).toFixed(2)+' px/quadro';document.getElementById('playPosition').textContent='X '+Math.floor(p.x/256)+' · Y '+Math.floor(p.y/256)+' · '+(p.grounded?'no chão':'no ar');
    if(p.reachedEnd)document.getElementById('playStatus').textContent='Fim do primeiro trecho. Reinicie para testar novamente; pontes e objetos vêm depois.';
    else if(p.fell)document.getElementById('playStatus').textContent='Queda detectada. Sonic voltou ao começo do trecho.';
  }
}
