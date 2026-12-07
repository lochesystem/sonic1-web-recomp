// Standard Gamepad API, polled once per render frame. Inspired by Neve Brava's
// InputManager polling/deadzone/edge handling; no controller-brand restriction.
export const PAD_ACTIONS=['left','right','up','down','jump','pause','transform'];
export const PAD_LABELS={left:'esquerda',right:'direita',up:'cima',down:'baixo',jump:'pulo',pause:'pausa / Start',transform:'transformação'};
const button=index=>({kind:'button',index}),axis=(index,sign)=>({kind:'axis',index,sign});
export const DEFAULT_BINDINGS={left:[button(14),axis(0,-1)],right:[button(15),axis(0,1)],up:[button(12),axis(1,-1)],down:[button(13),axis(1,1)],jump:[button(0)],pause:[button(9)],transform:[button(3)]};
export const emptyPadInput=()=>({left:false,right:false,up:false,down:false,jump:false});
export function pressed(b){return !!b&&(b.pressed||b.value>.52);}
export function decodePad(pad,bindings=DEFAULT_BINDINGS,deadzone=.3){
 const result={};for(const action of PAD_ACTIONS)result[action]=!!pad?.connected&&bindings[action].some(b=>b.kind==='button'?pressed(pad.buttons?.[b.index]):Number(pad.axes?.[b.index]??0)*b.sign>deadzone);
 if(result.left&&result.right)result.left=result.right=false;if(result.up&&result.down)result.up=result.down=false;return result;
}
export function padNeutral(pad,deadzone=.3){return !(pad?.buttons??[]).some(pressed)&&![0,1].some(i=>Math.abs(pad?.axes?.[i]??0)>deadzone);}
export function validBindings(value){return value&&PAD_ACTIONS.every(a=>Array.isArray(value[a])&&value[a].length>0&&value[a].length<=4&&value[a].every(b=>b&&Number.isInteger(b.index)&&b.index>=0&&b.index<64&&(b.kind==='button'||(['left','right','up','down'].includes(a)&&b.kind==='axis'&&b.index<2&&[1,-1].includes(b.sign)))));}
export function mergePadInput(local,pad={}){const result={};for(const a of Object.keys(emptyPadInput()))result[a]=!!local[a]||!!pad[a];if(result.left&&result.right)result.left=result.right=false;if(result.up&&result.down)result.up=result.down=false;return result;}
const STORE='sonic1-gamepad-v1';
export class GamepadLab{
 constructor({labs,audio,transform,readPads=()=>navigator.getGamepads?.()??[]}){
  this.labs=labs;this.audio=audio;this.transform=transform;this.readPads=readPads;this.enabled=false;this.focused=!document.hidden;this.identity=null;this.armed=false;this.previous={};this.mapping=null;this.bindings=DEFAULT_BINDINGS;this.deadzone=.3;this.removers=[];
  this.el=id=>document.getElementById('pad-'+id);
  try{const saved=JSON.parse(localStorage.getItem(STORE)??'null');if(validBindings(saved?.bindings))this.bindings=saved.bindings;if(Number.isFinite(saved?.deadzone))this.deadzone=Math.max(.15,Math.min(.75,saved.deadzone));}catch{}
  const on=(el,name,fn)=>{el.addEventListener(name,fn);this.removers.push(()=>el.removeEventListener(name,fn));};
  this.el('deadzone').value=this.deadzone;this.describe();
  on(this.el('enable'),'click',()=>{this.enabled=true;this.reset();this.audio()?.ensure();this.el('enable').textContent='Controle ativado';});
  on(this.el('section'),'change',()=>{for(const lab of this.labs()){if(lab.active)this.audio()?.pauseGame(true);lab.active=false;}this.reset();});
  on(this.el('deadzone'),'input',()=>{this.deadzone=Number(this.el('deadzone').value);this.reset();this.save();this.describe();});
  on(this.el('map'),'click',()=>{if(this.mapping){this.mapping=null;this.describe();return;}this.enabled=true;for(const lab of this.labs())if(lab.active&&!lab.paused)lab.togglePause();this.reset();this.mapping={step:0,bindings:{},ready:false};this.describe();});
  on(this.el('defaults'),'click',()=>{this.mapping=null;this.bindings=DEFAULT_BINDINGS;this.deadzone=.3;this.el('deadzone').value=.3;this.reset();this.save();this.describe();});
  on(window,'blur',()=>{this.focused=false;this.reset();});on(window,'focus',()=>{this.focused=true;this.reset();});
  on(document,'visibilitychange',()=>{this.focused=!document.hidden;this.reset();});
  on(window,'gamepaddisconnected',e=>{if(this.identity?.index===e.gamepad?.index)this.lost();});
 }
 status(text){const el=this.el('status');if(el.textContent!==text)el.textContent=text;}
 selectLab(lab){this.el('section').value=lab.options.prefix==='dio-'?'diorama':lab.options.prefix?'super':'original';this.reset();}
 reset(){this.armed=false;this.previous={};for(const lab of this.labs()){lab.padInput=emptyPadInput();lab.clear();}}
 lost(){this.identity=null;this.mapping=null;this.reset();if(this.enabled)for(const lab of this.labs())if(lab.active&&!lab.paused)lab.togglePause();this.describe();}
 save(){try{localStorage.setItem(STORE,JSON.stringify({bindings:this.bindings,deadzone:this.deadzone}));}catch{}}
 describe(){
  this.el('deadzoneValue').textContent=Math.round(this.deadzone*100)+'%';this.el('map').textContent=this.mapping?'Cancelar configuração':'Configurar botões';
  this.el('mappingStatus').textContent=this.mapping?'Configuração '+(this.mapping.step+1)+'/7 · Solte os controles e depois pressione '+PAD_LABELS[PAD_ACTIONS[this.mapping.step]]+'. Use o analógico esquerdo se o direcional não responder.':PAD_ACTIONS.map(a=>PAD_LABELS[a]+': '+this.bindings[a].map(b=>b.kind==='button'?'B'+b.index:'analógico '+(b.index?'vertical':'horizontal')).join(' / ')).join(' · ');
 }
 capture(pad){
  const m=this.mapping;if(!m.ready){if(padNeutral(pad,this.deadzone))m.ready=true;return;}
  const action=PAD_ACTIONS[m.step];let binding;const index=(pad.buttons??[]).findIndex(pressed);if(index>=0)binding=button(index);
  else if(m.step<4){const i=[0,1].find(i=>Math.abs(pad.axes?.[i]??0)>.65);if(i!==undefined)binding=axis(i,Math.sign(pad.axes[i]));}
  if(!binding)return;m.bindings[action]=[binding];m.step++;m.ready=false;
  if(m.step===PAD_ACTIONS.length){this.bindings=m.bindings;this.mapping=null;this.save();this.reset();}this.describe();
 }
 update(){
  let pads;try{pads=Array.from(this.readPads()).filter(p=>p?.connected);}catch{if(this.identity)this.lost();this.status('O navegador não liberou o controle. Abra o laboratório no navegador e tente Ativar controle.');return;}
  const pad=pads.find(p=>p.index===this.identity?.index&&p.id===this.identity?.id)??pads.find(p=>p.mapping==='standard')??pads[0];
  if(!pad){if(this.identity)this.lost();this.status('Nenhum controle detectado. Conecte ao celular, toque em Ativar controle e aperte um botão no GameSir.');return;}
  if(this.identity?.index!==pad.index||this.identity?.id!==pad.id){if(this.identity)this.lost();this.identity={index:pad.index,id:pad.id};this.reset();}
  this.status(pad.id+' · '+(pad.mapping==='standard'?'mapeamento padrão':'mapeamento do dispositivo; configure os botões se necessário')+' · '+(this.enabled?'ativo':'toque em Ativar controle'));
  if(!this.enabled||!this.focused||document.hidden)return;
  if(this.mapping){this.capture(pad);return;}
  if(!this.armed){if(padNeutral(pad,this.deadzone)){this.armed=true;this.previous={};}return;}
  const state=decodePad(pad,this.bindings,this.deadzone),edge=a=>state[a]&&!this.previous[a];
  const labs=this.labs(),lab=labs.find(l=>l.active)??labs.find(l=>(l.options.prefix??'')===({super:'super-',diorama:'dio-'}[this.el('section').value]??''));
  if(!lab){this.previous=state;return;}
  if(edge('pause')){if(!lab.active||['gameover','complete','special-complete'].includes(lab.game.phase)){lab.start();lab.canvas.scrollIntoView?.({behavior:'smooth',block:'center'});}else lab.togglePause();this.reset();return;}
  if(edge('transform')&&lab.active&&lab.options.prefix==='super-'){this.transform();}
  for(const l of labs)l.padInput=l===lab&&l.active&&!l.paused?{left:state.left,right:state.right,up:state.up,down:state.down,jump:state.jump}:emptyPadInput();
  this.previous=state;
 }
 destroy(){this.reset();for(const remove of this.removers)remove();}
}
