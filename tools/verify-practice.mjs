// Headless controller/game integration. This is not a browser or layout test.
import fs from'node:fs';import assert from'node:assert/strict';import{PlayLab}from'../web/play.js';import{newGame,stepGame}from'../web/game.js';import{createTerrain}from'../web/terrain.js';import{hitEnemies}from'../web/objects.js';
const bytes=new Uint8Array(fs.readFileSync(process.argv[2])),rom=new DataView(bytes.buffer),terrain=createTerrain(bytes);
const outcomes={};
for(const scene of ['loop-right','loop-left','loop-slow','loop-roll']){
 let game=newGame(bytes,terrain,scene),quadrants=new Set(),air=false;
 for(let tick=0;tick<160;tick++){
  game=stepGame(game,{left:scene==='loop-left',right:scene==='loop-right',jump:false},terrain,bytes,rom);
  const p=game.player;if(p.grounded)quadrants.add((p.angle+32)&192);else air=true;
  assert.ok(p.x>=5120*256&&p.x<=5876*256);assert.equal(game.scene,scene);assert.equal(game.objects.enemies.length,0);assert.equal(game.session.rings.length,0);
 }
 const p=game.player;
 if(scene!=='loop-slow'){assert.deepEqual([...quadrants].sort((a,b)=>a-b),[0,64,128,192]);assert.ok(scene==='loop-left'?p.x<5376*256:p.x>5632*256);}
 else assert.ok(air,'Low-speed scene must detach');
 outcomes[scene]={quadrants:[...quadrants].sort((a,b)=>a-b),air,endX:Math.floor(p.x/256)};
 p.restart=true;const reset=stepGame(game,{},terrain,bytes,rom);assert.notEqual(reset,game);assert.equal(reset.scene,scene);
}
// Newly added ball posture must integrate with the existing bridge/combat path.
let bridgeGame=newGame(bytes,terrain);bridgeGame.objects.enemies.forEach(e=>e.defeated=true);
Object.assign(bridgeGame.player,{x:1192*256,y:882*256,rolling:true,radius:14,widthRadius:7,inertia:512,vx:512});
for(let t=0;t<20;t++)bridgeGame=stepGame(bridgeGame,{down:true},terrain,bytes,rom);
assert.ok(bridgeGame.objects.bridges[0].nudge>0);assert.ok(bridgeGame.player.grounded);
const combat=newGame(bytes,terrain),enemy=combat.objects.enemies[0];enemy.mode='drive';
Object.assign(combat.player,{x:enemy.x,y:enemy.y,rolling:true,radius:14,widthRadius:7,vy:0,cameraX:enemy.x/256-160,cameraY:enemy.y/256-136});
hitEnemies(bytes,combat.objects,combat.session,combat.player);assert.equal(combat.objects.kills,1);assert.equal(combat.player.vy,0);assert.equal(combat.player.dead,undefined);
class Element{
 constructor(id,tagName='BUTTON'){this.id=id;this.tagName=tagName;this.value=id==='playScene'?'opening':'';this.events=new Map();this.disabled=true;this.textContent='';}
 addEventListener(name,fn){if(!this.events.has(name))this.events.set(name,new Set());this.events.get(name).add(fn);}
 removeEventListener(name,fn){this.events.get(name)?.delete(fn);}
 dispatch(name,event={}){for(const fn of this.events.get(name)??[])fn({target:this,preventDefault(){},pointerId:1,...event});}
 setPointerCapture(){} focus(){}
}
const pixels=new Uint8ClampedArray(320*224*4),context={putImageData(image){pixels.set(image.data);},getImageData(){return {data:pixels.slice()};},clearRect(){pixels.fill(0);},fillRect(){},fillText(){}};
const elements=new Map([...fs.readFileSync(new URL('../web/index.html',import.meta.url),'utf8').matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element(m[1])]));elements.get('play').tagName='CANVAS';elements.get('play').getContext=()=>context;
globalThis.ImageData=class{constructor(data){this.data=data;}};globalThis.document=new Element('document');document.getElementById=id=>{assert.ok(elements.has(id),id);return elements.get(id);};globalThis.window=new Element('window');
const effects=[],lab=new PlayLab(bytes,null,{setScene(){},effect(name){effects.push(name);}});
assert.ok(pixels.some(v=>v!==0),'Terrain and sprites produce pixels');
elements.get('resetPlay').dispatch('click');assert.ok(lab.active);
window.dispatch('keydown',{code:'ArrowRight',target:elements.get('play')});assert.equal(lab.input.right,true);for(let t=0;t<90;t++)lab.tick();window.dispatch('keyup',{code:'ArrowRight'});
elements.get('playDown').dispatch('pointerdown');assert.equal(lab.input.down,true);lab.tick();assert.ok(lab.player.rolling);assert.ok(effects.includes('roll'));elements.get('playDown').dispatch('lostpointercapture');assert.equal(lab.input.down,false);
window.dispatch('keydown',{code:'ArrowUp',target:elements.get('play')});window.dispatch('blur');assert.ok(Object.values(lab.input).every(v=>!v));
elements.get('playScene').value='loop-left';elements.get('playScene').dispatch('change');assert.equal(lab.game.scene,'loop-left');assert.equal(lab.player.x,5660*256);lab.draw();assert.match(elements.get('playStatus').textContent,/sem objetos/);
elements.get('playScene').value='act1';elements.get('playScene').dispatch('change');assert.ok(lab.game.isFullAct);lab.draw();
window.dispatch('keydown',{code:'KeyP',target:elements.get('play')});assert.ok(lab.paused);const pausedTicks=lab.player.ticks;lab.update(100);lab.update(1000);assert.equal(lab.player.ticks,pausedTicks);elements.get('playPause').dispatch('click');assert.ok(!lab.paused);lab.tick();assert.equal(lab.player.ticks,pausedTicks+1);lab.draw();
elements.get('playScene').value='act2';elements.get('playScene').dispatch('change');assert.equal(lab.game.act,2);assert.equal(lab.game.terrain.act,2);lab.draw();elements.get('playScene').value='loop-right';elements.get('playScene').dispatch('change');assert.equal(lab.baseTerrain.act,1);assert.equal(lab.game.world.chunkAt(5376,512),0xb5);lab.draw();
// Special-stage controller drawing must also pass the player to skin callbacks.
const originalSprite=lab.sonicSprites;lab.sonicSprites=(frame,player)=>{assert.ok(player,'Skin callback receives player during specials');return originalSprite(frame);};
for(let id=1;id<=6;id++){elements.get('playScene').value='special'+id;elements.get('playScene').dispatch('change');assert.equal(lab.game.ss.id,id-1);for(let i=0;i<10;i++)lab.tick();lab.draw();assert.match(elements.get('playStatus').textContent,/Special Stage/);}
lab.destroy();assert.ok(['playScene','playUp','playDown','playJump'].every(id=>elements.get(id).disabled));assert.equal([...window.events.values()].reduce((n,e)=>n+e.size,0),0);
console.log(JSON.stringify({scenes:outcomes,rollingBridge:true,rollingAttackNoAirBounce:true,controller:{keyboard:true,pointerRoll:true,pointerRelease:true,blurClears:true,sceneChange:true,cleanup:true,renderHasPixels:true,rollSoundEvent:true,fullActSelection:true,pauseFreezesTime:true,resume:true,directAct2AndReturnToAct1Practice:true,sixSpecialSelectionsAndSkinCallback:true},scope:'Candidate game/controller integration using a minimal DOM/canvas adapter. No real browser execution, visual inspection, responsive layout, AudioWorklet or mobile-device validation.'},null,2));
