import fs from 'node:fs';import{createTerrain}from'../web/terrain.js';import{newPlayer,stepTerrainPlayer}from'../web/player.js';
const bytes=new Uint8Array(fs.readFileSync(process.argv[2])),world=createTerrain(bytes),rom=new DataView(bytes.buffer);let input='';for await(const c of process.stdin)input+=c;
const traces=JSON.parse(input).map(c=>{const p=Object.assign(newPlayer(),c.initial);return c.inputs.map(i=>{stepTerrainPlayer(p,i,world,rom);return {x:p.x,y:p.y,vx:p.vx,vy:p.vy,inertia:p.inertia,angle:p.angle,grounded:p.grounded};});});
console.log(JSON.stringify({traces,chunks:Buffer.from(world.chunks).toString('base64')}));
