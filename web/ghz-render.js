import{blitSprite}from'./rings.js?v=0.11.4';
import{isInvincible}from'./ghz.js?v=0.11.4';
export function drawGhzObjects(pixels,g,sprite){
 const p=g.player,cx=Math.floor(p.cameraX),cy=Math.floor(p.cameraY),draw=(kind,frame,x,y,flip=false,flipY=false,alt=false)=>{
  if(x<cx-128||x>cx+448||y<cy-160||y>cy+384)return;
  blitSprite(pixels,sprite(kind,frame,alt),Math.floor(x)-cx,Math.floor(y)-cy,flip,flipY);
 };
 for(const o of g.objects.platforms)if(o.active&&!o.fallen)draw(o.kind,o.kind==='ledge'?o.sub:0,o.x,o.y,o.flip);
 for(const o of g.objects.items){if(!o.active)continue;
  if(o.kind==='monitor'){draw('monitor',o.broken?11:(Math.floor(p.ticks/8)%4===0?1:o.sub+2),o.x,o.y);if(o.rewardTicks>0)draw('monitor',o.sub+2,o.x,o.y-(33-o.rewardTicks)*2);}
  else if(o.kind==='spikes')draw('spikes',o.sub>>4,o.x,o.y,o.flip);
  else if(o.kind==='rock')draw('rock',0,o.x,o.y,o.flip);
  else if(o.kind==='edge')draw('edge',o.sub&15,o.x,o.y,o.flip);
  else if(o.kind==='spring')draw('spring',o.timer>0?Math.floor((16-o.timer)/4)%3:0,o.x,o.y,o.flip,false,!!(o.sub&2));
  else if(o.kind==='checkpoint')draw('checkpoint',(g.checkpoint?.id??0)>=o.sub?3:0,o.x,o.y);
  else if(o.kind==='sign')draw('sign',o.used?(g.phase==='sign'?1+Math.floor(p.ticks/4)%3:3):0,o.x,o.y);
  else if(o.kind==='giant'&&g.session.count>=50&&g.phase!=='title')draw('giant',Math.floor(p.ticks/8)%4,o.x,o.y);
  else if(o.kind==='bonus'&&o.used&&o.timer)draw('bonus',o.sub,o.x,o.y);
 }
 for(const e of g.objects.enemies){if(!e.active||e.defeated||e.kind==='moto'||e.mode==='dormant'||e.kind==='crab'&&e.mode==='fall')continue;draw(e.kind,e.frame??0,e.x/256,e.y/256,e.direction>0,false,e.kind==='newtron'&&e.sub===1);}
 for(const q of g.objects.projectiles)if(!q.delay)draw(q.kind==='crab'?'crab':'missile',q.kind==='crab'?5+Math.floor(p.ticks/2)%2:Math.floor(p.ticks/4)%2,q.x/256,q.y/256,q.vx>0);
 for(const a of g.objects.animals)draw(a.kind,a.age<20?2:Math.floor(a.age/8)%2,a.x/256,a.y/256,a.vx>0);
 for(const o of g.objects.points){const f=[100,200,500,1000,10000].indexOf(o.value);if(f>=0)draw('points',f,o.x,o.y);}
 for(const o of g.objects.fragments)blitSprite(pixels,sprite('ledge',o.sub,false,o.piece),Math.floor(o.x)-cx,Math.floor(o.y)-cy,o.flip);
 if(p.shield)draw('shield',Math.floor(p.ticks/8)%3,p.x/256,p.y/256);
 drawInvincibilityStars(pixels,p,sprite);
}
export function drawInvincibilityStars(pixels,p,sprite){
 if(!isInvincible(p)||p.dead)return;
 for(let i=0;i<4;i++){const a=p.ticks*.16+i*Math.PI/2;blitSprite(pixels,sprite('stars',Math.floor((p.ticks+i*3)/4)%4),Math.floor(p.x/256+Math.cos(a)*24-p.cameraX),Math.floor(p.y/256+Math.sin(a)*24-p.cameraY));}
}
export function drawActOverlay(ctx,g){
 if(!['title','results','gameover','act2'].includes(g.phase))return;
 ctx.fillStyle='rgba(5,13,29,.85)';ctx.fillRect(16,60,288,118);ctx.textAlign='center';ctx.fillStyle='#ffd04f';ctx.font='bold 18px monospace';
 if(g.phase==='title'){ctx.fillText('GREEN HILL',160,104);ctx.fillStyle='#fff';ctx.fillText('ACT 1',160,130);}
 else if(g.phase==='gameover'){ctx.fillText('GAME OVER',160,105);ctx.font='11px monospace';ctx.fillStyle='#fff';ctx.fillText('Iniciar / reiniciar para nova partida',160,133);}
 else if(g.phase==='act2'){ctx.fillText('GREEN HILL',160,96);ctx.fillStyle='#fff';ctx.fillText('ACT 2',160,120);ctx.font='10px monospace';ctx.fillText('Act 1 concluído!',160,145);ctx.fillText('Continuação no próximo ato',160,161);}
 else{const r=g.results;ctx.font='bold 15px monospace';ctx.fillText('SONIC GOT THROUGH',160,82);ctx.fillStyle='#fff';ctx.fillText('ACT 1',160,102);ctx.font='12px monospace';ctx.fillText('TIME BONUS  '+String(r.time).padStart(5,' '),160,125);ctx.fillText('RING BONUS  '+String(r.rings).padStart(5,' '),160,143);ctx.fillText('TOTAL       '+String(r.total).padStart(5,' '),160,161);}
 ctx.textAlign='start';
}
