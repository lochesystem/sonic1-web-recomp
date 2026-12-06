// Fullscreen the whole play surface so touch controls remain available.
export function setupFullscreen(canvas,clearInput){
 const shell=canvas.closest?.('.game-screen');if(!shell)return()=>{};
 const button=shell.querySelector('.fullscreen-toggle'),touch=shell.querySelector('.touch-toggle');let expanded=false,native=false,disposed=false;
 const sync=()=>{button.textContent=expanded?'Sair da tela cheia':'Tela cheia';button.setAttribute('aria-pressed',String(expanded));shell.classList.toggle('is-expanded',expanded);document.body.classList.toggle('game-expanded',expanded);clearInput();};
 const leave=()=>{expanded=false;native=false;shell.classList.remove('hide-touch');touch.textContent='Ocultar controles';touch.setAttribute('aria-pressed','false');sync();};
 const exit=async()=>{if(document.fullscreenElement===shell)try{await document.exitFullscreen();}catch{}leave();canvas.focus();};
 const toggle=async()=>{
  if(expanded){await exit();return;}
  expanded=true;sync();
  try{if(shell.requestFullscreen){await shell.requestFullscreen();native=document.fullscreenElement===shell;}}catch{/* Expanded viewport is the fallback on unsupported/denied browsers. */}
  if(disposed){if(document.fullscreenElement===shell)await document.exitFullscreen().catch(()=>{});return;}
  canvas.focus();
 };
 const changed=()=>{if(native&&document.fullscreenElement!==shell)leave();};
 const key=e=>{if(e.key==='Escape'&&expanded){e.preventDefault();void exit();}};
 const controls=()=>{const hidden=shell.classList.toggle('hide-touch');touch.textContent=hidden?'Mostrar controles':'Ocultar controles';touch.setAttribute('aria-pressed',String(hidden));clearInput();canvas.focus();};
 button.addEventListener('click',toggle);touch.addEventListener('click',controls);document.addEventListener('fullscreenchange',changed);document.addEventListener('keydown',key);
 return()=>{disposed=true;button.removeEventListener('click',toggle);touch.removeEventListener('click',controls);document.removeEventListener('fullscreenchange',changed);document.removeEventListener('keydown',key);if(expanded)void exit();};
}
