import { identify, calcSine } from './core.js';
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
  $('angle').disabled=$('animate').disabled=true; draw();
  const file=event.target.files[0]; if(!file)return;
  $('status').textContent='Validando tamanho e SHA-256…';
  try { const buffer=await file.arrayBuffer(), info=await identify(buffer); if(current!==generation)return;
    rom=new DataView(buffer); $('status').textContent=info.title+' · ROM validada · SHA-256 '+info.sha;
    $('angle').disabled=$('animate').disabled=false; draw();
  } catch(error) { if(current===generation) $('status').textContent=error.message; }
});
$('angle').addEventListener('input',draw);
$('animate').addEventListener('click',()=>{running=!running;$('animate').textContent=running?'Pausar':'Animar rotina';});
function frame(t){if(running&&rom&&t-last>=1000/60){$('angle').value=(Number($('angle').value)+1)&255;draw();last=t;}requestAnimationFrame(frame);}
draw();requestAnimationFrame(frame);
