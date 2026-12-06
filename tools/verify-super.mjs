import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createSonicSprites,palette,SONIC_FRAMES} from '../web/sprites.js';
import {createSuperSprites,superPalette,drawSuperAura} from '../web/super-sprites.js';
import {PlayLab} from '../web/play.js';
import {SuperLab} from '../web/super-lab.js';
const bytes=new Uint8Array(fs.readFileSync(process.argv[2])),before=bytes.slice(),normal=createSonicSprites(bytes),gold=createSuperSprites(bytes),base=palette(bytes,0x2388);
let recoloredPixels=0;
for(let phase=0;phase<3;phase++){
 const colors=superPalette(bytes,12,phase);for(let i=0;i<16;i++)if(i<2||i>5)assert.deepEqual(colors[i],base[i]);
 assert.deepEqual(superPalette(bytes,0,phase),base);
 for(let frame=0;frame<SONIC_FRAMES;frame++){
  const a=normal(frame),b=gold(frame,12,phase);assert.ok(96-a.originX*3>=0&&88-a.originY*3>=0&&96+(a.width-a.originX)*3<=192&&88+(a.height-a.originY)*3<=176,'Preview contains the complete frame');assert.deepEqual([b.width,b.height,b.originX,b.originY],[a.width,a.height,a.originX,a.originY]);assert.deepEqual(gold(frame,0,phase).rgba,a.rgba);
  for(let i=0;i<a.rgba.length;i+=4){assert.equal(b.rgba[i+3],a.rgba[i+3]);const pixel=Array.from(a.rgba.subarray(i,i+3)),index=base.findIndex((p,n)=>n>=2&&n<=5&&p.every((v,c)=>v===pixel[c]));if(index>=2&&a.rgba[i+3]){assert.deepEqual(Array.from(b.rgba.subarray(i,i+3)),colors[index]);recoloredPixels++;}else assert.deepEqual(b.rgba.subarray(i,i+4),a.rgba.subarray(i,i+4));}
 }
}
assert.ok(recoloredPixels>0);assert.deepEqual(bytes,before);assert.deepEqual(createSonicSprites(bytes)(1).rgba,normal(1).rgba);
const pixels=new Uint8ClampedArray(320*224*4);drawSuperAura(pixels,{ticks:20},160,112,12,20);assert.ok(pixels.some(v=>v));const empty=new Uint8ClampedArray(pixels.length);drawSuperAura(empty,{ticks:20},160,112,0,20);assert.ok(empty.every(v=>v===0));
// Minimal DOM/canvas adapter: exercises real controllers and event isolation,
// not browser rendering, layout, AudioWorklet or touch-device compatibility.
const ctx=()=>({data:new Uint8ClampedArray(320*224*4),putImageData(i){this.data.set(i.data.subarray(0,this.data.length));},getImageData(){return{data:this.data.slice()};},clearRect(){this.data.fill(0);},fillRect(){},fillText(){},drawImage(){}});
class Element{
 constructor(id){this.id=id;this.tagName='BUTTON';this.events=new Map();this.value=id.endsWith('playScene')?'act1':id==='super-sequence'?'andando':'';this.width=320;this.height=224;this.context=ctx();this.disabled=true;this.textContent='';}
 addEventListener(n,f){if(!this.events.has(n))this.events.set(n,new Set());this.events.get(n).add(f);}removeEventListener(n,f){this.events.get(n)?.delete(f);}dispatch(n,e={}){for(const f of this.events.get(n)??[])f({target:this,preventDefault(){},pointerId:1,...e});}getContext(){return this.context;}focus(){focused=this.id;}setPointerCapture(){}setAttribute(n,v){this[n]=v;}
}
let focused='';const elements=new Map([...fs.readFileSync(new URL('../web/index.html',import.meta.url),'utf8').matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element(m[1])]));globalThis.ImageData=class{constructor(data){this.data=data;}};globalThis.document=new Element('document');document.getElementById=id=>{assert.ok(elements.has(id),id);return elements.get(id);};document.createElement=()=>new Element('offscreen');globalThis.window=new Element('window');
for(const id of ['play','super-play','super-normalPreview','super-goldPreview'])elements.get(id).tagName='CANVAS';
let original,experiment;const activate=chosen=>{for(const l of [original,experiment?.play])if(l&&l!==chosen){l.active=false;l.clear();l.last=0;}};
original=new PlayLab(bytes,null,null,{onStart:activate});experiment=new SuperLab(bytes,null,activate);
elements.get('resetPlay').dispatch('click');assert.ok(original.active);elements.get('super-resetPlay').dispatch('click');assert.ok(experiment.play.active&&!original.active);assert.equal(experiment.play.player.superInvincible,true);assert.ok(!original.player.superInvincible);const originalX=original.player.x;for(let i=0;i<100;i++)experiment.play.tick();window.dispatch('keydown',{code:'ArrowRight',target:elements.get('super-play')});assert.ok(experiment.play.input.right);assert.ok(!original.input.right);for(let i=0;i<30;i++)experiment.play.tick();assert.equal(original.player.x,originalX);
const physics={x:experiment.play.player.x,y:experiment.play.player.y,vx:experiment.play.player.vx,vy:experiment.play.player.vy,rings:experiment.play.session.count,lives:experiment.play.game.lives};elements.get('super-transform').dispatch('click');assert.equal(focused,'super-play');assert.deepEqual({x:experiment.play.player.x,y:experiment.play.player.y,vx:experiment.play.player.vx,vy:experiment.play.player.vy,rings:experiment.play.session.count,lives:experiment.play.game.lives},physics,'Changing appearance does not change physics or resources');experiment.update(100);experiment.update(200);assert.equal(experiment.level,0);assert.equal(experiment.play.player.superInvincible,false);
elements.get('super-transform').dispatch('click');experiment.update(300);assert.equal(experiment.level,12);assert.equal(experiment.play.player.superInvincible,true);
elements.get('super-playPause').dispatch('click');const ticks=experiment.play.player.ticks,flash=experiment.flash;experiment.update(1000);assert.equal(experiment.play.player.ticks,ticks);assert.equal(experiment.flash,flash);elements.get('super-playPause').dispatch('click');experiment.play.tick();assert.equal(experiment.play.player.ticks,ticks+1);
elements.get('resetPlay').dispatch('click');assert.ok(original.active&&!experiment.play.active);assert.ok(!experiment.play.input.right);assert.deepEqual(original.sonicSprites(1).rgba,normal(1).rgba);
experiment.destroy();original.destroy();assert.ok(elements.get('super-transform').disabled&&elements.get('super-playLeft').disabled);assert.equal([...window.events.values()].reduce((n,s)=>n+s.size,0),0);
console.log(JSON.stringify({frames:88,palettePhases:3,comparisons:264,recoloredPixels,transparentPixelsPreserved:true,originsAndDimensionsPreserved:true,allPreviewFramesFit:true,nonBlueColorsPreserved:true,zeroBlendMatchesOriginal:true,romUnmodified:true,originalRendererUnmodified:true,auraToggle:true,controllers:{separateCanvases:true,exclusiveKeyboard:true,transformDoesNotChangePhysicsOrResources:true,transformRestoresCanvasFocus:true,pauseFreezesVisualsAndGame:true,returnToOriginal:true,cleanup:true,powerFollowsTransformation:true},scope:'Original ROM sprite recoloring and headless controller integration. Keeps Sonic 1 silhouette/poses and physics; does not introduce Sonic 2 sprites, speed or ring drain. Experimental gold form supplies separate invincibility; monitor timer stays independent. No independent original Super Sonic equivalence or real-browser claim.'},null,2));
