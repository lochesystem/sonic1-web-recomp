import fs from'node:fs';import{swingPosition,stepLargePlatform}from'../web/ghz.js';const bytes=new Uint8Array(fs.readFileSync(process.argv[2])),swing=[],platform=[];
for(const radius of [104,136])for(const flip of [false,true])for(let angle=0;angle<=128;angle++)swing.push({radius,flip,angle,...swingPosition(bytes,{originX:2280,originY:456,sub:8,flip},angle,radius)});
for(let old=0;old<=128;old++){const o={originY:648,motion:old};stepLargePlatform(o,128-old);platform.push({old,next:128-old,y:o.rawY,motion:o.motion});}
console.log(JSON.stringify({swing,platform}));
