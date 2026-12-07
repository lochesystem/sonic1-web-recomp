import{calcSine}from'./core.js?v=0.14.0';
export const ARENA={x:0x2960,y:0x300,end:0x2ac0};
export function newBoss(){return{x:(ARENA.x+256)*256,y:(ARENA.y-128)*256,drawX:ARENA.x+256,drawY:ARENA.y-128,vx:0,vy:0,state:'enter',timer:0,hits:8,flash:0,sine:0,flip:false,age:0,ball:null};}
export function stepBall(b){b.speed+=b.reverse?-8:8;b.angle=(b.angle+b.speed)&65535;if(b.speed===512)b.reverse=true;else if(b.speed===-512)b.reverse=false;}
export function bossChain(b,rom){if(!b.ball||b.hits<=0)return[];const trig=calcSine(rom,b.ball.angle>>8),anchor=b.ball.anchor;return[0,16,32,48,64,96].map(r=>{r=Math.min(r,b.ball.age);return{x:b.drawX+((trig.cosine*r)>>8),y:b.drawY+anchor+((trig.sine*r)>>8)};});}
// Ship state values/timers follow BGHZ_ShipStart..Escape in qualified REV00.
export function stepBoss(b,rom){b.age++;if(b.flash>0)b.flash--;const move=()=>{b.x+=b.vx;b.y+=b.vy;};
 if(b.state==='enter'){b.vy=256;move();if(b.y/256===ARENA.y+56){b.vy=0;b.state='approach';}}
 else if(b.state==='approach'){b.vx=-256;b.vy=-64;move();if(b.x/256===ARENA.x+160){b.vx=b.vy=0;b.state='wait';b.timer=119;b.ball={angle:0x4080,speed:-512,reverse:false,anchor:0,age:0,moving:false};}}
 else if(b.state==='wait'){if(--b.timer<0){b.state='move';b.timer=63;b.vx=256;if(b.x/256===ARENA.x+160){b.timer=127;b.vx=64;}}if(!b.flip)b.vx=-b.vx;}
 else if(b.state==='move'){if(--b.timer<0){b.flip=!b.flip;b.timer=63;b.state='wait';b.vx=0;}else move();}
 else if(b.state==='explode'){if(--b.timer<0){b.state='recover';b.timer=-38;b.vx=0;b.flip=true;}}
 else if(b.state==='recover'){b.timer++;if(b.timer<0)b.vy+=24;else if(b.timer===0)b.vy=0;else if(b.timer<48)b.vy-=8;else if(b.timer===48)b.vy=0;else if(b.timer>=56)b.state='escape';move();}
 else if(b.state==='escape'){b.vx=1024;b.vy=-64;move();if(b.x/256>ARENA.end+400)b.state='gone';}
 if(b.state!=='explode'){b.drawX=Math.floor(b.x/256);b.drawY=Math.floor(b.y/256)+(calcSine(rom,b.sine).sine>>6);b.sine=(b.sine+2)&255;}
 if(b.ball&&b.hits>0){const q=b.ball;q.age++;q.anchor=Math.min(32,q.anchor+1);if(q.age>=96&&b.state==='move')q.moving=true;if(q.moving)stepBall(q);}
}
