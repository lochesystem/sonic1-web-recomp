import fs from 'node:fs';
import {calcSineRegisters} from '../web/core.js';
const bytes=fs.readFileSync(process.argv[2]);
const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
const cases=JSON.parse(fs.readFileSync(0,'utf8'));
process.stdout.write(JSON.stringify(cases.map(([d0,d1])=>calcSineRegisters(view,d0,d1))));
