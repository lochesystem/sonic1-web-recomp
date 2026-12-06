// Optional laboratory mechanic inspired by Spin Dash, not a Sonic 2 port.
// Charge is 8.8: tap adds 2 units, cap 8; release gives 8..12 px/tick.
export function cancelSpinDash(p){
 if(!p?.spinCharging)return;
 p.spinCharging=false;p.spinCharge=0;p.spinDashEvent=null;
 if(p.dead||p.hurt)return;
 if(p.radius===14){p.y-=5*256;p.radius=19;p.widthRadius=9;}
 p.rolling=false;p.pose='idle';p.inertia=p.vx=p.vy=0;p.wasJump=false;
}
export function stepSpinDash(p,input){
 p.spinDashEvent=null;
 if(!p.spinDashEnabled)return false;
 const floor=((p.angle+32)&192)===0;
 if(p.dead||p.hurt||!p.grounded||!floor||p.lockTime){p.spinCharging=false;p.spinCharge=0;return false;}
 const tap=!!input.jump&&!p.wasJump;
 if(!p.spinCharging){
  if(!input.down||!tap||p.rolling||Math.abs(p.inertia)>=128)return false;
  p.spinCharging=true;p.spinCharge=0;p.spinDirection=p.facing<0?-1:1;
  p.rolling=true;p.radius=14;p.widthRadius=7;p.y+=5*256;
 }
 if(!input.down){
  const speed=2048+(Math.floor(p.spinCharge/256)*128);
  p.inertia=p.spinDirection*speed;p.vx=p.inertia;p.vy=0;p.facing=p.spinDirection;p.pose='roll';p.wasJump=!!input.jump;
  p.spinCharging=false;p.spinCharge=0;p.spinDashEvent='launch';return false;
 }
 p.spinCharge=Math.max(0,p.spinCharge-(p.spinCharge>>5));
 if(tap){p.spinCharge=Math.min(2048,p.spinCharge+512);p.spinDashEvent='charge';}
 p.inertia=p.vx=p.vy=0;p.pose='roll';p.jumping=false;p.rollJump=false;p.pushing=false;
 if(p.animation)p.animation.timer=Math.min(1,p.animation.timer);
 return true;
}
