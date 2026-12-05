import{stepChopper,stepBuzz,oscillate,timeBonus}from'../web/ghz.js';
const chopper={y:1120*256,originY:1120,vy:-1792,ticks:0},buzz={x:1056*256,y:816*256,direction:-1,vx:0,wait:0,mode:'wait',flags:0,frame:0},osc={value:128,rate:0,down:false};
const chopperTrace=[],buzzTrace=[],oscTrace=[];const g={player:{x:20000*256,cameraX:0,cameraY:0},objects:{projectiles:[]}};
for(let t=0;t<1200;t++){chopper.ticks++;stepChopper(chopper);chopperTrace.push({y:chopper.y,vy:chopper.vy});g.player.cameraX=buzz.x/256-160;stepBuzz(g,buzz);buzzTrace.push({x:buzz.x,vx:buzz.vx,wait:buzz.wait,direction:buzz.direction,mode:buzz.mode});oscillate(osc);oscTrace.push({...osc});}
console.log(JSON.stringify({chopper:chopperTrace,buzz:buzzTrace,oscillator:oscTrace,timeBonuses:Array.from({length:2400},(_,i)=>timeBonus(i*15))}));
