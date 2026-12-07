import{newSpecial,stepSpecial,chooseSpecial}from'./special.js?v=0.14.0';
import{ARENA,newBoss,stepBoss,bossChain}from'./ghz-boss.js?v=0.14.0';
import{createTerrain}from'./terrain.js?v=0.14.0';
import{calcSine}from'./core.js?v=0.14.0';
import{newPlayer,stepTerrainPlayer,updateCamera}from'./player.js?v=0.14.0';
import{stepAnimation}from'./animation.js?v=0.14.0';
import{readObjects,newObjects,withBridges,stepBridges,alignBridge,stepMotobug,damagePlayer,stepDamageMotion,stepLostRings}from'./objects.js?v=0.14.0';
import{newRingSession,stepRings}from'./rings.js?v=0.14.0';
export const isInvincible=p=>p.invincible>0||!!p.superInvincible;
export const ACT1=Object.freeze({layout:0x68c7e,objects:0x6b096,signX:9568,cameraRight:0x24bf,end:0x24bf+320,ledgeSlope:0x8570,spawnY:944,act:1});
export const ACT2=Object.freeze({layout:0x68d74,objects:0x6b5a0,signX:8032,cameraRight:0x1ebf,end:0x1ebf+320,ledgeSlope:0x8570,spawnY:252,act:2});
export const ACT3=Object.freeze({layout:0x68e40,objects:0x6bb5e,signX:Infinity,cameraRight:ARENA.x,end:ARENA.end+320,ledgeSlope:0x8570,spawnY:944,act:3});
export const GHZ_ACTS={1:ACT1,2:ACT2,3:ACT3};
export const ACT1_TYPES=Object.freeze({0x17:'helix',0x3e:'capsule',0x0d:'sign',0x11:'bridge',0x15:'swing',0x3c:'smash',0x18:'platform',0x1a:'ledge',0x1c:'scenery',0x1f:'crab',0x22:'buzz',0x25:'rings',0x26:'monitor',0x2b:'chopper',0x36:'spikes',0x3b:'rock',0x40:'moto',0x41:'spring',0x42:'newtron',0x44:'edge',0x49:'waterfall',0x79:'checkpoint',0x7d:'bonus',0x4b:'giant'});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),s16=n=>(n<<16)>>16;
export function inventoryGhz(bytes,act=1){const spec=GHZ_ACTS[act],list=readObjects(bytes,spec.end,spec.objects),counts={};for(const o of list){if(!ACT1_TYPES[o.type])throw new Error(`Unsupported GHZ${act} object 0x${o.type.toString(16)} at ${o.x}`);const key=ACT1_TYPES[o.type];counts[key]=(counts[key]??0)+1;}return counts;}
export const inventoryAct1=bytes=>inventoryGhz(bytes,1);
export const inventoryAct2=bytes=>inventoryGhz(bytes,2);
export function signal(g,name){g.soundEvents.push(name);}
export function addScore(g,amount){g.score=Math.min(9999990,Math.max(0,g.score+amount));while(g.score>=g.nextScoreLife){g.lives++;g.nextScoreLife+=50000;signal(g,'extraLife');}}
export function awardRingLives(g){for(const threshold of [100,200])if(g.session.count>=threshold&&!g.ringLives.includes(threshold)){g.ringLives.push(threshold);g.lives++;signal(g,'extraLife');}}
export function timeBonus(ticks){const bands=[50000,50000,10000,5000,4000,4000,3000,3000,2000,2000,2000,2000,1000,1000,1000,1000,500,500,500,500];return bands[Math.floor(ticks/900)]??0;}
export function newGhzGame(bytes,terrain,act=1,run={}){
 const spec=GHZ_ACTS[act];if(terrain.act!==act)terrain=createTerrain(bytes,{act:act-1});
 const p=newPlayer();p.sectionEnd=act===3?ARENA.x+320:spec.end;p.fullAct=true;p.y=spec.spawnY*256;p.cameraY=spec.spawnY-136;
 const objects=newObjects(bytes,spec.end,spec.objects),list=readObjects(bytes,spec.end,spec.objects);
 objects.platforms=list.filter(o=>[0x18,0x1a,0x15].includes(o.type)).map(o=>({...o,kind:ACT1_TYPES[o.type],originX:o.x,originY:o.y,rawY:o.y,active:false,solid:true,nudge:0,delay:0,vy:0,falling:false,fallen:false,collapse:null,motion:0}));
 objects.items=list.filter(o=>[0x3c,0x26,0x36,0x3b,0x41,0x44,0x79,0x0d,0x7d,0x4b,0x49,0x17,0x3e].includes(o.type)).map(o=>({...o,kind:ACT1_TYPES[o.type],active:false,broken:false,used:false,timer:0,vy:0}));
 const moto=objects.enemies;for(const e of moto){e.kind='moto';e.originX=e.x/256;e.originY=e.y/256;}
 objects.enemies=[...moto,...list.filter(o=>[0x1f,0x22,0x2b,0x42].includes(o.type)).map(o=>({...o,kind:ACT1_TYPES[o.type],originX:o.x,originY:o.y,x:o.x*256,y:o.y*256,vx:0,vy:0,direction:o.flip?1:-1,mode:'dormant',ticks:0,wait:0,defeated:false,frame:0,flags:0,fired:false}))];
 objects.projectiles=[];objects.animals=[];objects.points=[];objects.fragments=[];
 const g={isFullAct:true,scene:'act'+act,phase:'title',phaseTicks:90,act,spec,terrain,bytes,emeralds:[...(run.emeralds??[])],specialCursor:run.specialCursor??0,specialHistory:[...(run.specialHistory??[])],completedActs:run.completedActs??[],player:p,session:newRingSession(bytes,spec.end,spec.objects),objects,score:run.score??0,lives:run.lives??3,nextScoreLife:run.nextScoreLife??50000,ringLives:[],checkpoint:run.checkpoint??null,soundEvents:[],oscillator:{value:128,rate:0,down:false},combo:0,continueCount:run.continueCount??0,results:null};
 if(g.checkpoint){Object.assign(p,{x:g.checkpoint.x*256,y:g.checkpoint.y*256,grounded:false,cameraX:g.checkpoint.cameraX,cameraY:g.checkpoint.cameraY});g.session.ticks=Math.max(0,g.checkpoint.ticks-60);}
 g.world=fullWorld(terrain,g,bytes);inventoryGhz(bytes,act);return g;
}
export const newAct1Game=(bytes,terrain,run={})=>newGhzGame(bytes,terrain,1,run);
export const newAct2Game=(bytes,terrain,run={})=>newGhzGame(bytes,terrain,2,run);
export const newAct3Game=(bytes,terrain,run={})=>newGhzGame(bytes,terrain,3,run);
export function swingPosition(bytes,o,angle,radius=(o.sub&15)*16+8){const trig=calcSine(new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),o.flip?128-angle:angle);return{x:o.originX+((trig.cosine*radius)>>8),y:o.originY+((trig.sine*radius)>>8)};}
export function stepLargePlatform(o,osc){o.rawY=o.originY+((o.motion-64)>>1);o.motion=osc;}
export function smashWall(g,o,bytes,dir){o.broken=true;for(let piece=0;piece<8;piece++){const at=(dir>0?0xd276:0xd296)+piece*4,v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);g.objects.fragments.push({kind:'smash',x:o.x,y:o.y,sub:o.sub,piece,vx:v.getInt16(at),vy:v.getInt16(at+2),life:120});}signal(g,'collapse');}
export function nextGhzAct(g,bytes){
 const completedActs=[...g.completedActs,{act:g.act,score:g.score,lives:g.lives,checkpoint:g.checkpoint?.id??0,ticks:g.session.ticks,rings:g.session.count,bonus:g.results.total}];
 if(g.act<3){const next=newGhzGame(bytes,createTerrain(bytes,{act:g.act}),g.act+1,{score:g.score,lives:g.lives,nextScoreLife:g.nextScoreLife,completedActs,emeralds:g.emeralds,specialCursor:g.specialCursor,specialHistory:g.specialHistory,continueCount:g.continueCount});signal(next,'greenHill');return next;}
 g.completedActs=completedActs;g.phase='complete';signal(g,'bonus');return g;
}
const visible=(p,x,y,margin=64)=>x>=p.cameraX-margin&&x<=p.cameraX+320+margin&&y>=p.cameraY-margin&&y<=p.cameraY+224+margin;
export function oscillate(s){s.rate=s16(s.rate+(s.down?-8:8));s.value=(s.value+s.rate)&65535;const pixel=s.value>>8;if(!s.down&&pixel>=64)s.down=true;else if(s.down&&pixel<64)s.down=false;return pixel;}
export function platformTop(o,x,bytes){
 if(!o.solid||o.fallen||Math.abs(x-o.x)>=(o.kind==='ledge'?48:o.kind==='swing'?24:32))return null;
 if(o.kind==='ledge'){let index=(Math.floor(x-o.x)+48)>>1;if(o.flip)index=48-index;return o.y-bytes[ACT1.ledgeSlope+clamp(index,0,47)];}
 return o.y-(o.kind==='swing'?8:12);
}
function solidBox(o){
 if(!o.active||o.broken)return null;
 if(o.kind==='capsule'&&!o.opened)return {x:o.x,y:o.y,hw:o.sub===1?12:32,hh:o.sub===1?8:24};
 if(o.kind==='smash')return {x:o.x,y:o.y,hw:16,hh:32};
 if(o.kind==='rock')return {x:o.x,y:o.y,hw:16,hh:16};
 if(o.kind==='monitor')return {x:o.x,y:o.y,hw:15,hh:15};
 if(o.kind==='spring'&&!o.timer)return {x:o.x,y:o.y,hw:o.sub&16?8:16,hh:o.sub&16?14:8};
 if(o.kind==='spikes')return {x:o.x,y:o.y,hw:[20,16,4,28,64,16][o.sub>>4]??20,hh:16};
 if(o.kind==='edge'&&!(o.sub&16))return {x:o.x,y:o.y,hw:8,hh:40,sideOnly:true};
 return null;
}
function surfaces(g,bytes,x){const result=[];for(const o of g.objects.platforms)if(o.active){const y=platformTop(o,x,bytes);if(y!==null)result.push({o,y});}for(const o of g.objects.items){const box=solidBox(o);if(box&&!box.sideOnly&&Math.abs(x-box.x)<=box.hw)result.push({o,y:box.y-box.hh});}return result;}
function fullWorld(terrain,g,bytes){const base=withBridges(terrain,g.objects);return {...base,probe(x,y,options={}){
 const hit=base.probe(x,y,options),p=g.player;
 if((options.axis??'floor')!=='floor'||(options.step??16)!==16||(options.solidBit??13)!==13)return hit;
 let best=hit;
 for(const {o,y:top} of surfaces(g,bytes,x)){
  if(o.kind==='monitor'&&(p.rolling||isInvincible(p))&&p.vy>=0)continue;
  const previousFeet=(p.framePrevY??p.y)/256+(p.radius??19);
  if(!p.grounded&&previousFeet>top+4&&p.standingOn!==o.id)continue;
  const distance=Math.floor(top)-y;
  if(distance>=-16&&distance<=31&&distance<best.distance)best={distance,angle:0,object:o.id};
 }
 return best;
 }};}
