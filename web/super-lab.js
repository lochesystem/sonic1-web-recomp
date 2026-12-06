import {cancelSpinDash} from './spin-dash.js?v=0.11.4';
import {PlayLab} from './play.js?v=0.11.4';
import {createSonicSprites,PREVIEWS} from './sprites.js?v=0.11.4';
import {createSuperSprites,drawSuperAura} from './super-sprites.js?v=0.11.4';

export class SuperLab{
 constructor(bytes,audio,onStart){
  this.el=id=>document.getElementById('super-'+id);this.normal=createSonicSprites(bytes);this.gold=createSuperSprites(bytes);this.level=12;this.target=12;this.flash=0;this.clock=0;this.animationTick=0;this.signature='';this.listeners=[];
  this.play=new PlayLab(bytes,null,audio,{prefix:'super-',onStart,preparePlayer:p=>{p.superInvincible=this.target>0&&!p.dead;p.spinDashEnabled=true;if(p.dead||p.hurt)cancelSpinDash(p);},sprites:(frame,p)=>this.gold(frame,this.level,Math.floor(p.ticks/8)%3),decorate:(pixels,p,x,y)=>drawSuperAura(pixels,p,x,y,this.level,this.flash)});
  const on=(id,event,fn)=>{const e=this.el(id);e.addEventListener(event,fn);this.listeners.push(()=>e.removeEventListener(event,fn));};
  on('transform','click',()=>{this.target=this.target?0:12;this.play.player.superInvincible=this.target>0&&!this.play.player.dead;this.flash=36;audio?.effect('shield');this.sync();if(this.play.active)this.play.canvas.focus();});
  on('sequence','change',()=>{this.signature='';this.drawPreview();});
  this.el('transform').disabled=false;this.el('sequence').disabled=false;this.sync();this.drawPreview();
 }
 sync(){const gold=this.target>0;this.el('transform').textContent=gold?'Voltar ao Sonic azul':'Transformar em Super Sonic';this.el('transform').setAttribute('aria-pressed',String(gold));this.el('skinStatus').textContent=gold?'Super Sonic · invencibilidade e estrelinhas ativas':'Sonic azul · aparência original';}
 update(time){
  // Follow the same 60Hz clock for palette transitions and effects; pause freezes
  // them together with gameplay. The preview remains animated before starting.
  if(!this.play.paused){const delta=this.clock?Math.min(100,time-this.clock):0;this.animationTick+=delta*60/1000;const level=Math.round(this.target?Math.min(12,this.level+delta/3):Math.max(0,this.level-delta/3));const flash=Math.max(0,this.flash-delta*60/1000);const changed=level!==this.level||Math.floor(flash)!==Math.floor(this.flash);this.level=level;this.flash=flash;this.play.update(time);if(changed&&!this.play.active)this.play.draw();this.drawPreview();}this.clock=time;
 }
 drawPreview(){
  const sequence=PREVIEWS[this.el('sequence').value]??PREVIEWS.andando,index=Math.floor(this.animationTick/7)%sequence.length,frame=sequence[index],phase=Math.floor(this.animationTick/8)%3,key=[frame,this.level,phase].join(':');if(key===this.signature)return;this.signature=key;
  for(const [id,s]of [['normalPreview',this.normal(frame)],['goldPreview',this.gold(frame,this.level,phase)]]){const c=this.el(id),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);const off=document.createElement('canvas');off.width=s.width;off.height=s.height;off.getContext('2d').putImageData(new ImageData(s.rgba,s.width,s.height),0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(off,c.width/2-s.originX*3,c.height/2-s.originY*3,s.width*3,s.height*3);}
 }
 destroy(){this.play.destroy();for(const remove of this.listeners)remove();this.el('transform').disabled=true;this.el('sequence').disabled=true;for(const id of ['normalPreview','goldPreview']){const c=this.el(id);c.getContext('2d').clearRect(0,0,c.width,c.height);}this.el('skinStatus').textContent='Carregue sua ROM para testar a transformação.';}
}
