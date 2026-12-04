import fs from 'node:fs';import {createTerrain} from '../web/terrain.js';
const world=createTerrain(new Uint8Array(fs.readFileSync(process.argv[2]))),cases=JSON.parse(fs.readFileSync(0,'utf8'));
process.stdout.write(JSON.stringify({chunks:Buffer.from(world.chunks).toString('base64'),answers:cases.map(({x,y,...options})=>world.probe(x,y,options))}));
