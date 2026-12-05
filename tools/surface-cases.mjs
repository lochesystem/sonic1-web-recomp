import fs from 'node:fs';
import {createTerrain} from '../web/terrain.js';
import {alignTerrainSurface,surfaceQuadrant,repelSlowSurface,adjustGroundObstacle} from '../web/player.js';
const bytes=new Uint8Array(fs.readFileSync(process.argv[2])),world=createTerrain(bytes);
let input='';for await(const chunk of process.stdin)input+=chunk;
const answers=JSON.parse(input).map(c=>{const p={...c};if(c.operation==='repel'){repelSlowSurface(p);return {inertia:p.inertia,grounded:p.grounded,lockTime:p.lockTime};}if(c.operation==='obstacle'){adjustGroundObstacle(p,world);return {vx:p.vx,vy:p.vy,inertia:p.inertia};}alignTerrainSurface(p,world);return {x:p.x,y:p.y,angle:p.angle,grounded:p.grounded};});
console.log(JSON.stringify({answers,chunks:Buffer.from(world.chunks).toString('base64'),quadrants:Array.from({length:256},(_,a)=>surfaceQuadrant(a))}));