function initializeEnemy(e){e.x=e.originX*256;e.y=e.originY*256;e.vx=e.vy=0;e.wait=0;e.ticks=0;e.flags=0;e.fired=false;e.frame=0;e.direction=e.flip?1:-1;e.mode=e.kind==='moto'||e.kind==='crab'?'fall':e.kind==='buzz'?'wait':e.kind==='chopper'?'bounce':'hidden';if(e.kind==='chopper')e.vy=-1792;}
function projectile(g,e,{vx,vy=0,delay=0,gravity=0,kind='missile',x=e.x,y=e.y}={}){g.objects.projectiles.push({x,y,vx,vy,delay,gravity,kind,life:240,parent:e,frame:0});}
export function stepChopper(e){e.y+=e.vy;e.vy+=24;if(Math.floor(e.y/256)>e.originY){e.y=e.originY*256+(e.y&255);e.vy=-1792;}const near=e.y>(e.originY-192)*256;e.frame=near&&e.vy>=0?0:Math.floor(e.ticks/(near?8:4))%2;}
export function stepBuzz(g,e){
 if(e.mode==='wait'){
  if(--e.wait>=0)return;
  if(e.flags===2){projectile(g,e,{vx:e.direction*512,vy:512,delay:15,x:e.x+e.direction*24*256,y:e.y+28*256});e.flags=1;e.wait=59;e.frame=2;}
  else{e.mode='fly';e.wait=127;e.vx=e.direction*1024;e.frame=1;}
 }else{
  if(--e.wait<0){e.flags=0;e.direction=-e.direction;e.wait=59;e.vx=0;e.mode='wait';e.frame=0;return;}
  e.x+=e.vx;
  if(!e.flags&&Math.abs(g.player.x-e.x)<96*256&&visible(g.player,e.x/256,e.y/256,0)){e.flags=2;e.wait=29;e.vx=0;e.mode='wait';e.frame=0;}
 }
}
function crabFrame(e){const a=e.angle??0;if(a<6||a>=250)return 0;return 2;}
export function stepCrab(g,e,world){
 if(e.mode==='fall'){e.y+=e.vy;e.vy+=56;const f=world.probe(Math.floor(e.x/256),Math.floor(e.y/256)+16);if(f.distance<0){e.y+=f.distance*256;e.vy=0;e.angle=f.angle;e.mode='wait';}return;}
 if(e.mode==='wait'){
  if(--e.wait>=0)return;
  if(e.flags&2){e.flags&=~2;e.wait=59;e.frame=4;for(const direction of [-1,1])projectile(g,e,{vx:direction*256,vy:-1024,gravity:56,kind:'crab',x:e.x+direction*16*256});return;}
  e.flags|=2;e.direction=-e.direction;e.vx=e.direction*128;e.wait=127;e.mode='walk';
 }else{
  if(--e.wait<0){e.mode='wait';e.wait=59;e.vx=0;e.frame=crabFrame(e);return;}
  e.x+=e.vx;e.flags^=1;
  if(!(e.flags&1)){const d=world.probe(Math.floor(e.x/256)+e.direction*16,Math.floor(e.y/256)+16).distance;if(d< -8||d>=12){e.mode='wait';e.wait=59;e.vx=0;}}
  else{const f=world.probe(Math.floor(e.x/256),Math.floor(e.y/256)+16);e.y+=f.distance*256;e.angle=f.angle;}
  e.frame=Math.floor(e.ticks/16)%3===2?crabFrame(e):crabFrame(e)?3:1;
 }
}
function stepNewtron(g,e,world){
 if(e.mode==='hidden'){e.frame=10;if(Math.abs(g.player.x-e.x)<128*256){e.mode='appear';e.wait=0;e.direction=g.player.x>=e.x?1:-1;}return;}
 if(e.mode==='appear'){
  e.wait++;e.direction=g.player.x>=e.x?1:-1;
  if(e.sub===1){const frames=[0,1,1,2,1,1,0];e.frame=frames[Math.min(6,Math.floor(e.wait/20))];if(e.wait>=60&&!e.fired){e.fired=true;projectile(g,e,{vx:e.direction*512,x:e.x+e.direction*20*256,y:e.y-8*256});}if(e.wait>=140){e.mode='gone';e.defeated=true;e.vanished=true;}return;}
  e.frame=[0,1,3,4,5][Math.min(4,Math.floor(e.wait/20))];if(e.wait>=60){e.mode='fall';e.vy=0;}return;
 }
 if(e.mode==='fall'){e.y+=e.vy;e.vy+=56;const d=world.probe(Math.floor(e.x/256),Math.floor(e.y/256)+16).distance;if(d<0){e.y+=d*256;e.vy=0;e.vx=e.direction*512;e.mode='floor';}return;}
 e.x+=e.vx;if(e.mode==='floor'){const d=world.probe(Math.floor(e.x/256),Math.floor(e.y/256)+16).distance;if(d< -8||d>=12)e.mode='air';else e.y+=d*256;}e.frame=6+Math.floor(e.ticks/3)%2;
}
function updateEnemies(g,terrain){const p=g.player;
 for(const e of g.objects.enemies){if(e.defeated)continue;const range=Math.abs(e.originX-(p.cameraX+160))<640;
  if(!range){e.active=false;e.mode='dormant';continue;}if(!e.active){e.active=true;initializeEnemy(e);}e.ticks++;
  if(e.kind==='moto')stepMotobug(e,terrain);else if(e.kind==='buzz')stepBuzz(g,e);else if(e.kind==='chopper')stepChopper(e);else if(e.kind==='crab')stepCrab(g,e,terrain);else stepNewtron(g,e,terrain);
 }
 for(const q of g.objects.projectiles){if(q.delay>0){q.delay--;if(q.parent.defeated)q.life=0;continue;}q.x+=q.vx;q.y+=q.vy;q.vy+=q.gravity;q.life--;}
 g.objects.projectiles=g.objects.projectiles.filter(q=>q.life>0&&q.y<terrain.height*256&&visible(p,q.x/256,q.y/256,256));
}
function updatePlatforms(g,bytes){const p=g.player,osc=oscillate(g.oscillator);
 for(const o of g.objects.platforms){const active=Math.abs(o.originX-p.cameraX-160)<640;if(!active){o.active=false;continue;}if(!o.active){Object.assign(o,{active:true,x:o.originX,y:o.originY,rawY:o.originY,solid:true,fallen:false,falling:false,collapse:null,delay:0,vy:0,nudge:0});}
  const oldX=o.x,oldTop=platformTop(o,p.x/256,bytes),on=p.standingOn===o.id&&p.grounded;
  o.nudge=clamp(o.nudge+(on?4:-4),0,64);
  if(o.kind==='swing'){Object.assign(o,swingPosition(bytes,o,osc));}
  else if(o.kind==='ledge'){if(on&&o.collapse===null)o.collapse=7;if(o.collapse!==null&&--o.collapse<0&&!o.fallen){o.fallen=true;o.solid=false;for(let piece=0;piece<25;piece++)g.objects.fragments.push({kind:'ledge',x:o.x,y:o.y,flip:o.flip,sub:o.sub+2,piece,delay:bytes[0x8500+piece],vy:0,life:120});signal(g,'collapse');}}
  else if(o.falling){o.rawY+=o.vy/256;o.vy+=56;if(--o.delay<=0)o.solid=false;if(o.rawY>1280)o.fallen=true;}
  else if((o.sub&15)===3){if(on&&o.delay===0)o.delay=30;if(o.delay>0&&--o.delay===0){o.falling=true;o.delay=32;}}
  else{const motion=osc-64,sub=o.sub&15;if(sub===1)o.x=o.originX+motion;if(sub===5)o.x=o.originX-motion;if(sub===2)o.rawY=o.originY+motion;if(sub===6)o.rawY=o.originY-motion;if(sub===10)stepLargePlatform(o,osc);}
  if(o.kind==='platform')o.y=o.rawY+((calcSine(new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),o.nudge).sine*4)>>8);
  const newTop=platformTop(o,p.x/256+o.x-oldX,bytes);
  if(on&&newTop!==null&&oldTop!==null){p.x+=(o.x-oldX)*256;p.y+=(newTop-oldTop)*256;}
  else if(on){p.standingOn=null;p.grounded=false;p.vy=o.vy??0;}
 }
}
function attachSurface(g,bytes){const p=g.player;if(!p.grounded||p.dead){p.standingOn=null;return;}const feet=p.y/256+(p.radius??19);
 const candidates=surfaces(g,bytes,p.x/256).filter(s=>Math.abs(s.y-feet)<=3);
 const s=candidates[0];p.standingOn=s?.o.id??null;if(s){p.y=(Math.floor(s.y)-(p.radius??19))*256+(p.y&255);p.angle=0;p.vy=0;}
}
function boxes(g,bytes){const p=g.player,w=p.widthRadius??9,h=p.radius??19;
 for(const o of g.objects.items){const x=p.x/256,y=p.y/256;const b=solidBox(o);if(!b)continue;
  if(o.kind==='monitor'&&(p.rolling||isInvincible(p))&&p.vy>=0)continue;
  if(Math.abs(x-b.x)>=b.hw+w||Math.abs(y-b.y)>=b.hh+h-2)continue;
  if(o.kind==='smash'&&p.rolling&&Math.abs(p.vx)>=0x480&&Math.abs((p.framePrevX??p.x)/256-o.x)>=16){smashWall(g,o,bytes,p.vx>0?1:-1);p.x+=p.vx>0?1024:-1024;continue;}
  if((p.framePrevY??p.y)/256-h>=b.y+b.hh-3&&p.vy<0&&!b.sideOnly){p.y=(b.y+b.hh+h)*256;p.vy=0;if(o.kind==='monitor'){o.falling=true;o.vy=-384;}continue;}
  if(!b.sideOnly&&y+h<=b.y-b.hh+6)continue;
  const side=(p.framePrevX??p.x)/256<b.x?-1:1;p.x=(b.x+side*(b.hw+w))*256;p.vx=0;p.inertia=0;if(p.grounded)p.pushing=true;
 }
}
export function hurtAct1(g,bytes,sourceX,{fatal=false}={}){const p=g.player;if(p.dead||g.phase!=='play')return false;if(!fatal&&(p.hurt||p.invulnerable>0||isInvincible(p)))return false;
 if(fatal){p.dead=true;p.grounded=false;p.vx=0;p.vy=-1792;p.deathTicks=0;p.rolling=false;p.jumping=false;signal(g,'death');}
 else if(p.shield){p.shield=false;p.invulnerable=120;p.hurt=true;p.grounded=false;p.rolling=false;p.jumping=false;p.radius=19;p.widthRadius=9;p.vx=p.x/256<sourceX?-512:512;p.vy=-1024;p.inertia=0;p.angle=0;signal(g,'damage');}
 else{damagePlayer(bytes,g.objects,g.session,p,sourceX);signal(g,p.dead?'death':'damage');}
 p.standingOn=null;g.combo=0;return true;
}
function defeat(g,e){e.defeated=true;g.objects.kills++;g.combo++;const value=g.combo>=16?10000:[100,200,500,1000][Math.min(3,g.combo-1)];addScore(g,value);g.objects.effects.push({x:e.x/256,y:e.y/256,life:24});g.objects.animals.push({x:e.x,y:e.y,vx:-512,vy:-1024,age:0,kind:g.objects.kills%2?'animal':'rabbit'});g.objects.points.push({x:e.x/256,y:e.y/256,value,life:90});signal(g,'enemy');}
function collisions(g,bytes){const p=g.player;if(p.dead||p.hurt)return;
 for(const e of g.objects.enemies){if(!e.active||e.defeated||['hidden','dormant','fall'].includes(e.mode)&&e.kind!=='chopper')continue;
  if(e.kind==='newtron'&&(e.sub===0&&!['floor','air'].includes(e.mode)||e.sub===1&&![1,2].includes(e.frame)))continue;
  const eHeight=e.kind==='newtron'&&e.frame>=4?8:16;
  if(Math.abs(p.x-e.x)>(p.widthRadius+20)*256||Math.abs(p.y-e.y)>(p.radius+eHeight-4)*256)continue;
  if(p.rolling||isInvincible(p)){defeat(g,e);if(!p.grounded&&!isInvincible(p)){if(p.vy<0)p.vy+=256;else if(p.y<e.y)p.vy=-p.vy;else p.vy-=256;}}
  else hurtAct1(g,bytes,e.x/256);
 }
 for(const q of g.objects.projectiles)if(!q.delay&&Math.abs(p.x-q.x)<(p.widthRadius+6)*256&&Math.abs(p.y-q.y)<(p.radius+6)*256)hurtAct1(g,bytes,q.x/256);
 for(const o of g.objects.items){if(!o.active)continue;if(o.timer>0)o.timer--;
  const dx=p.x/256-o.x,dy=p.y/256-o.y;
  if(o.kind==='helix'){for(let i=0;i<o.sub;i++){const sx=o.x-Math.floor(o.sub/2)*16+i*16,frame=helixFrame(p.ticks,i);if(frame===0&&Math.abs(p.x/256-sx)<p.widthRadius+4&&Math.abs(p.y/256-o.y)<p.radius+16)hurtAct1(g,bytes,sx);}}
  if(o.kind==='capsule'&&o.sub===1&&!o.used&&g.boss?.state==='gone'&&p.grounded&&Math.abs(dx)<=12&&Math.abs(p.y/256+p.radius-(o.y-8))<=4){o.used=true;o.y+=8;g.phase='capsule';g.phaseTicks=0;p.grounded=false;p.standingOn=null;}
  if(o.kind==='spikes'){const width=[20,16,4,28,64,16][o.sub>>4]??20;if(Math.abs(dx)<width+p.widthRadius&&Math.abs(dy)<=16+p.radius+1)hurtAct1(g,bytes,o.x);}
  if(o.kind==='spring'&&!o.timer&&(o.sub&16)&&Math.abs(dx)<p.widthRadius+10&&Math.abs(dy)<p.radius+12){const dir=o.flip?-1:1;p.vx=p.inertia=dir*(o.sub&2?2560:4096);p.facing=dir;p.lockTime=15;p.pushing=false;p.spinCharging=false;p.spinCharge=0;o.timer=16;signal(g,'spring');}
  if(o.kind==='spring'&&!o.timer&&!(o.sub&16)&&Math.abs(dx)<16+p.widthRadius&&(p.framePrevY/256+(p.radius??19))<=o.y-8+4&&p.y/256+(p.radius??19)>=o.y-8-2&&p.vy>=0){
   p.vy=o.sub&2?-2560:-4096;p.grounded=false;p.jumping=false;p.rollJump=false;if(p.rolling){p.rolling=false;p.y-=5*256;}p.radius=19;p.widthRadius=9;p.pose='spring';p.standingOn=null;p.wasJump=true;o.timer=16;signal(g,'spring');
  }
  if(o.kind==='monitor'&&!o.broken&&Math.abs(dx)<p.widthRadius+15&&Math.abs(dy)<p.radius+15&&p.vy>=0&&(p.rolling||isInvincible(p))){
   o.broken=true;o.rewardTicks=33;g.objects.effects.push({x:o.x,y:o.y,life:24});if(!p.grounded&&p.vy>0)p.vy=-p.vy;signal(g,'enemy');
  }
  if(o.kind==='checkpoint'&&Math.abs(dx)<8&&dy>=-64&&dy<40&&(g.checkpoint?.id??0)<o.sub){o.used=true;g.checkpoint={id:o.sub,x:Math.floor(p.x/256),y:Math.floor(p.y/256),ticks:g.session.ticks,cameraX:p.cameraX,cameraY:p.cameraY};signal(g,'checkpoint');g.objects.event='Checkpoint ativado';g.objects.eventTicks=120;}
  if(o.kind==='bonus'&&!o.used&&Math.abs(dx)<16&&Math.abs(dy)<16){o.used=true;o.timer=120;const value=[0,10000,1000,100][o.sub]??0;addScore(g,value);g.objects.points.push({x:o.x,y:o.y,value,life:120});signal(g,'bonus');}
  if(o.kind==='giant'&&canEnterSpecial(g)&&Math.abs(dx)<32&&Math.abs(dy)<48){enterSpecial(g,o);return;}
  if(o.kind==='sign'&&!o.used&&dx>0&&dx<256){o.used=true;g.phase='sign';g.phaseTicks=180;signal(g,'signpost');}
 }
}
function updateExtras(g,bytes,terrain){const p=g.player;
 for(const o of g.objects.items){o.active=Math.abs(o.x-p.cameraX-160)<640;
  if(o.kind==='waterfall'&&o.active&&(p.ticks&63)===0)signal(g,'waterfall');
  if(o.kind==='monitor'&&o.falling&&!o.broken){o.y+=o.vy/256;o.vy+=56;const d=terrain.probe(Math.floor(o.x),Math.floor(o.y)+15).distance;if(d<0){o.y+=d;o.falling=false;o.vy=0;}}
  if(o.rewardTicks>0&&--o.rewardTicks===0){if(o.sub===2){g.lives++;signal(g,'extraLife');}else if(o.sub===3){p.shoes=1200;signal(g,'speedup');}else if(o.sub===4){p.shield=true;signal(g,'shield');}else if(o.sub===5){p.invincible=1200;signal(g,'invincible');}else if(o.sub===6){g.session.count+=10;awardRingLives(g);signal(g,'ring');}}
 }
 for(const a of g.objects.animals){if(a.releaseDelay>0){a.releaseDelay--;continue;}a.age++;a.x+=a.vx;a.y+=a.vy;a.vy+=a.kind==='animal'?24:56;if(a.vy>=0){const d=terrain.probe(Math.floor(a.x/256),Math.floor(a.y/256)+12).distance;if(d<0&&d>=-16){a.y+=d*256;a.vy=a.kind==='animal'?-1024:-1024;}}}
 g.objects.animals=g.objects.animals.filter(a=>a.age<360&&visible(p,a.x/256,a.y/256,256));
 for(const a of g.objects.fragments){if(a.delay>0)a.delay--;else{a.x+=(a.vx??0)/256;a.y+=a.vy/256;a.vy+=a.kind==='smash'?112:56;}a.life--;}
 for(const a of g.objects.effects)a.life--;for(const a of g.objects.points){a.y-=0.5;a.life--;}
 g.objects.fragments=g.objects.fragments.filter(a=>a.life>0);g.objects.effects=g.objects.effects.filter(a=>a.life>0);g.objects.points=g.objects.points.filter(a=>a.life>0);if(g.objects.eventTicks>0)g.objects.eventTicks--;
 if(p.invincible>0&&--p.invincible===0)signal(g,g.boss?.hits>0?'boss':'greenHill');if(p.shoes>0&&--p.shoes===0)signal(g,'speedNormal');
}
export function respawnAct1(g,bytes,terrain){
 const lives=g.lives-1;if(lives<=0){g.lives=0;g.phase='gameover';g.phaseTicks=0;return g;}
 return newGhzGame(bytes,terrain,g.act,{score:g.score,lives,nextScoreLife:g.nextScoreLife,checkpoint:g.checkpoint,continueCount:g.continueCount,completedActs:g.completedActs,emeralds:g.emeralds,specialCursor:g.specialCursor,specialHistory:g.specialHistory});
}
export function stepAct1Game(g,input,terrain,bytes,rom){
 terrain=g.terrain??terrain;g.soundEvents=[];const p=g.player,spec=g.spec??ACT1;
 if(g.phase==='special-complete'){const pressed=input.jump&&!g.ss.wasJump;g.ss.wasJump=!!input.jump;if(pressed&&g.emeralds.length<6){const id=chooseSpecial(g.emeralds,g.specialCursor);g.ss=newSpecial(bytes,id);g.specialCursor=(id+1)%6;g.phase='special';signal(g,'special');}return g;}
 if(g.phase==='gameover'||g.phase==='complete')return g;
 if(g.phase==='special'||g.phase==='special-entry')return stepSpecialGame(g,input,bytes,rom);
 if(g.phase==='title'){if(--g.phaseTicks<=0)g.phase='play';p.ticks++;return g;}
 if(g.phase==='capsule'){
  updateExtras(g,bytes,terrain);stepTerrainPlayer(p,{right:true},g.world,rom);p.cameraY=ARENA.y;
  if(++g.phaseTicks===60){for(const o of g.objects.items)if(o.kind==='capsule')o.opened=true;for(let i=0;i<8;i++)g.objects.animals.push({x:(11104-28+i*7)*256,y:930*256,vx:(i%2?1:-1)*512,vy:-1024,age:0,releaseDelay:154-i*8,kind:i%2?'animal':'rabbit'});signal(g,'enemy');}
  if(g.phaseTicks<60&&g.phaseTicks%8===0)g.objects.effects.push({x:11104+(g.phaseTicks*13%64)-32,y:900+(g.phaseTicks%24),life:24});
  if(g.phaseTicks>60&&g.phaseTicks<=210&&g.phaseTicks%8===0){const i=g.phaseTicks>>3;g.objects.animals.push({x:(11104+(i*13%48)-24)*256,y:930*256,vx:(i%2?1:-1)*512,vy:-1024,age:0,releaseDelay:12,kind:i%2?'animal':'rabbit'});}
  if(g.phaseTicks>=210&&g.objects.animals.length===0){g.phase='results';g.phaseTicks=0;g.results={time:timeBonus(g.session.ticks),rings:g.session.count*100,total:0,ticks:0};signal(g,'clear');}return g;
 }
 if(g.phase==='sign'){
  updateExtras(g,bytes,terrain);if(canEnterSpecial(g)){stepTerrainPlayer(p,input,g.world,rom);for(const o of g.objects.items)if(o.kind==='giant'&&Math.abs(p.x/256-o.x)<32&&Math.abs(p.y/256-o.y)<48){enterSpecial(g,o);return g;}}else{p.vx=1536;p.inertia=1536;stepTerrainPlayer(p,{right:true},g.world,rom);}
  if(--g.phaseTicks<=0){g.phase='results';g.phaseTicks=0;g.results={time:timeBonus(g.session.ticks),rings:g.session.count*100,total:0,ticks:0};signal(g,'clear');}return g;
 }
 if(g.phase==='results'){
  const r=g.results;r.ticks++;
  if(r.ticks>90){let points=0;for(const field of ['time','rings']){const take=Math.min(100,r[field]);r[field]-=take;points+=take;}if(points){r.total+=points;addScore(g,points);if(r.ticks%4===0)signal(g,'cash');}else if(++g.phaseTicks===1)signal(g,'bonus');if(g.phaseTicks>=120)return nextGhzAct(g,bytes);}
  return g;
 }
 if(p.dead){stepDamageMotion(p,g.world);stepAnimation(p,rom);if(p.restart)return respawnAct1(g,bytes,terrain);return g;}
 const wasGrounded=p.grounded;p.framePrevX=p.x;p.framePrevY=p.y;p.fell=false;
 if(p.invulnerable>0&&!p.hurt)p.invulnerable--;
 updateBossEncounter(g,bytes);updatePlatforms(g,bytes);updateExtras(g,bytes,terrain);stepBridges(bytes,g.objects,p);updateEnemies(g,terrain);
 if(stepDamageMotion(p,g.world)){updateCamera(p,terrain);stepAnimation(p,rom);}else stepTerrainPlayer(p,input,g.world,rom);
 if(p.fell||p.y>terrain.height*256){p.x=p.framePrevX;p.y=p.framePrevY;hurtAct1(g,bytes,p.x/256,{fatal:true});}
 if(!wasGrounded&&p.grounded)g.combo=0;
 boxes(g,bytes);alignBridge(g.objects,p);attachSurface(g,bytes);
 if(!p.dead){const before=g.session.count;stepRings(g.session,p);if(g.session.count>before){signal(g,'ring');awardRingLives(g);}collisions(g,bytes);bossContact(g,bytes);}
 if(g.act===3&&g.boss){if(!p.dead)p.x=clamp(p.x,(p.sectionStart??20)*256,(p.sectionEnd-12)*256);p.cameraX=Math.max(ARENA.x,Math.min(p.cameraX,p.sectionEnd-320));p.cameraY=ARENA.y;}
 stepLostRings(g.objects,g.session,p,terrain);awardRingLives(g);
 if(g.session.ticks>=36000)hurtAct1(g,bytes,p.x/256,{fatal:true});
 return g;
}

