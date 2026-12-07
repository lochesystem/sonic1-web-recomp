import{bossChain}from'./ghz-boss.js?v=0.15.0';
import{blitSprite}from'./rings.js?v=0.15.0';
import{swingPosition,isInvincible,helixFrame,canEnterSpecial}from'./ghz.js?v=0.15.0';
export function drawGhzObjects(pixels,g,sprite){
 const p=g.player,cx=Math.floor(p.cameraX),cy=Math.floor(p.cameraY),draw=(kind,frame,x,y,flip=false,flipY=false,alt=false)=>{
  if(x<cx-128||x>cx+448||y<cy-160||y>cy+384)return;
  blitSprite(pixels,sprite(kind,frame,alt),Math.floor(x)-cx,Math.floor(y)-cy,flip,flipY);
 };
 for(const o of g.objects.platforms)if(o.active&&!o.fallen){if(o.kind==='swing'){const angle=g.oscillator.value>>8;for(let r=(o.sub&15)*16;r>0;r-=16){const at=swingPosition(g.bytes,o,angle,r);draw('swingChain',1,at.x,at.y);}draw('swing',2,o.originX,o.originY);}draw(o.kind,o.kind==='ledge'?o.sub:o.kind==='platform'&&o.sub===10?1:0,o.x,o.y,o.flip);}
 for(const o of g.objects.items){if(!o.active)continue;
  if(o.kind==='monitor'){draw('monitor',o.broken?11:(Math.floor(p.ticks/8)%4===0?1:o.sub+2),o.x,o.y);if(o.rewardTicks>0)draw('monitor',o.sub+2,o.x,o.y-(33-o.rewardTicks)*2);}
  else if(o.kind==='spikes')draw('spikes',o.sub>>4,o.x,o.y,o.flip);
  else if(o.kind==='smash'&&!o.broken)draw('smash',o.sub,o.x,o.y);
  else if(o.kind==='helix'){for(let i=0;i<o.sub;i++)draw('helix',helixFrame(p.ticks,i),o.x-Math.floor(o.sub/2)*16+i*16,o.y);}
  else if(o.kind==='capsule'){if(o.sub===0)draw('capsule',o.opened?2:0,o.x,o.y);else if(!o.opened)draw('capsule',1+((p.ticks>>3)&1)*2,o.x,o.y);}
  else if(o.kind==='rock')draw('rock',0,o.x,o.y,o.flip);
  else if(o.kind==='edge')draw('edge',o.sub&15,o.x,o.y,o.flip);
  else if(o.kind==='spring')draw(o.sub&16?'springSide':'spring',(o.sub&16?3:0)+(o.timer>0?Math.floor((16-o.timer)/4)%3:0),o.x,o.y,o.flip,false,!!(o.sub&2));
  else if(o.kind==='checkpoint')draw('checkpoint',(g.checkpoint?.id??0)>=o.sub?3:0,o.x,o.y);
  else if(o.kind==='sign')draw('sign',o.used?(g.phase==='sign'?1+Math.floor(p.ticks/4)%3:3):0,o.x,o.y);
  else if(o.kind==='giant'&&canEnterSpecial(g)&&!o.used&&g.phase!=='title')draw('giant',Math.floor(p.ticks/8)%4,o.x,o.y);
  else if(o.kind==='bonus'&&o.used&&o.timer)draw('bonus',o.sub,o.x,o.y);
 }
 const b=g.boss;if(b&&b.state!=='gone'){const chain=bossChain(b,new DataView(g.bytes.buffer,g.bytes.byteOffset,g.bytes.byteLength));for(const q of chain.slice(1,-1))draw('swingChain',1,q.x,q.y);if(chain.length){draw('bossAnchor',(b.age>>3)&1,chain[0].x,chain[0].y);const q=chain.at(-1);draw('bossBall',1+((b.age>>2)%3),q.x,q.y);}if(!b.flash||(b.flash&1)){draw('boss',0,b.drawX,b.drawY,b.flip);draw('boss',b.hits<=0?7:b.flash?5:1+((b.age>>3)&1),b.drawX,b.drawY,b.flip);if(b.vx)draw('boss',8+((b.age>>2)&1),b.drawX,b.drawY,b.flip);}}
 for(const e of g.objects.enemies){if(!e.active||e.defeated||e.kind==='moto'||e.mode==='dormant'||e.kind==='crab'&&e.mode==='fall')continue;draw(e.kind,e.frame??0,e.x/256,e.y/256,e.direction>0,false,e.kind==='newtron'&&e.sub===1);}
 for(const q of g.objects.projectiles)if(!q.delay)draw(q.kind==='crab'?'crab':'missile',q.kind==='crab'?5+Math.floor(p.ticks/2)%2:Math.floor(p.ticks/4)%2,q.x/256,q.y/256,q.vx>0);
 for(const a of g.objects.animals)draw(a.kind,a.age<20?2:Math.floor(a.age/8)%2,a.x/256,a.y/256,a.vx>0);
 for(const o of g.objects.points){const f=[100,200,500,1000,10000].indexOf(o.value);if(f>=0)draw('points',f,o.x,o.y);}
 for(const o of g.objects.fragments)blitSprite(pixels,sprite(o.kind,o.sub,false,o.piece),Math.floor(o.x)-cx,Math.floor(o.y)-cy,o.flip);
 if(p.shield)draw('shield',Math.floor(p.ticks/8)%3,p.x/256,p.y/256);
 drawInvincibilityStars(pixels,p,sprite);
}
export function drawInvincibilityStars(pixels,p,sprite){
 if(!isInvincible(p)||p.dead)return;
 for(let i=0;i<4;i++){const a=p.ticks*.16+i*Math.PI/2;blitSprite(pixels,sprite('stars',Math.floor((p.ticks+i*3)/4)%4),Math.floor(p.x/256+Math.cos(a)*24-p.cameraX),Math.floor(p.y/256+Math.sin(a)*24-p.cameraY));}
}
export function drawActOverlay(ctx,g){
 if(!['title','results','gameover','complete'].includes(g.phase))return;
 ctx.fillStyle='rgba(5,13,29,.85)';ctx.fillRect(16,60,288,118);ctx.textAlign='center';ctx.fillStyle='#ffd04f';ctx.font='bold 18px monospace';
 if(g.phase==='title'){ctx.fillText('GREEN HILL',160,104);ctx.fillStyle='#fff';ctx.fillText('ACT '+g.act,160,130);}
 else if(g.phase==='gameover'){ctx.fillText('GAME OVER',160,105);ctx.font='11px monospace';ctx.fillStyle='#fff';ctx.fillText('Iniciar / reiniciar para nova partida',160,133);}
 else if(g.phase==='complete'){ctx.fillText('GREEN HILL CLEAR!',160,101);ctx.fillStyle='#fff';ctx.font='11px monospace';ctx.fillText('Animais libertados · Acts 1–3',160,129);ctx.fillText('Marble Zone na próxima etapa',160,151);}
 else{const r=g.results;ctx.font='bold 15px monospace';ctx.fillText('SONIC GOT THROUGH',160,82);ctx.fillStyle='#fff';ctx.fillText('ACT '+g.act,160,102);ctx.font='12px monospace';ctx.fillText('TIME BONUS  '+String(r.time).padStart(5,' '),160,125);ctx.fillText('RING BONUS  '+String(r.rings).padStart(5,' '),160,143);ctx.fillText('TOTAL       '+String(r.total).padStart(5,' '),160,161);}
 ctx.textAlign='start';
}
