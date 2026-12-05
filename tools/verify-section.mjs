import fs from 'node:fs';import assert from 'node:assert/strict';
import {createTerrain} from '../web/terrain.js';import {newPlayer,stepTerrainPlayer,SECTION_END} from '../web/play.js';
import{newObjects,withBridges,stepBridges,alignBridge,bridgeAt}from'../web/objects.js';
const bytes=new Uint8Array(fs.readFileSync(process.argv[2])),rom=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),world=createTerrain(bytes);
function replay(jumpAt=-1,hold=0){const p=newPlayer(),objects=newObjects(bytes,SECTION_END),level=withBridges(world,objects),trace=[];let minimum=Infinity;
  for(let tick=0;tick<600;tick++){
    stepBridges(bytes,objects,p);stepTerrainPlayer(p,{left:false,right:tick>=10,jump:tick>=jumpAt&&tick<jumpAt+hold&&jumpAt>=0},level,rom);alignBridge(objects,p);
    minimum=Math.min(minimum,p.y/256);
    assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));assert.ok(p.x>=20*256&&p.x<SECTION_END*256);assert.ok(!p.fell,'Opening replay must not fall out of level');
    if(p.grounded){if(jumpAt<0&&p.x<1024*256)assert.ok(Math.abs(p.y/256-p.cameraY-136)<0.001,'Walking camera must keep the player 136px below the top');const y=Math.floor(p.y/256)+19,x=Math.floor(p.x/256);const floor=Math.min(level.probe(x-9,y).distance,level.probe(x+9,y).distance);if(p.x<1856*256&&!bridgeAt(objects,p.x/256,p.y/256+19,2))assert.equal(floor,0,'Grounded feet must align with a ROM floor sensor');}
    if(tick%60===0)trace.push({tick,x:Math.floor(p.x/256),y:Math.floor(p.y/256),angle:p.angle,grounded:p.grounded,cameraX:Math.floor(p.cameraX),cameraY:Math.floor(p.cameraY)});
  }
  assert.ok(p.reachedEnd,'Replay must reach the end of the opening section');return {trace,minimum,endX:p.x/256};
}
const walking=replay(),jumping=replay(75,24);assert.deepEqual(replay(),walking,'Replay must be deterministic');
// Isolated stationary jumps compare tap vs hold on the real starting terrain.
function jumpHeight(hold){const p=newPlayer();let minimum=p.y/256;for(let t=0;t<160;t++){stepTerrainPlayer(p,{left:false,right:false,jump:t<hold},world,rom);minimum=Math.min(minimum,p.y/256);}assert.ok(p.grounded);return minimum;}
const tap=jumpHeight(1),held=jumpHeight(24);assert.ok(held<tap);
console.log(JSON.stringify({sectionPixels:SECTION_END,replayTicks:600,walking,jumping,tapJumpMinY:tap,heldJumpMinY:held,scope:'Candidate integration/regression checks over real terrain; not an independent full original-engine replay comparison.'},null,2));
