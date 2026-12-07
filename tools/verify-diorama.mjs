import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createTerrain} from '../web/terrain.js';
import {newGame,stepGame} from '../web/game.js';
import {buildDepthMesh,DioramaRenderer,solidPixel} from '../web/diorama.js';
import {createSonicSprites} from '../web/sprites.js';
import {createRingSprites} from '../web/rings.js';
import {createObjectSprites} from '../web/objects.js';
const bytes=new Uint8Array(fs.readFileSync(process.argv[2])),baseTerrain=createTerrain(bytes),mesh=buildDepthMesh(bytes,baseTerrain);
assert.ok(mesh.cells>1000&&mesh.faces>100);assert.equal(mesh.vertices.length%36,0);assert.equal(mesh.vertices.length/36,mesh.faces+2);assert.ok(mesh.vertices.every(Number.isFinite));assert.ok(mesh.vertices.length<1000000);
for(let i=0;i<mesh.vertices.length;i+=6){assert.ok(mesh.vertices[i]>=0&&mesh.vertices[i]<=2176);assert.ok(mesh.vertices[i+2]>=-112&&mesh.vertices[i+2]<=.21);assert.ok(mesh.vertices[i+3]>=0&&mesh.vertices[i+3]<=1);assert.ok(mesh.vertices[i+4]>=0&&mesh.vertices[i+4]<=1);}
assert.ok(solidPixel(bytes,baseTerrain,80,970));assert.ok(!solidPixel(bytes,baseTerrain,80,900));
// Exercise renderer data uploads and every camera using the actual ROM. This adapter
// validates budgets/finite data/cleanup; GPU shader and visual checks remain browser work.
let draws=0,allocated=0,deleted=0;const uploads=[];
const g=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:()=>({}),bufferData:(target,data)=>assert.ok(data.every(Number.isFinite)),texImage2D:(...args)=>{assert.equal(args[8].length,args[3]*args[4]*4);uploads.push([args[3],args[4]]);},drawArrays:(type,start,count)=>{assert.ok(Number.isInteger(count)&&count>=0);draws++;}}, {get(o,k){if(k in o)return o[k];if(k.startsWith('create'))return ()=>{allocated++;return {};};if(k.startsWith('delete'))return ()=>deleted++;return k===k.toUpperCase()?0:()=>{};}});
let game=newGame(bytes,baseTerrain,'opening');const play={bytes,baseTerrain,sonicSprites:createSonicSprites(bytes),ringSprites:createRingSprites(bytes),objectSprites:createObjectSprites(bytes),...game};
const renderer=new DioramaRenderer(play,{width:960,height:540,getContext:()=>g});
for(const camera of ['diorama','lateral','opposite']){renderer.camera=camera;for(let t=0;t<150;t++){game=stepGame(game,{right:true,jump:t%50<12},baseTerrain,bytes,new DataView(bytes.buffer));Object.assign(play,game);if(t%15===0)renderer.render();}}
assert.equal(draws,90);assert.deepEqual(uploads,[[4096,1024],[512,256],[1024,1024]]);renderer.destroy();assert.equal(deleted,allocated);
console.log(JSON.stringify({cells:mesh.cells,exposedFaces:mesh.faces,vertices:mesh.vertices.length/6,draws,finiteUploads:true,allCameras:true,resourceCleanup:true,scope:'ROM-derived geometry and renderer adapter; no GPU or physical controller claim'},null,2));
