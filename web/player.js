import{calcSine}from'./core.js?v=0.9.0';
// Initial GHZ section and first quarter curve; complete loops remain pending.
export function groundSpeed(speed,direction){
  if(direction<0)return speed>0?(speed-128<0?-128:speed-128):Math.max(-1536,speed-12);
  if(direction>0)return speed<0?(speed+128>=0?128:speed+128):Math.min(1536,speed+12);
  return speed>0?Math.max(0,speed-12):Math.min(0,speed+12);
}
// REV00 Sonic_AnglePos: the quadrant boundaries are intentionally asymmetric.
export function surfaceQuadrant(angle){
  angle&=255;
  const negative=angle>=128;
  const rounded=((angle+32)&255)>=128
    ?angle-(negative?1:0)+32:angle+(negative?1:0)+31;
  return rounded&192;
}
export function alignTerrainSurface(p,world){
  const x=Math.floor(p.x/256),y=Math.floor(p.y/256),q=surfaceQuadrant(p.angle);
  const height=19,width=9;
  let sensors;
  if(q===0)sensors=[world.probe(x+width,y+height),world.probe(x-width,y+height)];
  else if(q===192)sensors=[-width,width].map(dy=>world.probe(x+height,y+dy,{axis:'wall',step:16,solidBit:13}));
  else if(q===128)sensors=[width,-width].map(dx=>world.probe(x+dx,(y-height)^15,{step:-16,solidBit:13,eor:0x1000}));
  else sensors=[-width,width].map(dy=>world.probe((x-height)^15,y+dy,{axis:'wall',step:-16,solidBit:13,eor:0x800}));
  const hit=sensors[1].distance<=sensors[0].distance?sensors[1]:sensors[0];
  p.angle=hit.angle&1?(p.angle+32)&192:hit.angle;
  // Deep penetration is left unchanged by the original routine, not detached.
  if(hit.distance>14)p.grounded=false;
  else if(hit.distance>=-14){
    if(q===0)p.y+=hit.distance*256;
    else if(q===128)p.y-=hit.distance*256;
    else p.x+=(q===192?1:-1)*hit.distance*256;
  }
}
export function repelSlowSurface(p){
  if(p.lockTime){p.lockTime--;return;}
  if(((p.angle+32)&192)!==0&&Math.abs(p.inertia)<640){p.inertia=0;p.grounded=false;p.lockTime=30;}
}
export function adjustGroundObstacle(p,world){
  if(((p.angle+64)&255)>=128||!p.inertia)return;
  const direction=(p.angle+(p.inertia<0?64:-64))&255,q=surfaceQuadrant(direction);
  let x=Math.floor((p.x+p.vx)/256),y=Math.floor((p.y+p.vy)/256),hit;
  if(q===0)hit=world.probe(x,y+10,{solidBit:14});
  else if(q===128)hit=world.probe(x,(y-10)^15,{step:-16,solidBit:14,eor:0x1000});
  else{
    if(!(direction&56))y+=8;
    hit=world.probe(q===192?x+10:(x-10)^15,y,{axis:'wall',step:q===192?16:-16,solidBit:14,eor:q===192?0:0x800});
  }
  if(hit.distance>=0)return;
  const correction=(hit.distance<<24)>>16;
  const target=(direction+32)&192;
  if(target===0)p.vy+=correction;
  else if(target===128)p.vy-=correction;
  else{p.vx+=(target===192?1:-1)*correction;p.inertia=0;}
}
export const SECTION_END=2112;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function newPlayer(){return {x:80*256,y:944*256,vx:0,vy:0,inertia:0,angle:0,grounded:true,facing:1,wasJump:false,ticks:0,cameraX:0,cameraY:808,reachedEnd:false,lockTime:0};}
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
    if(!p.lockTime){if(input.left)p.inertia=groundSpeed(p.inertia,-1);if(input.right)p.inertia=groundSpeed(p.inertia,1);}if(!input.left&&!input.right)p.inertia=groundSpeed(p.inertia,0);
    const {sine,cosine}=calcSine(rom,p.angle);p.vx=(p.inertia*cosine)>>8;p.vy=(p.inertia*sine)>>8;
    if(input.left&&p.inertia<=0)p.facing=-1;if(input.right&&p.inertia>=0)p.facing=1;

  }else{
    if(p.jumping&&!input.jump&&p.vy<-1024)p.vy=-1024;
    if(input.left){p.vx=Math.max(-1536,p.vx-24);p.facing=-1;}if(input.right){p.vx=Math.min(1536,p.vx+24);p.facing=1;}
    if(p.vy>=-1024&&p.vy<0)p.vx-=p.vx>>5;
  }
  const radius=p.jumping?14:19,width=p.jumping?7:9;
  // Ground movement uses the original predicted forward probe. Air retains its swept wall checks.
  if(p.grounded){adjustGroundObstacle(p,world);p.x+=p.vx;}
  else{
  const steps=Math.max(1,Math.ceil(Math.abs(p.vx)/256));let remaining=p.vx;
  for(let i=steps;i>0;i--){const delta=Math.trunc(remaining/i);p.x+=delta;remaining-=delta;if(!delta)continue;
    const side=Math.sign(delta),x=Math.floor(p.x/256),y=Math.floor(p.y/256);
    const sensorX=side>0?x+width:(x-width)^15;
    const offsets=[-7,0,7];
    const distance=Math.min(...offsets.map(dy=>world.probe(sensorX,y+dy,{axis:'wall',step:side*16,solidBit:14,eor:side<0?0x800:0}).distance));
    if(distance<0&&distance>=-16){p.x+=side*distance*256;p.vx=0;p.inertia=0;break;}
  }
  }
  if(p.x>(SECTION_END-12)*256){p.x=(SECTION_END-12)*256;p.vx=0;p.inertia=0;p.reachedEnd=true;}
  p.y+=p.vy;
  if(!p.grounded){p.vy+=56;p.angle=p.angle>=128?Math.min(256,p.angle+2)&255:Math.max(0,p.angle-2);}
  let x=Math.floor(p.x/256),y=Math.floor(p.y/256);
  if(!p.grounded&&p.vy<0){
    const ceiling=Math.min(...[-width,width].map(dx=>world.probe(x+dx,(y-radius)^15,{step:-16,solidBit:14,eor:0x1000}).distance));
    if(ceiling<0&&ceiling>=-16){p.y-=ceiling*256;p.vy=0;y=Math.floor(p.y/256);}
  }
  if(p.grounded){
    alignTerrainSurface(p,world);repelSlowSurface(p);
  }else if(p.vy>=0){
    const sensors=[world.probe(x+width,y+radius),world.probe(x-width,y+radius)],floor=sensors[1].distance<=sensors[0].distance?sensors[1]:sensors[0];
    const attach=floor.distance<0&&(sensors[0].distance>=-((p.vy>>8)+8)||sensors[1].distance>=-((p.vy>>8)+8));
    if(attach){
      p.y+=floor.distance*256;if(!p.grounded){if(p.jumping)p.y-=5*256;p.jumping=false;const angle=floor.angle;if((angle+32)&64){p.vx=0;p.vy=Math.min(p.vy,0xfc0);p.inertia=angle&128?-p.vy:p.vy;}else if((angle+16)&32){p.vy>>=1;p.inertia=angle&128?-p.vy:p.vy;}else{p.vy=0;p.inertia=p.vx;}}
      p.grounded=true;p.angle=floor.angle&1?(p.angle+32)&192:floor.angle;
    }
  }
  if(p.x<20*256){p.x=20*256;p.vx=0;p.inertia=0;}
  if(p.y>world.height*256){Object.assign(p,newPlayer());p.fell=true;}
  p.wasJump=input.jump;p.ticks++;
  updateCamera(p,world);
}
export function updateCamera(p,world){
  const targetX=clamp(p.x/256-160,0,SECTION_END-320);p.cameraX+=clamp(targetX-p.cameraX,-16,16);
  let targetY=p.cameraY;if(p.grounded)targetY=p.y/256-136;else if(p.y/256-p.cameraY<80)targetY=p.y/256-80;else if(p.y/256-p.cameraY>184)targetY=p.y/256-184;
  p.cameraY=clamp(p.cameraY+clamp(targetY-p.cameraY,-16,16),0,world.height-224);
}
