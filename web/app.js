import {GamepadLab} from './gamepad.js?v=0.15.0';
import { identify, calcSine } from './core.js?v=0.15.0';
import { segaFrame, nemesis, enigma } from './codecs.js?v=0.15.0';
import { unpackRom } from './rom.js?v=0.15.0';
import { createTitle, titleState } from './title.js?v=0.15.0';
import { AudioLab } from './audio.js?v=0.15.0';
import { PlayLab } from './play.js?v=0.15.0';
import {DioramaLab} from './diorama.js?v=0.15.0';
import { SuperLab } from './super-lab.js?v=0.15.0';
import { SpriteViewer } from './sprite-viewer.js?v=0.15.0';
import { readSavedRom, saveRom, forgetRom } from './rom-cache.js?v=0.15.0';
let gamepadLab=null,playLab=null,superLab=null,dioramaLab=null,spriteViewer=null,audioLab=null,hasSavedRom=false;
const $ = id => document.getElementById(id);
const canvas = $('view'), ctx = canvas.getContext('2d');
let rom = null, running = false, last = 0, generation = 0;
let titleScene=null,titleRunning=false,titleTicks=0,titleClock=0,titleSignature='';
function activateLab(chosen){
  gamepadLab?.selectLab(chosen);
  titleRunning=false;titleClock=0;$('pauseTitle').textContent='Continuar';
  for(const lab of [playLab,superLab?.play,dioramaLab?.play])if(lab&&lab!==chosen){lab.active=false;lab.clear();lab.last=0;lab.accumulator=0;}
}
function paintTitle(){
  if(!titleScene)return;
  const state=titleState(titleTicks),signature=[state.visible,state.y,state.frame,state.water].join(':');
  if(signature===titleSignature)return;titleSignature=signature;
  $('title').getContext('2d').putImageData(new ImageData(titleScene.render(Math.floor(titleTicks)).rgba,320,224),0,0);
}
function restartTitle(activateAudio=false){
  if(!titleScene)return;if(dioramaLab){dioramaLab.play.active=false;dioramaLab.play.clear();dioramaLab.play.last=0;}if(superLab){superLab.play.active=false;superLab.play.clear();superLab.play.last=0;}if(playLab){playLab.active=false;playLab.clear();playLab.last=0;}audioLab?.setScene('title',{activate:activateAudio,restart:true});titleTicks=0;titleClock=0;titleRunning=true;titleSignature='';
  $('pauseTitle').textContent='Pausar';$('titleStatus').textContent='Abertura em execução · Sonic aparece após meio segundo.';paintTitle();
}
function startTitle(){
  if(!titleScene)return;titleRunning=false;$('pauseTitle').textContent='Continuar';
  $('titleStatus').textContent='Start reconhecido. Teste de movimento aberto abaixo.';if(playLab){playLab.start();$('play').scrollIntoView({behavior:'smooth',block:'center'});}
}
$('startTitle').addEventListener('click',startTitle);
$('replayTitle').addEventListener('click',()=>restartTitle(true));
$('pauseTitle').addEventListener('click',()=>{if(!titleScene)return;titleRunning=!titleRunning;audioLab?.pauseTitle(!titleRunning);titleClock=0;$('pauseTitle').textContent=titleRunning?'Pausar':'Continuar';$('titleStatus').textContent=titleRunning?'Abertura em execução.':'Abertura pausada.';});
$('title').addEventListener('keydown',event=>{if(event.code==='Enter'&&!event.repeat){event.preventDefault();startTitle();}});
$('title').addEventListener('click',()=>{if(titleScene)$('title').focus();});
function draw() {
  ctx.clearRect(0, 0, 600, 420);
  ctx.strokeStyle = '#223453'; ctx.lineWidth = 1;
  for (let x=0; x<=600; x+=30) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,420); ctx.stroke(); }
  for (let y=0; y<=420; y+=30) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(600,y); ctx.stroke(); }
  ctx.strokeStyle='#5eb5ff'; ctx.beginPath(); ctx.arc(300,210,150,0,Math.PI*2); ctx.stroke();
  if (!rom) { ctx.fillStyle='#aebed8'; ctx.font='16px system-ui'; ctx.fillText('Aguardando ROM validada',190,215); return; }
  const angle=Number($('angle').value), {sine,cosine}=calcSine(rom,angle);
  $('angleValue').textContent=angle+' / 255'; $('sin').textContent=sine; $('cos').textContent=cosine;
  const x=300+cosine/256*150,y=210+sine/256*150;
  ctx.strokeStyle='#ffd04f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(300,210);ctx.lineTo(x,y);ctx.stroke();
  ctx.fillStyle='#ffd04f';ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fill();
}
function resetGame(){
  gamepadLab?.reset();
  if(dioramaLab){dioramaLab.destroy();dioramaLab=null;}
  if(superLab){superLab.destroy();superLab=null;}
  if(audioLab){audioLab.destroy();audioLab=null;}
  if(spriteViewer){spriteViewer.destroy();spriteViewer=null;}$('playRings').textContent='0';$('playKills').textContent='0';$('playTime').textContent='0:00';$('playPosition').textContent='—';
  if(playLab){playLab.destroy();playLab=null;}$('playStatus').textContent='Carregue a ROM e pressione Start ou Iniciar teste.';$('playSpeed').textContent='0.00 px/quadro';
  titleScene=null;titleRunning=false;titleSignature='';
  for(const id of ['startTitle','replayTitle','pauseTitle'])$(id).disabled=true;
  $('titleStatus').textContent='Selecione sua ROM para começar.';$('title').getContext('2d').clearRect(0,0,320,224);
  running=false; $('animate').textContent='Animar rotina'; rom=null;
  $('angle').disabled=$('animate').disabled=true; $('assetsStatus').textContent='Aguardando ROM validada.'; $('sega').getContext('2d').clearRect(0,0,320,224); draw();
}
async function loadRom(source,{saved=false}={}){
  const current=++generation;resetGame();$('forgetRom').disabled=true;
  $('status').textContent=saved?'Carregando a ROM guardada neste navegador…':'Validando tamanho e SHA-256…';
  try { const buffer=await unpackRom(await source), info=await identify(buffer); if(current!==generation)return;
    const bytes=new Uint8Array(buffer), scene=segaFrame(bytes);
    const patterns=nemesis(bytes,0x1dc00), words=enigma(bytes,0x1e062), mapBytes=new Uint8Array(words.length*2), mapView=new DataView(mapBytes.buffer);
    words.forEach((word,i)=>mapView.setUint16(i*2,word,false));
    const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(v=>v.toString(16).padStart(2,'0')).join('');
    const [artHash,mapHash]=await Promise.all([hash(patterns),hash(mapBytes)]);
    if(current!==generation)return;
    if(artHash!=='e996d8ee5dee5c9f6f32079050c067e2761b7d06fd77f2f2e6c2169eeffd1d80'||mapHash!=='66fe58bf7aada73b6fcd5e557f73f699e47e3f604e9bb2dd5b3f3ce6d770fb09')throw new Error('Saída diferente da referência 68000.');
    $('sega').getContext('2d').putImageData(new ImageData(scene.rgba,320,224),0,0);
    $('assetsStatus').textContent=scene.tiles+' tiles · '+scene.mapWords+' entradas de mapa · descompactação conferida com a referência 68000';
    titleScene=createTitle(bytes);audioLab=new AudioLab(bytes);playLab=new PlayLab(bytes,titleScene,audioLab,{onStart:activateLab});superLab=new SuperLab(bytes,audioLab,activateLab);dioramaLab=new DioramaLab(bytes,audioLab,activateLab);spriteViewer=new SpriteViewer(bytes);for(const id of ['startTitle','replayTitle','pauseTitle'])$(id).disabled=false;restartTitle();
    rom=new DataView(buffer);$('status').textContent=info.title+' · ROM validada'+(saved?' · carregada automaticamente':'');
    $('angle').disabled=$('animate').disabled=false;draw();
    if(saved){hasSavedRom=true;$('cacheStatus').textContent='ROM carregada automaticamente deste navegador. Você já pode apertar Start.';}
    else{
      try{await saveRom(buffer);hasSavedRom=true;if(current===generation)$('cacheStatus').textContent='ROM guardada neste navegador. Nas próximas visitas, a abertura carregará automaticamente.';}
      catch(error){if(current===generation)$('cacheStatus').textContent='Você pode jogar agora, mas não foi possível guardar a ROM neste navegador. Será necessário selecioná-la novamente na próxima visita.';}
    }
  }catch(error){
    if(current===generation){resetGame();$('status').textContent=error.message;if(saved)$('cacheStatus').textContent='A cópia guardada não pôde ser carregada. Selecione o ZIP original novamente.';}
  }finally{if(current===generation)$('forgetRom').disabled=!hasSavedRom;}
}
$('rom').addEventListener('change',event=>{
  const file=event.target.files[0];if(file)loadRom(file.arrayBuffer());
});
$('forgetRom').addEventListener('click',async()=>{
  const current=++generation;resetGame();$('rom').value='';$('rom').disabled=true;$('forgetRom').disabled=true;
  try{await forgetRom();hasSavedRom=false;if(current===generation){$('status').textContent='Selecione a ROM ou o ZIP original para começar.';$('cacheStatus').textContent='Cópia guardada removida deste navegador. Seu arquivo original não foi alterado.';}}
  catch(error){if(current===generation)$('cacheStatus').textContent='Não foi possível remover a cópia guardada. Tente novamente.';}
  finally{if(current===generation){$('forgetRom').disabled=!hasSavedRom;$('rom').disabled=false;}}
});
async function restoreRom(){
  const pending=generation;
  try{const buffer=await readSavedRom();if(generation!==pending)return;
    if(buffer){hasSavedRom=true;await loadRom(buffer,{saved:true});}
    else $('cacheStatus').textContent='Selecione sua ROM uma vez. Ela ficará guardada somente neste navegador.';
  }catch(error){if(generation===pending)$('cacheStatus').textContent='O armazenamento local não está disponível. Selecione a ROM para jogar nesta sessão.';}
}
$('angle').addEventListener('input',draw);
$('animate').addEventListener('click',()=>{running=!running;$('animate').textContent=running?'Pausar':'Animar rotina';});
function frame(t){
  gamepadLab?.update();if(playLab)playLab.update(t);if(superLab)superLab.update(t);if(dioramaLab)dioramaLab.update(t);if(spriteViewer)spriteViewer.update(t);
  if(titleRunning&&titleScene){if(titleClock)titleTicks+=Math.min(250,t-titleClock)*60/1000;titleClock=t;paintTitle();}
  if(running&&rom&&t-last>=1000/60){$('angle').value=(Number($('angle').value)+1)&255;draw();last=t;}requestAnimationFrame(frame);}
gamepadLab=new GamepadLab({labs:()=>[playLab,superLab?.play,dioramaLab?.play].filter(Boolean),audio:()=>audioLab,transform:()=>document.getElementById('super-transform').click()});
draw();requestAnimationFrame(frame);restoreRom();
