import{nemesis}from'./codecs.js?v=0.15.0';
import{calcSine}from'./core.js?v=0.15.0';
import{mapping,palette,rasterSprite}from'./sprites.js?v=0.15.0';
export const OBJECT_ROM=Object.freeze({layout:0x6b096,bridgeArt:0x2f582,bridgeMap:0x7934,bendMax:0x76cc,bendAlign:0x77dc,motoArt:0x37582,motoMap:0xf7a0,explosionArt:0x39ab8,explosionMap:0x8ec6});
export function readObjects(bytes,end=2048,layout=OBJECT_ROM.layout){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),out=[];for(let at=layout;at+6<=bytes.length;at+=6){const x=v.getUint16(at);if(x===65535)break;if(x>=end)continue;const rawY=v.getUint16(at+2);out.push({id:at.toString(16),type:bytes[at+4]&127,x,y:rawY&4095,flip:!!(rawY&0x4000),sub:bytes[at+5]});}return out;}
export function newObjects(bytes,end=2048,layout=OBJECT_ROM.layout){const list=readObjects(bytes,end,layout);return {bridges:list.filter(o=>o.type===0x11).map(o=>({...o,count:o.sub,nudge:0,current:0,logs:Array(o.sub).fill(o.y)})),stumps:list.filter(o=>o.type===0x1c),enemies:list.filter(o=>o.type===0x40).map(o=>({...o,x:o.x*256,y:o.y*256,vx:0,vy:0,mode:'dormant',wait:0,direction:-1,ticks:0,smokeTime:0,defeated:false})),smoke:[],effects:[],lost:[],kills:0,event:'',eventTicks:0};}
export function bendBridge(bytes,b){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),sine=calcSine(v,b.nudge).sine,depth=bytes[OBJECT_ROM.bendMax+b.count*16+b.current],right=b.count-b.current-1;return Array.from({length:b.count},(_,i)=>{const at=i<=b.current?b.current*16+i:right*16+b.count-1-i;return b.y+Math.floor((bytes[OBJECT_ROM.bendAlign+at]+1)*depth*sine/65536);});}
function bridgeLog(b,x){const index=Math.floor((x-(b.x-Math.floor(b.count/2)*16-8))/16);return index>=0&&index<b.count?index:-1;}
export function bridgeAt(state,x,feet,tolerance=2){for(const b of state.bridges){const index=bridgeLog(b,x);if(index>=0&&Math.abs(b.logs[index]-8-feet)<=tolerance)return {bridge:b,index,top:b.logs[index]-8};}return null;}
export function stepBridges(bytes,state,p){const contact=!p.dead&&p.grounded?bridgeAt(state,p.x/256,p.y/256+(p.radius??19),4):null;
 for(const b of state.bridges){const old=contact?.bridge===b?b.logs[contact.index]:0;if(contact?.bridge===b){b.current=contact.index;b.nudge=Math.min(64,b.nudge+4);}else b.nudge=Math.max(0,b.nudge-4);b.logs=bendBridge(bytes,b);if(contact?.bridge===b)p.y+=(b.logs[contact.index]-old)*256;}
}
export function withBridges(world,state){return {...world,probe(x,y,options={}){const base=world.probe(x,y,options);if((options.axis||'floor')!=='floor'||(options.step??16)!==16||(options.solidBit??13)!==13)return base;
 for(const b of state.bridges){const index=bridgeLog(b,x);if(index<0)continue;const distance=b.logs[index]-8-y;if(distance>=-16&&distance<=31&&distance<base.distance)return {distance,angle:0};}return base;
}};}
export function alignBridge(state,p){if(p.dead||!p.grounded)return;const contact=bridgeAt(state,p.x/256,p.y/256+(p.radius??19),8);if(contact){p.y=(contact.top-(p.radius??19))*256+(p.y&255);p.angle=0;p.vy=0;}}
export function stepMotobug(e,world){
 if(e.defeated||e.mode==='dormant')return;e.ticks++;
 if(e.mode==='fall'){e.y+=e.vy;e.vy+=56;const floor=world.probe(Math.floor(e.x/256),Math.floor(e.y/256)+14).distance;if(floor<0){e.y+=floor*256;e.vy=0;e.mode='wait';e.wait=0;e.direction=e.flip?-1:1;}return;}
 if(e.mode==='wait'){if(--e.wait<0){e.direction=-e.direction;e.vx=e.direction*256;e.mode='drive';}return;}
 e.x+=e.vx;const floor=world.probe(Math.floor(e.x/256),Math.floor(e.y/256)+14).distance;
 if(floor< -8||floor>=12){e.mode='wait';e.wait=59;e.vx=0;}else e.y+=floor*256;
}
export function stepEnemies(state,p,world){
 for(const e of state.enemies){if(e.mode==='dormant'&&e.x/256<p.cameraX+448)e.mode='fall';stepMotobug(e,world);if(e.mode==='drive'&&++e.smokeTime>=16){e.smokeTime=0;state.smoke.push({x:e.x/256,y:e.y/256,flip:e.direction>0,life:24});}}
 for(const s of state.smoke)s.life--;state.smoke=state.smoke.filter(s=>s.life>0);
 for(const e of state.effects)e.life--;state.effects=state.effects.filter(e=>e.life>0);
 if(state.eventTicks>0)state.eventTicks--;
}
function tell(state,text){state.event=text;state.eventTicks=120;}
export function scatterRings(bytes,state,p,count){const rom=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let spread=0x288,vx=0,vy=0;
 for(let i=0;i<Math.min(32,count);i++){if(spread>=0){const trig=calcSine(rom,spread&255),boost=spread>>8;vx=trig.sine<<boost;vy=trig.cosine<<boost;const low=(spread&255)+16;spread=(spread&0xff00)|(low&255);if(low>255)spread=(spread-128)&65535;}
  state.lost.push({x:p.x,y:p.y,vx,vy,age:0,collected:false,spark:0});vx=-vx;spread=(((-spread)&65535)<<16)>>16;
 }
}
export function damagePlayer(bytes,state,session,p,enemyX){if(p.dead||p.hurt||p.invulnerable>0)return false;
 p.grounded=false;p.jumping=false;p.rolling=false;p.rollJump=false;p.radius=19;p.widthRadius=9;p.angle=0;p.inertia=0;
 if(session.count){scatterRings(bytes,state,p,session.count);session.count=0;p.vx=p.x/256<enemyX?-512:512;p.vy=-1024;p.hurt=true;p.invulnerable=120;tell(state,'Dano! Recupere os anéis espalhados.');}
 else{p.vx=0;p.vy=-1792;p.dead=true;p.deathTicks=0;tell(state,'Sem anéis! Sonic morreu. O trecho vai reiniciar.');}
 return true;
}
export function hitEnemies(bytes,state,session,p){if(p.dead||p.hurt)return;for(const e of state.enemies){if(e.defeated||!['drive','wait'].includes(e.mode))continue;const ex=e.x/256,ey=e.y/256;
 if(ex<p.cameraX-20||ex>p.cameraX+340||ey<p.cameraY-16||ey>p.cameraY+240)continue;
 if(Math.abs(p.x/256-ex)>28||Math.abs(p.y/256-ey)>(p.grounded?32:27))continue;
 if(p.rolling||(!p.grounded&&p.jumping)){e.defeated=true;state.kills++;state.effects.push({x:ex,y:ey,life:24});if(!p.grounded){if(p.vy<0)p.vy+=256;else if(p.y/256<ey)p.vy=-p.vy;else p.vy-=256;}tell(state,'Motobug derrotado!');}
 else if(!p.invulnerable)damagePlayer(bytes,state,session,p,ex);
}}
export function stepDamageMotion(p,world){if(!p.dead&&!p.hurt)return false;p.x+=p.vx;p.y+=p.vy;p.vy+=p.dead?56:48;p.ticks++;
 if(p.dead){p.deathTicks++;p.restart=p.deathTicks>=120;return true;}
 p.x=Math.max(20*256,p.x);if(p.vy>=0){const x=Math.floor(p.x/256),y=Math.floor(p.y/256)+19;const floor=Math.min(world.probe(x-9,y).distance,world.probe(x+9,y).distance);if(floor<0&&floor>=-Math.max(16,(p.vy>>8)+8)){p.y+=floor*256;p.vx=p.vy=p.inertia=0;p.grounded=true;p.hurt=false;}}
 if(p.y>world.height*256)p.restart=true;return true;
}
export function stepLostRings(state,session,p,world){for(let i=0;i<state.lost.length;i++){const r=state.lost[i];r.age++;if(r.collected){if(r.spark)r.spark--;continue;}r.x+=r.vx;r.y+=r.vy;r.vy+=24;
  if(r.vy>=0&&(r.age+i)%4===0){const d=world.probe(Math.floor(r.x/256),Math.floor(r.y/256)+8).distance;if(d<0&&d>=-16){r.y+=d*256;r.vy=-(r.vy-(r.vy>>2));}}
  if(r.age>=1&&(p.invulnerable||0)<90&&!p.dead&&Math.abs(p.x-r.x)<=14*256&&Math.abs(p.y-r.y)<=22*256){r.collected=true;r.spark=24;session.count++;tell(state,'Anel recuperado!');}
 }state.lost=state.lost.filter(r=>r.age<255&&r.y<world.height*256&&(!r.collected||r.spark>0));}
export function createObjectSprites(bytes){const bridge=nemesis(bytes,OBJECT_ROM.bridgeArt),moto=nemesis(bytes,OBJECT_ROM.motoArt);return {bridge:Array.from({length:3},(_,i)=>rasterSprite(bridge,mapping(bytes,OBJECT_ROM.bridgeMap,i),palette(bytes,0x23a8+32))),explosion:Array.from({length:5},(_,i)=>rasterSprite(nemesis(bytes,OBJECT_ROM.explosionArt),mapping(bytes,OBJECT_ROM.explosionMap,i),palette(bytes,0x2388))),moto:Array.from({length:7},(_,i)=>rasterSprite(moto,mapping(bytes,OBJECT_ROM.motoMap,i),palette(bytes,0x2388)))};}
