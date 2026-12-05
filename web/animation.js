// Animation scripts stay in the user's REV00 ROM; no copied frame sequences.
const TABLE=0x13b48;
export function animationId(p){
  if(p.dead)return 24;if(p.hurt)return 26;
  if(p.rolling)return 2;
  return {idle:5,balance:6,look:7,duck:8,brake:13,spring:16}[p.pose]??0;
}
export function stepAnimation(p,rom){
  const a=p.animation??={id:5,previous:255,index:0,timer:0,frame:1,flip:false,flipY:false};
  a.id=animationId(p);
  if(a.id!==a.previous){a.previous=a.id;a.index=0;a.timer=0;}
  let script=TABLE+rom.getUint16(TABLE+a.id*2),interval=rom.getInt8(script),offset=0;
  const speed=Math.abs(p.inertia);
  if(interval>=0){a.flip=p.facing<0;a.flipY=false;}
  a.timer=(a.timer-1)<<24>>24;if(a.timer>=0)return a;
  if(interval===-1){
    const angle=((p.facing<0?p.angle:(~p.angle&255))+16)&255;
    a.flipY=angle>=128;a.flip=(p.facing<0)!==a.flipY;
    if(p.pushing){script=0x13ba6;interval=Math.max(0,2048-speed)>>6;a.flip=p.facing<0;a.flipY=false;}
    else{const running=speed>=1536;script=running?0x13b8e:0x13b86;offset=((angle>>4)&6)*(running?2:3);interval=Math.max(0,2048-speed)>>8;}
  }else if(interval===-2){script=speed>=1536?0x13b9e:0x13b96;interval=Math.max(0,1024-speed)>>8;a.flip=p.facing<0;a.flipY=false;}
  else if(interval<0){script=0x13ba6;interval=Math.max(0,2048-speed)>>6;a.flip=p.facing<0;a.flipY=false;}
  a.timer=interval;
  let frame=rom.getUint8(script+1+a.index);
  if(frame===255){a.index=0;frame=rom.getUint8(script+1);}
  else if(frame===254){a.index=(a.index-rom.getUint8(script+2+a.index))&255;frame=rom.getUint8(script+1+a.index);}
  else if(frame===253){a.id=rom.getUint8(script+2+a.index);if(a.id===0)p.pose='walk';return a;}
  else if(frame>=128)return a;
  a.frame=(frame+offset)&255;a.index=(a.index+1)&255;return a;
}
