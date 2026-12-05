import fs from 'node:fs';import{createTerrain}from'../web/terrain.js';import{newPlayer,stepTerrainPlayer}from'../web/play.js';
const b=new Uint8Array(fs.readFileSync(process.argv[2])),world=createTerrain(b),rom=new DataView(b.buffer);let s='';for await(const x of process.stdin)s+=x;const cases=JSON.parse(s);
const traces=cases.map(inputs=>{const p=newPlayer();return inputs.map(i=>{stepTerrainPlayer(p,i,world,rom);return {x:p.x,y:p.y,vx:p.vx,vy:p.vy,inertia:p.inertia,angle:p.angle,grounded:p.grounded};});});
console.log(JSON.stringify({traces,chunks:Buffer.from(world.chunks).toString('base64')}));
