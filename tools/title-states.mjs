import fs from 'node:fs';import {titleState,createTitle} from '../web/title.js';
const title=createTitle(new Uint8Array(fs.readFileSync(process.argv[2])));
const frames=[0,29,30,38,46,86,94,102,120];
process.stdout.write(JSON.stringify({states:Array.from({length:512},(_,i)=>titleState(i)),frames:frames.map(tick=>({tick,rgba:Buffer.from(title.render(tick).rgba).toString('base64')}))}));