export const helixFrame=(ticks,index)=>(index-Math.floor(ticks/12))&7;
function updateBossEncounter(g,bytes){if(g.act!==3)return;const p=g.player;
 if(!g.boss&&p.cameraX>=ARENA.x){g.boss=newBoss();p.sectionStart=ARENA.x+20;p.sectionEnd=ARENA.x+320;p.cameraX=ARENA.x;p.cameraY=ARENA.y;signal(g,'boss');}
 const b=g.boss;if(!b)return;const old=b.state;stepBoss(b,new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength));
 if(b.state==='explode'&&b.age%8===0){g.objects.effects.push({x:b.drawX+(b.age*13%64)-32,y:b.drawY+b.age%32,life:24});signal(g,'enemy');}
 if(b.state==='escape'||b.state==='gone')p.sectionEnd=Math.min(ARENA.end+320,p.sectionEnd+2);
 if(old==='recover'&&b.timer===48)signal(g,'greenHill');
}
function bossContact(g,bytes){const b=g.boss,p=g.player;if(!b||b.hits<=0||p.dead||p.hurt)return;
 const chain=bossChain(b,new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)),ball=chain.at(-1);
 if(ball&&Math.abs(p.x/256-ball.x)<p.widthRadius+20&&Math.abs(p.y/256-ball.y)<p.radius+20)hurtAct1(g,bytes,ball.x);
 if(b.flash||Math.abs(p.x/256-b.drawX)>=p.widthRadius+24||Math.abs(p.y/256-b.drawY)>=p.radius+24)return;
 if(p.rolling||isInvincible(p)){b.hits--;b.flash=32;signal(g,'bossHit');if(!p.grounded){p.vy=p.y/256<b.drawY?-Math.abs(p.vy):Math.abs(p.vy);if(p.vy===0)p.vy=-1024;}if(!b.hits){addScore(g,1000);b.state='explode';b.timer=179;signal(g,'enemy');}}
 else hurtAct1(g,bytes,b.drawX);
}

