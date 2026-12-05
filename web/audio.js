import{kosinski}from'./codecs.js?v=0.10.0';
import{decodeCore,SOUND}from'./audio/core-loader.js?v=0.10.0';
const $=id=>document.getElementById(id);
export class AudioLab{
 constructor(bytes){this.bytes=bytes;this.scene='title';this.ctx=null;this.node=null;this.gain=null;this.loading=null;this.dead=false;this.muted=false;this.titlePaused=false;this.listeners=[];this.fault=false;
  const on=(el,event,fn)=>{el.addEventListener(event,fn);this.listeners.push(()=>el.removeEventListener(event,fn));};
  for(const id of ['audioEnable','audioVolume','audioMusic','audioEffects'])$(id).disabled=false;
  on($('audioEnable'),'click',()=>this.ensure());on($('audioMute'),'click',()=>{this.muted=!this.muted;this.applyGain();});on($('audioVolume'),'input',()=>this.applyGain());
  on($('audioMusic'),'change',()=>{if(this.node)this.node.port.postMessage({type:'scene',id:$('audioMusic').checked?this.song():SOUND.stop});this.status();});
  on($('audioEffects'),'change',()=>this.status());
  on(document,'visibilitychange',()=>{if(!this.ctx)return;if(document.hidden)this.ctx.suspend().catch(()=>{});else this.ctx.resume().then(()=>this.status()).catch(()=>{$('audioStatus').textContent='Toque em Ativar som para retomar.';});});this.status();
 }
 song(){return this.scene==='game'?SOUND.greenHill:SOUND.title;}
 status(){if(this.dead)return;const name=this.scene==='game'?'Green Hill':'Tela inicial';$('audioVolumeValue').textContent=$('audioVolume').value+'%';$('audioMute').textContent=this.muted?'Ouvir':'Silenciar';if(this.fault)return;
  $('audioStatus').textContent=!this.node?'Toque em Ativar som ou aperte Start para ouvir.':this.ctx.state!=='running'?'Som suspenso. Toque em Ativar som para retomar.':this.muted||Number($('audioVolume').value)===0?'Som silenciado.':this.titlePaused&&this.scene==='title'?'Áudio da abertura pausado.':'Som ativo · '+name+($('audioMusic').checked?'':' · música desligada');
 }
 applyGain(){if(this.gain)this.gain.gain.setTargetAtTime(this.muted?0:Number($('audioVolume').value)/100,this.ctx.currentTime,.02);this.status();}
 ensure(){if(this.dead)return Promise.resolve();if(this.node){this.ctx.resume().then(()=>this.status()).catch(()=>{});return Promise.resolve();}if(this.loading)return this.loading;
  try{const Context=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Context||!globalThis.AudioWorkletNode)throw new Error('Este navegador não oferece AudioWorklet. O jogo continua disponível sem som.');this.ctx=new Context({sampleRate:44100,latencyHint:'interactive'});this.ctx.resume().catch(()=>{});this.fault=false;$('audioStatus').textContent='Preparando áudio da sua ROM…';
   this.loading=(async()=>{const [response,manifestResponse]=await Promise.all([fetch(new URL('./audio/audio-core.wasm.b64?v=0.10.0',import.meta.url)),fetch(new URL('./audio/build.json?v=0.10.0',import.meta.url))]);if(!response.ok||!manifestResponse.ok)throw new Error('Não foi possível carregar o módulo de áudio.');const wasm=decodeCore(await response.text()),manifest=await manifestResponse.json();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',wasm)),b=>b.toString(16).padStart(2,'0')).join('');if(hash!==manifest.sha256||wasm.length!==manifest.bytes)throw new Error('Módulo de áudio incompleto. Atualize a página.');const module=await WebAssembly.compile(wasm);if(this.dead)return;
    await this.ctx.audioWorklet.addModule(new URL('./audio/worklet.js?v=0.10.0',import.meta.url));if(this.dead)return;const z80=kosinski(this.bytes,0x72e7c);this.node=new AudioWorkletNode(this.ctx,'sonic-rom-audio',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{module,rom:this.bytes.slice().buffer,z80:z80.buffer,song:$('audioMusic').checked?this.song():0}});
    this.node.port.onmessage=({data})=>{if(this.dead)return;if(data.type==='error'){this.fault=true;$('audioStatus').textContent='Áudio indisponível: '+data.message;this.node.disconnect();this.ctx?.close().catch(()=>{});this.node=null;this.ctx=null;this.gain=null;$('audioMute').disabled=true;}else if(data.type==='meter'){$('audioStatus').dataset.peak=String(data.peak);$('audioStatus').dataset.dacSamples=String(data.stats[1]);$('audioStatus').dataset.driverFrames=String(data.stats[2]);this.status();}};
    this.gain=this.ctx.createGain();this.node.connect(this.gain).connect(this.ctx.destination);this.applyGain();this.node.port.postMessage({type:'pause',value:this.titlePaused&&this.scene==='title'});$('audioMute').disabled=false;$('audioEnable').textContent='Retomar som';await this.ctx.resume();this.status();
   })().catch(error=>{if(this.dead)return;this.fault=true;$('audioStatus').textContent=error.message;this.ctx?.close().catch(()=>{});this.ctx=null;this.node=null;}).finally(()=>{this.loading=null;});return this.loading;
  }catch(error){this.fault=true;$('audioStatus').textContent=error.message;return Promise.resolve();}
 }
 setScene(scene,{activate=false,restart=false}={}){const changed=this.scene!==scene;this.scene=scene;this.titlePaused=false;if(this.node){this.node.port.postMessage({type:'pause',value:false});if(changed||restart)this.node.port.postMessage({type:'scene',id:$('audioMusic').checked?this.song():SOUND.stop});}if(activate)this.ensure();this.status();}
 pauseTitle(paused){this.titlePaused=paused;if(this.node&&this.scene==='title')this.node.port.postMessage({type:'pause',value:paused});this.status();}
 effect(name){if(!this.node||this.dead||this.fault||!$('audioEffects').checked)return;if(name==='damage'){this.node.port.postMessage({type:'sound',id:SOUND.death});this.node.port.postMessage({type:'sound',id:SOUND.ringLoss});}else if(SOUND[name])this.node.port.postMessage({type:'sound',id:SOUND[name]});}
 destroy(){this.dead=true;for(const off of this.listeners)off();if(this.node)this.node.disconnect();this.ctx?.close().catch(()=>{});for(const id of ['audioEnable','audioMute','audioVolume','audioMusic','audioEffects'])$(id).disabled=true;$('audioEnable').textContent='Ativar som';$('audioStatus').textContent='Carregue sua ROM para habilitar o áudio.';delete $('audioStatus').dataset.peak;delete $('audioStatus').dataset.dacSamples;delete $('audioStatus').dataset.driverFrames;}
}
