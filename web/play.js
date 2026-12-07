import{createSpecialSprites,drawSpecial}from'./special.js?v=0.15.0';
import{setupFullscreen}from'./fullscreen.js?v=0.15.0';
import{emptyPadInput,mergePadInput}from'./gamepad.js?v=0.15.0';
import{cancelSpinDash}from'./spin-dash.js?v=0.15.0';
import{createGhzSprites}from'./ghz-assets.js?v=0.15.0';
import{createGhzHud}from'./ghz-hud.js?v=0.15.0';
import{drawGhzObjects,drawActOverlay,drawInvincibilityStars}from'./ghz-render.js?v=0.15.0';
import { createTerrain } from './terrain.js?v=0.15.0';
import {createSonicSprites} from './sprites.js?v=0.15.0';
import {createRingSprites,blitSprite,formatTime} from './rings.js?v=0.15.0';
export{newPlayer,stepTerrainPlayer,SECTION_END,groundSpeed}from'./player.js?v=0.15.0';
import{createObjectSprites}from'./objects.js?v=0.15.0';
import{newGame,stepGame}from'./game.js?v=0.15.0';
export class PlayLab {
  constructor(bytes,title,audio=null,options={}){
    this.options=options;this.el=id=>document.getElementById((options.prefix??'')+id);
    this.audio=audio;
    this.bytes=bytes;this.title=title;this.baseTerrain=createTerrain(bytes);this.terrain=this.baseTerrain;this.act2Terrain=null;this.view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    this.canvas=this.el('play');this.ctx=this.canvas.getContext('2d');this.input={left:false,right:false,up:false,down:false,jump:false};this.padInput=emptyPadInput();this.active=false;this.paused=false;this.last=0;this.accumulator=0;
    this.sonicSprites=options.sprites??createSonicSprites(bytes);this.ringSprites=createRingSprites(bytes);this.objectSprites=createObjectSprites(bytes);this.ghzSprites=createGhzSprites(bytes,this.terrain);this.ghzHud=createGhzHud(bytes);this.specialSprites=createSpecialSprites(bytes);this.reset();this.removers=[];this.removeFullscreen=setupFullscreen(this.canvas,()=>this.clear());
    const on=(el,event,fn,options)=>{el.addEventListener(event,fn,options);this.removers.push(()=>el.removeEventListener(event,fn,options));};
    on(this.el('resetPlay'),'click',()=>this.start());
    on(this.el('playPause'),'click',()=>this.togglePause());
    on(this.el('playScene'),'change',()=>this.start());
    for(const [id,key]of [['playLeft','left'],['playRight','right'],['playUp','up'],['playDown','down'],['playJump','jump']]){
      const el=this.el(id);on(el,'pointerdown',e=>{e.preventDefault();if(!this.active)this.start();this.input[key]=true;el.setPointerCapture(e.pointerId);});
      for(const event of ['pointerup','pointercancel','lostpointercapture'])on(el,event,()=>{this.input[key]=false;});
    }
    const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Space:'jump',KeyZ:'jump'};
    on(window,'keydown',e=>{if(e.code==='KeyP'&&this.active&&!['INPUT','SELECT'].includes(e.target.tagName)){e.preventDefault();this.togglePause();return;}if(!this.active||this.paused||!keys[e.code]||['INPUT','SELECT','BUTTON'].includes(e.target.tagName))return;e.preventDefault();this.input[keys[e.code]]=true;});
    on(window,'keyup',e=>{if(keys[e.code])this.input[keys[e.code]]=false;});
    on(window,'blur',()=>this.clear());on(document,'visibilitychange',()=>{this.clear();this.last=0;});
    for(const id of ['resetPlay','playLeft','playRight','playUp','playDown','playScene','playPause','playJump'])this.el(id).disabled=false;
    this.draw();
  }
  reset(){this.game=newGame(this.bytes,this.baseTerrain,this.el('playScene').value);this.options.preparePlayer?.(this.game.player);Object.assign(this,this.game);this.clear();this.last=0;this.accumulator=0;}
  clear(){this.padInput=emptyPadInput();cancelSpinDash(this.player);for(const key of Object.keys(this.input))this.input[key]=false;}
  togglePause(){if(!this.active)return;this.paused=!this.paused;this.clear();this.last=0;this.accumulator=0;this.audio?.pauseGame?.(this.paused);this.el('playPause').textContent=this.paused?'Continuar partida':'Pausar partida';if(!this.paused)this.canvas.focus();}
  start(){this.options.onStart?.(this);this.paused=false;this.el('playPause').textContent='Pausar partida';this.reset();this.audio?.setScene('game',{activate:true,restart:true});if(this.game.ss)this.audio?.music?.('special');this.active=true;this.el('playStatus').textContent='Green Hill · ← → para andar · Espaço/Z para pular · P para pausar.';this.canvas.focus();this.draw();}
  destroy(){this.removeFullscreen?.();this.active=false;for(const remove of this.removers)remove();this.clear();this.ctx.clearRect(0,0,320,224);for(const id of ['resetPlay','playLeft','playRight','playUp','playDown','playScene','playPause','playJump'])this.el(id).disabled=true;}
  tick(){this.player.spinDashEvent=null;this.options.preparePlayer?.(this.player);const old=this.game,p=old.player,previous={grounded:p.grounded,dead:p.dead,hurt:p.hurt,rolling:p.rolling,count:old.session.count,kills:old.objects.kills};this.game=stepGame(this.game,mergePadInput(this.input,this.padInput),this.baseTerrain,this.bytes,this.view);Object.assign(this,this.game);const next=this.player;this.options.preparePlayer?.(next);if(next.spinDashEvent)this.audio?.effect('roll');
    if(this.game!==old)this.audio?.setScene('game',{restart:true});
    if(this.game.isFullAct){for(const event of this.game.soundEvents){if(['clear','invincible','greenHill','boss','special','emerald'].includes(event))this.audio?.music?.(event);else this.audio?.effect(event);}if(previous.grounded&&!next.grounded&&next.jumping&&!next.hurt&&!next.dead)this.audio?.effect('jump');if(!previous.rolling&&next.rolling&&next.grounded&&!next.spinCharging)this.audio?.effect('roll');}
    else if(this.game===old){if(!previous.dead&&next.dead)this.audio?.effect('death');else if(!previous.hurt&&next.hurt)this.audio?.effect('damage');if(previous.grounded&&!next.grounded&&next.jumping&&!next.hurt&&!next.dead)this.audio?.effect('jump');if(!previous.rolling&&next.rolling&&next.grounded&&!next.spinCharging)this.audio?.effect('roll');if(this.session.count>previous.count)this.audio?.effect('ring');if(this.objects.kills>previous.kills)this.audio?.effect('enemy');}

  }
  update(time){if(!this.active||this.paused)return;if(this.last)this.accumulator+=Math.min(100,time-this.last);this.last=time;let changed=false;while(this.accumulator>=1000/60){this.tick();this.accumulator-=1000/60;changed=true;}if(changed)this.draw();}
  draw(){
    const p=this.player,ctx=this.ctx;
    if(this.game.phase==='special'||this.game.phase==='special-complete'){drawSpecial(ctx,this.game.ss,this.specialSprites,frame=>this.sonicSprites(frame,p),this.game.emeralds);this.el('playRings').textContent=this.game.ss.rings;this.el('playTime').textContent=formatTime(this.game.ss.ticks);this.el('playStatus').textContent=this.game.phase==='special-complete'?'Teste especial concluído · Esmeraldas '+this.game.emeralds.length+'/6 · '+(this.game.emeralds.length<6?'Aperte pulo para o próximo labirinto.':'Todas reunidas! Reinicie para nova sessão.'):'Special Stage '+(this.game.ss.id+1)+' · ←/→ movem · Pulo ao apoiar · GOAL encerra a tentativa · Esmeraldas '+this.game.emeralds.length+'/6';this.el('playSpeed').textContent=(this.game.ss.inertia/256).toFixed(2)+' px/quadro';this.el('playPosition').textContent='Labirinto giratório · Vidas '+this.game.lives+' · Continues '+this.game.continueCount;return;}
    const nextAct=this.game.isFullAct&&this.game.phase==='complete';
    const terrainFrame=(this.game.terrain??this.baseTerrain).render(p.cameraX,p.cameraY,p.ticks);
    ctx.putImageData(new ImageData(terrainFrame.rgba,320,224),0,0);
    const {frame=1,flip=p.facing<0,flipY=false}=p.animation??{};
    const image=ctx.getImageData(0,0,320,224);
    const cx=Math.floor(p.x/256)-Math.floor(p.cameraX),cy=Math.floor(p.y/256)-Math.floor(p.cameraY);
    if(!nextAct){
    for(const r of this.session.rings){if(r.collected&&!r.spark)continue;const ringFrame=r.collected?4+Math.min(3,Math.floor((24-r.spark)/6)):Math.floor(p.ticks/8)%4;blitSprite(image.data,this.ringSprites[ringFrame],r.x-Math.floor(p.cameraX),r.y-Math.floor(p.cameraY));}
    for(const b of this.objects.bridges)for(let i=0;i<b.count;i++)blitSprite(image.data,this.objectSprites.bridge[0],b.x-Math.floor(b.count/2)*16+i*16-Math.floor(p.cameraX),b.logs[i]-Math.floor(p.cameraY));
    for(const o of this.objects.stumps)blitSprite(image.data,this.objectSprites.bridge[1],o.x-Math.floor(p.cameraX),o.y-Math.floor(p.cameraY),o.flip);
    for(const e of this.objects.enemies)if((!e.kind||e.kind==='moto')&&!e.defeated&&['drive','wait'].includes(e.mode)){const f=e.mode==='drive'?[0,1,0,2][Math.floor(e.ticks/8)%4]:2;blitSprite(image.data,this.objectSprites.moto[f],Math.floor(e.x/256-p.cameraX),Math.floor(e.y/256-p.cameraY),e.direction>0);}
    for(const smoke of this.objects.smoke){const f=[3,6,3,6,4,6,4,6,4,6,5][Math.min(10,Math.floor((24-smoke.life)/2))];blitSprite(image.data,this.objectSprites.moto[f],Math.floor(smoke.x-p.cameraX),Math.floor(smoke.y-p.cameraY),smoke.flip);}
    for(const r of this.objects.lost){const f=r.collected?4+Math.min(3,Math.floor((24-r.spark)/6)):Math.floor(p.ticks/4)%4;blitSprite(image.data,this.ringSprites[f],Math.floor(r.x/256-p.cameraX),Math.floor(r.y/256-p.cameraY));}
    for(const e of this.objects.effects)blitSprite(image.data,this.objectSprites.explosion[Math.min(4,Math.floor((24-e.life)/5))],Math.floor(e.x-p.cameraX),Math.floor(e.y-p.cameraY));
    if(this.game.isFullAct)drawGhzObjects(image.data,this.game,this.ghzSprites);else drawInvincibilityStars(image.data,p,this.ghzSprites);
    }
    if(!p.invulnerable||p.dead||Math.floor(p.ticks/4)%2===0){this.options.decorate?.(image.data,p,cx,cy);blitSprite(image.data,this.sonicSprites(frame,p),cx,cy,flip,flipY);}
    for(let i=0;i<terrainFrame.front.length;i+=4)if(terrainFrame.front[i+3])image.data.set(terrainFrame.front.subarray(i,i+4),i);
    if(this.game.isFullAct)blitSprite(image.data,this.ghzHud(this.game),16,136);
    ctx.putImageData(image,0,0);if(!this.game.isFullAct){ctx.fillStyle='rgba(8,15,34,.8)';ctx.fillRect(5,5,118,29);ctx.font='bold 10px monospace';ctx.fillStyle='#ffd04f';ctx.fillText('ANÉIS '+String(this.session.count).padStart(2,'0'),10,17);ctx.fillStyle='#fff';ctx.fillText('TEMPO '+formatTime(this.session.ticks),10,29);}
    if(this.game.isFullAct){drawActOverlay(ctx,this.game);ctx.font='10px monospace';ctx.fillStyle='#ffe061';ctx.fillText('EMERALDS '+this.game.emeralds.length+'/6',222,218);}
    this.el('playRings').textContent=this.session.count;this.el('playTime').textContent=formatTime(this.session.ticks);this.el('playSpeed').textContent=(p.vx/256).toFixed(2)+' px/quadro';this.el('playPosition').textContent='X '+Math.floor(p.x/256)+' · Y '+Math.floor(p.y/256)+' · ângulo '+p.angle+' · '+(p.grounded?'apoiado':'no ar')+(p.rolling?' · bola':'')+(p.behind?' · atrás do loop':'');
    this.el('playKills').textContent=this.objects.kills;
    if(p.spinCharging)this.el('playStatus').textContent='Spin Dash · Carga '+Math.round(p.spinCharge/2048*100)+'% · Aperte pulo para carregar; solte ↓ para disparar.';
    else if(this.objects.eventTicks>0)this.el('playStatus').textContent=this.objects.event;
    else if(this.game.isFullAct)this.el('playStatus').textContent=({title:'Green Hill Act '+this.game.act+' · Prepare-se!',play:(this.game.boss&&this.game.boss.hits>0?'Eggman · '+this.game.boss.hits+' acertos restantes · ':'')+'Green Hill Act '+this.game.act+' · Pontuação '+this.game.score+' · Vidas '+this.game.lives+(this.game.checkpoint?' · Checkpoint '+this.game.checkpoint.id:''),'special-entry':'Entrando na fase especial…',sign:'Ato concluído! Com 50 anéis, pule no anel gigante antes dos resultados…',results:'Contando os bônus de tempo e anéis…',gameover:'Game Over · Iniciar / reiniciar para começar outra partida.',capsule:'Cápsula aberta! Libertando os animais…',complete:'Green Hill concluída · Animais libertados! Marble Zone vem na próxima etapa.'})[this.game.phase];
    else if(this.game.scene!=='opening')this.el('playStatus').textContent='Loop original · ← → para controlar · ↓ sem direção para rolar · Pule na parede/teto · Cenário de física sem objetos.';
    else if(p.reachedEnd)this.el('playStatus').textContent='Fim do trecho ampliado! Primeira curva atravessada. Reinicie para testar outra velocidade.';
    else this.el('playStatus').textContent='Green Hill · Pule em forma de bola para atacar · Ande sobre a ponte.';
    this.options.present?.(this);
  }
}
