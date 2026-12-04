import { identify, calcSine } from './core.js';
import { segaFrame, nemesis, enigma } from './codecs.js';
import { unpackRom } from './rom.js';
const $ = id => document.getElementById(id);
const canvas = $('view'), ctx = canvas.getContext('2d');
let rom = null, running = false, last = 0, generation = 0;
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
$('rom').addEventListener('change', async event => {
  const current=++generation; running=false; $('animate').textContent='Animar rotina'; rom=null;
  $('angle').disabled=$('animate').disabled=true; $('assetsStatus').textContent='Aguardando ROM validada.'; $('sega').getContext('2d').clearRect(0,0,320,224); draw();
  const file=event.target.files[0]; if(!file)return;
  $('status').textContent='Validando tamanho e SHA-256…';
  try { const buffer=await unpackRom(await file.arrayBuffer()), info=await identify(buffer); if(current!==generation)return;
    const bytes=new Uint8Array(buffer), scene=segaFrame(bytes);
    const patterns=nemesis(bytes,0x1dc00), words=enigma(bytes,0x1e062), mapBytes=new Uint8Array(words.length*2), mapView=new DataView(mapBytes.buffer);
    words.forEach((word,i)=>mapView.setUint16(i*2,word,false));
    const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(v=>v.toString(16).padStart(2,'0')).join('');
    const [artHash,mapHash]=await Promise.all([hash(patterns),hash(mapBytes)]);
    if(current!==generation)return;
    if(artHash!=='e996d8ee5dee5c9f6f32079050c067e2761b7d06fd77f2f2e6c2169eeffd1d80'||mapHash!=='66fe58bf7aada73b6fcd5e557f73f699e47e3f604e9bb2dd5b3f3ce6d770fb09')throw new Error('Saída diferente da referência 68000.');
    $('sega').getContext('2d').putImageData(new ImageData(scene.rgba,320,224),0,0);
    $('assetsStatus').textContent=scene.tiles+' tiles · '+scene.mapWords+' entradas de mapa · descompactação conferida com a referência 68000';
    rom=new DataView(buffer); $('status').textContent=info.title+' · ROM validada · SHA-256 '+info.sha;
    $('angle').disabled=$('animate').disabled=false; draw();
  } catch(error) { if(current===generation) $('status').textContent=error.message; }
});
$('angle').addEventListener('input',draw);
$('animate').addEventListener('click',()=>{running=!running;$('animate').textContent=running?'Pausar':'Animar rotina';});
function frame(t){if(running&&rom&&t-last>=1000/60){$('angle').value=(Number($('angle').value)+1)&255;draw();last=t;}requestAnimationFrame(frame);}
draw();requestAnimationFrame(frame);