export const canEnterSpecial=g=>g.act<3&&g.session.count>=50&&(g.emeralds?.length??0)<6;
export function enterSpecial(g,o){g.phase='special-entry';g.phaseTicks=45;g.results={total:0};g.player.spinCharging=false;g.player.spinCharge=0;if(o)o.used=true;signal(g,'enterSS');}
export function stepSpecialGame(g,input,bytes,rom){
 if(g.phase==='special-entry'){if(--g.phaseTicks<=0){const id=chooseSpecial(g.emeralds,g.specialCursor);if(id===null)return nextGhzAct(g,bytes);g.ss=newSpecial(bytes,id);g.specialCursor=(id+1)%6;g.phase='special';signal(g,'special');}return g;}
 const s=g.ss;if(s.phase!=='results'){
  stepSpecial(s,input,rom);for(const e of s.events){if(e==='extraLife')g.lives++;signal(g,e);}
  if(s.rings>=50&&!s.continueAwarded){s.continueAwarded=true;g.continueCount++;signal(g,'continue');}
  for(const n of [100,200])if(s.rings>=n&&!s.ringLives.includes(n)){s.ringLives.push(n);g.lives++;signal(g,'extraLife');}
  if(s.won&&!g.emeralds.includes(s.emerald)){g.emeralds.push(s.emerald);}
 }else{
  s.timer++;if(s.timer>90){const take=Math.min(100,s.remainingBonus);if(take){s.remainingBonus-=take;s.bonus+=take;addScore(g,take);if(s.timer%4===0)signal(g,'cash');}else if(s.timer>210+s.rings){g.specialHistory.push({stage:s.id,won:s.won,rings:s.rings,bonus:s.bonus,emeralds:[...g.emeralds]});if(g.specialPractice){g.phase='special-complete';return g;}return nextGhzAct(g,bytes);}}
 }return g;
}
