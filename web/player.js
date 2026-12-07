import{stepSpinDash}from'./spin-dash.js?v=0.15.0';
import{calcSine}from'./core.js?v=0.15.0';
import{stepAnimation}from'./animation.js?v=0.15.0';
// REV00 movement: positions/velocities use 8.8, terrain angles use 0..255.
export function groundSpeed(speed,direction,shoes=false){
  const accel=shoes?24:12,max=shoes?3072:1536;
  if(direction<0)return speed>0?(speed-128<0?-128:speed-128):Math.max(-max,speed-accel);
  if(direction>0)return speed<0?(speed+128>=0?128:speed+128):Math.min(max,speed+accel);
  return speed>0?Math.max(0,speed-accel):Math.min(0,speed+accel);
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
  const {height,width}=playerRadii(p);
  let sensors;
  if(q===0)sensors=[world.probe(x+width,y+height),world.probe(x-width,y+height)];
  else if(q===192)sensors=[-width,width].map(dy=>world.probe(x+height,y+dy,{axis:'wall',step:16,solidBit:13}));
  else if(q===128)sensors=[width,-width].map(dx=>world.probe(x+dx,(y-height)^15,{step:-16,solidBit:13,eor:0x1000}));
  else sensors=[-width,width].map(dy=>world.probe((x-height)^15,y+dy,{axis:'wall',step:-16,solidBit:13,eor:0x800}));
  p.contactAngles=sensors.map(s=>s.angle);
  const hit=sensors[1].distance<=sensors[0].distance?sensors[1]:sensors[0];
  p.angle=hit.angle&1?(p.angle+32)&192:hit.angle;
  // Deep penetration is left unchanged by the original routine, not detached.
  if(hit.distance>14){p.grounded=false;p.pushing=false;if(p.animation)p.animation.previous=1;}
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
  else{p.vx+=(target===192?1:-1)*correction;p.inertia=0;p.pushing=true;}
}
export const SECTION_END=2112;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function playerRadii(p){return {height:p.radius??(p.rolling||p.jumping?14:19),width:p.widthRadius??(p.rolling||p.jumping?7:9)};}
export function newPlayer(){return {x:80*256,y:944*256,vx:0,vy:0,inertia:0,angle:0,grounded:true,facing:1,wasJump:false,ticks:0,cameraX:0,cameraY:808,reachedEnd:false,lockTime:0,rolling:false,rollJump:false,jumping:false,behind:false,lookShift:96,pose:'idle',radius:19,widthRadius:9};}
// A player-specific view keeps loop collision independent from other objects.
export function playerWorld(p,world){return {...world,probe:(x,y,options={})=>world.probe(x,y,{...options,behind:!!p.behind})};}
export function surfaceSensors(p,world,q,solidBit=q===0?13:14){
  const x=Math.floor(p.x/256),y=Math.floor(p.y/256),{height:h,width:w}=playerRadii(p);
  let hits;
  if(q===0)hits=[w,-w].map(dx=>world.probe(x+dx,y+h,{solidBit}));
  else if(q===128)hits=[w,-w].map(dx=>world.probe(x+dx,(y-h)^15,{step:-16,solidBit,eor:0x1000}));
  else hits=[-w,w].map(dy=>world.probe(q===192?x+h:(x-h)^15,y+dy,{axis:'wall',step:q===192?16:-16,solidBit,eor:q===192?0:0x800}));
  p.contactAngles=hits.map(h=>h.angle);
  const near=hits[1].distance<=hits[0].distance?hits[1]:hits[0];
  return {...near,angle:near.angle&1?q:near.angle,other:Math.max(hits[0].distance,hits[1].distance),hits};
}
export function tryJump(p,input,world,rom){
  if(!input.jump||p.wasJump)return false;
  if(surfaceSensors(p,world,((p.angle+160)&192)).distance<6)return false;
  const launch=calcSine(rom,(p.angle-64)&255);
  p.vx+=(launch.cosine*1664)>>8;p.vy+=(launch.sine*1664)>>8;
  p.grounded=false;p.jumping=true;p.pushing=false;
  const alreadyRolling=p.rolling;p.radius=19;p.widthRadius=9;
  if(alreadyRolling)p.rollJump=true;
  else{p.rolling=true;p.radius=14;p.widthRadius=7;p.y+=5*256;}
  p.pose='roll';return true;
}
export function beginRoll(p){
  if(p.rolling)return;p.rolling=true;p.radius=14;p.widthRadius=7;p.y+=5*256;p.pose='roll';if(!p.inertia)p.inertia=512;
}
function stand(p){p.rolling=false;p.radius=19;p.widthRadius=9;p.y-=5*256;}
export function rollSpeed(p,input,rom){
  if(((p.angle+96)&255)<192){let force=(calcSine(rom,p.angle).sine*80)>>8;if((p.inertia>=0&&force<0)||(p.inertia<0&&force>=0))force>>=2;p.inertia+=force;}
  if(!p.lockTime){
    if(input.left){if(p.inertia>0)p.inertia=p.inertia<32?-128:p.inertia-32;else p.facing=-1;}
    if(input.right){if(p.inertia<0)p.inertia=p.inertia+32<0?p.inertia+32:128;else p.facing=1;}
  }
  p.inertia=p.inertia>0?Math.max(0,p.inertia-(p.shoes>0?12:6)):Math.min(0,p.inertia+(p.shoes>0?12:6));
  if(!p.inertia){stand(p);p.pose='idle';}
  const {sine,cosine}=calcSine(rom,p.angle);p.vx=clamp((p.inertia*cosine)>>8,-4096,4096);p.vy=(p.inertia*sine)>>8;
}
export function updateLoopPath(p,world){
  const chunk=world.chunkAt(Math.floor(p.x/256),Math.floor(p.y/256));
  if(chunk===0x1f||chunk===0x20){beginRoll(p);return;}
  if(chunk!==0xb5&&chunk!==0x7f){p.behind=false;return;}
  if(chunk===0x7f&&!p.grounded){p.behind=false;return;}
  const x=Math.floor(p.x/256)&255;
  if(x<44)p.behind=false;
  else if(x>=224)p.behind=true;
  else if(!p.behind&&p.angle>0&&p.angle<=128)p.behind=true;
  else if(p.behind&&p.angle>128)p.behind=false;
}
function resetOnFloor(p){
  p.grounded=true;p.pushing=false;p.rollJump=false;
  if(p.rolling)stand(p);
  p.jumping=false;p.pose='walk';
}
function land(p,floor,sideways=false){
  p.y+=floor.distance*256;p.angle=floor.angle;resetOnFloor(p);
  if(sideways){p.vy=0;p.inertia=p.vx;return;}
  if((p.angle+32)&64){p.vx=0;p.vy=Math.min(p.vy,0xfc0);}
  else if((p.angle+16)&32)p.vy>>=1;
  else{p.vy=0;p.inertia=p.vx;return;}
  p.inertia=p.angle&128?-p.vy:p.vy;
}
function quickWall(p,world,side){
  const x=Math.floor(p.x/256),y=Math.floor(p.y/256);
  return world.probe(side>0?x+10:(x-10)^15,y,{axis:'wall',step:side*16,solidBit:14,eor:side<0?0x800:0}).distance;
}
export function velocityAngle(rom,vx,vy){
  const x=Math.abs(vx),y=Math.abs(vy);if(!x&&!y)return 64;
  let angle=y<x?rom.getUint8(0x2d0e+Math.floor(y*256/x)):64-rom.getUint8(0x2d0e+Math.floor(x*256/y));
  if(vx<0)angle=128-angle;if(vy<0)angle=256-angle;return angle&255;
}
export function airCollision(p,world,rom){
  // CalcAngle's cardinal partition; equal diagonals are resolved by its table.
  const angle=velocityAngle(rom,p.vx,p.vy);
  const q=(angle-32)&192;
  const wall=side=>{const d=quickWall(p,world,side);if(d<0){p.x+=side*d*256;p.vx=0;return true;}return false;};
  if(q===64||q===192){
    if(wall(q===64?-1:1)){p.inertia=p.vy;return;}
    const ceiling=surfaceSensors(p,world,128);
    if(ceiling.distance<0){p.y-=ceiling.distance*256;if(p.vy<0)p.vy=0;return;}
    if(p.vy>=0){const f=surfaceSensors(p,world,0);if(f.distance<0)land(p,f,true);}return;
  }
  wall(-1);wall(1);
  if(q===128){
    const ceiling=surfaceSensors(p,world,128);if(ceiling.distance>=0)return;
    p.y-=ceiling.distance*256;
    if((ceiling.angle+32)&64){const pose=p.pose,wasRolling=p.rolling;p.angle=ceiling.angle;resetOnFloor(p);if(!wasRolling)p.pose=pose;p.inertia=p.angle&128?-p.vy:p.vy;}else p.vy=0;
  }else{
    const f=surfaceSensors(p,world,0),limit=-((p.vy>>8)+8);
    if(f.distance<0&&(f.distance>=limit||f.other>=limit))land(p,f);
  }
}
function posture(p,input,world){
  p.pose??='idle';
  if(((p.angle+32)&192)===0&&!p.inertia){
    p.pushing=false;p.pose='idle';
    const x=Math.floor(p.x/256),y=Math.floor(p.y/256),h=playerRadii(p).height;
    if(world.probe(x,y+h).distance>=12){
      const sensors=p.contactAngles??[0,0];
      if(sensors[0]===3){p.pose='balance';p.facing=1;}
      else if(sensors[1]===3){p.pose='balance';p.facing=-1;}
    }
    if(p.pose!=='balance'){if(input.up)p.pose='look';else if(input.down)p.pose='duck';}
  }
  if(p.pose==='look')p.lookShift=Math.min(200,p.lookShift+2);
  else if(p.pose==='duck')p.lookShift=Math.max(8,p.lookShift-2);
  else p.lookShift+=clamp(96-p.lookShift,-2,2);
}
export function stepTerrainPlayer(p,input,terrain,rom){
  const world=playerWorld(p,terrain);p.fell=false;
  if(stepSpinDash(p,input)){alignTerrainSurface(p,world);stepAnimation(p,rom);p.wasJump=!!input.jump;p.ticks++;updateCamera(p,terrain);return;}
  if(p.grounded){
    if(tryJump(p,input,world,rom)){p.wasJump=!!input.jump;p.ticks++;stepAnimation(p,rom);updateLoopPath(p,terrain);updateCamera(p,terrain);return;}
    if(p.rolling){p.pose='roll';rollSpeed(p,input,rom);}
    else{
      const slope=calcSine(rom,p.angle).sine;
      if(p.inertia&&((p.angle+96)&255)<192)p.inertia+=(slope*32)>>8;
      if(!p.lockTime){
        for(const direction of [-1,1])if(direction<0?input.left:input.right){
          const same=direction<0?p.inertia<=0:p.inertia>=0;
          p.inertia=groundSpeed(p.inertia,direction,p.shoes>0);
          if(same){
            if(p.facing!==direction){p.pushing=false;if(p.animation)p.animation.previous=1;}
            p.facing=direction;p.pose='walk';
          }else{
            const skidWord=(p.inertia&0xff00)|((p.angle+32)&192),signed=(skidWord<<16)>>16;
            if(((p.angle+32)&192)===0&&(direction<0?signed>=1024:signed<=-1024)){p.pose='brake';p.facing=-direction;}
          }
        }
      }
      if(!p.lockTime)posture(p,input,world);
      else p.lookShift+=clamp(96-p.lookShift,-2,2);
      if(!input.left&&!input.right)p.inertia=groundSpeed(p.inertia,0,p.shoes>0);
      const {sine,cosine}=calcSine(rom,p.angle);p.vx=(p.inertia*cosine)>>8;p.vy=(p.inertia*sine)>>8;
    }
    adjustGroundObstacle(p,world);
    if(!p.rolling&&Math.abs(p.inertia)>=128&&!input.left&&!input.right&&input.down)beginRoll(p);
    p.x+=p.vx;p.y+=p.vy;alignTerrainSurface(p,world);repelSlowSurface(p);
  }else{
    if(p.jumping&&!input.jump&&p.vy<-1024)p.vy=-1024;
    if(!p.jumping&&p.vy<-4032)p.vy=-4032;
    if(!p.rollJump){
      if(input.left){p.vx=Math.max(p.shoes>0?-3072:-1536,p.vx-(p.shoes>0?48:24));p.facing=-1;}
      if(input.right){p.vx=Math.min(p.shoes>0?3072:1536,p.vx+(p.shoes>0?48:24));p.facing=1;}
    }
    p.lookShift+=clamp(96-p.lookShift,-2,2);
    if(p.vy>=-1024&&p.vy<0)p.vx-=p.vx>>5;
    p.x+=p.vx;p.y+=p.vy;p.vy+=56;p.angle=p.angle>=128?Math.min(256,p.angle+2)&255:Math.max(0,p.angle-2);
    airCollision(p,world,rom);
  }
  const end=p.sectionEnd??SECTION_END;
  if(p.x>(end-12)*256){p.x=(end-12)*256;p.vx=0;p.inertia=0;p.reachedEnd=true;}
  if(p.x<(p.sectionStart??20)*256){p.x=(p.sectionStart??20)*256;p.vx=0;p.inertia=0;}
  if(p.y>terrain.height*256){if(!p.fullAct)Object.assign(p,newPlayer());p.fell=true;}
  stepAnimation(p,rom);updateLoopPath(p,terrain);p.wasJump=!!input.jump;p.ticks++;updateCamera(p,terrain);
}
export function updateCamera(p,world){
  const x=Math.floor(p.x/256),y=Math.floor(p.y/256)-(p.rolling?5:0),end=p.sectionEnd??SECTION_END;
  const dx=(x-p.cameraX)&65535;
  if(dx<144)p.cameraX=clamp(p.cameraX+dx-144,p.sectionStart??0,end-320);
  else if(dx>=160)p.cameraX=clamp(p.cameraX+Math.min(16,dx-160),p.sectionStart??0,end-320);
  // Preserve the laboratory's requested 136px framing (+40 over REV00).
  const look=p.lookShift??96,relative=(y-p.cameraY-40)&65535;
  let target=((relative-look)<<16)>>16,speed=look!==96?2:Math.abs(p.inertia)>=2048?16:6;
  if(!p.grounded){
    speed=16;const shifted=(relative+32)&65535,delta=(shifted-look)&65535;
    target=shifted<look?(delta<<16)>>16:delta>=64?((delta-64)<<16)>>16:0;
  }
  p.cameraY=clamp(p.cameraY+clamp(target,-speed,speed),0,world.height-224);
}
