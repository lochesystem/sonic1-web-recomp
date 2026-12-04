import fs from 'node:fs';
import {nemesis,enigma,kosinski,segaFrame} from '../web/codecs.js';
const bytes=new Uint8Array(fs.readFileSync(process.argv[2]));
const cases=JSON.parse(fs.readFileSync(0,'utf8'));
const data=cases.map(({kind,offset,base=0})=>{
 const decoded=kind==='nemesis'?nemesis(bytes,offset):kind==='kosinski'?kosinski(bytes,offset):enigma(bytes,offset,base);
 if(kind!=='enigma')return Buffer.from(decoded).toString('base64');
 const out=Buffer.alloc(decoded.length*2);decoded.forEach((v,i)=>out.writeUInt16BE(v,i*2));return out.toString('base64');
});
process.stdout.write(JSON.stringify({data,frame:Buffer.from(segaFrame(bytes).rgba).toString('base64')}));
