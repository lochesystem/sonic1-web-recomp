import{velocityAngle}from'./player.js?v=0.14.0';
import{SS_ROM}from'./special-data.js?v=0.14.0';
import{enigma,nemesis}from'./codecs.js?v=0.14.0';
import{calcSine}from'./core.js?v=0.14.0';
import{mapping,palette,rasterSprite}from'./sprites.js?v=0.14.0';
import{blitSprite}from'./rings.js?v=0.14.0';
export function specialLayout(bytes,id){const words=enigma(bytes,SS_ROM.layouts[id]),grid=new Uint8Array(128*128);for(let i=0;i<4096;i++){const word=words[i>>1];grid[(32+(i>>6))*128+32+(i&63)]=i&1?word&255:word>>8;}return grid;}
export function chooseSpecial(owned=[],cursor=0){for(let i=0;i<6;i++){const id=(cursor+i)%6;if(!owned.includes(id))return id;}return null;}
export function newSpecial(bytes,id=0){const[x,y]=SS_ROM.starts[id];return{id,grid:specialLayout(bytes,id),x:x*65536,y:y*65536,vx:0,vy:0,inertia:0,angle:0,rotate:64,air:true,ticks:0,rings:0,ringLives:[],cooldown:0,reverseCooldown:0,glass:new Map(),ghost:0,wasJump:false,phase:'play',timer:0,won:false,bonus:0,continueAwarded:false,events:[],history:[]};}
export const ssSolid=id=>!!id&&id!==0x28&&(id<0x3a||id>=0x4b);
export function specialWall(s,x,y){const col=Math.floor((((x>>16)+20)&65535)/24),row=Math.floor((((y>>16)+68)&65535)/24);let found=null;for(const k of [row*128+col,row*128+col+1,(row+1)*128+col,(row+1)*128+col+1])if(ssSolid(s.grid[k]??0))found={id:s.grid[k],index:k};return found;}
export function specialMove(s,input,rom){
 const trig=a=>calcSine(rom,a&255);let jumped=false;
 if(!s.air&&input.jump&&!s.wasJump){const t=trig(-((s.angle>>8)&252)-64);s.vx=t.cosine*1664>>8;s.vy=t.sine*1664>>8;s.air=true;s.events.push('jump');jumped=true;}
 for(const dir of [-1,1])if(input[dir<0?'left':'right']){s.inertia+=dir*(s.inertia*dir<0?64:12);s.inertia=Math.max(-2048,Math.min(2048,s.inertia));}
 if(!input.left&&!input.right)s.inertia=Math.sign(s.inertia)*Math.max(0,Math.abs(s.inertia)-12);
 const move=trig(-(((s.angle>>8)+32)&192)),mx=move.cosine*s.inertia,my=move.sine*s.inertia;
 s.x+=mx;s.y+=my;let contact=specialWall(s,s.x,s.y);if(contact){s.x-=mx;s.y-=my;s.inertia=0;}
 const gravity=trig((s.angle>>8)&252);let dx=s.vx*256+gravity.sine*42,dy=s.vy*256+gravity.cosine*42,nx=s.x+dx,ny=s.y;
 const hitX=specialWall(s,nx,ny);if(hitX){contact=hitX;nx-=dx;dx=0;s.vx=0;s.air=false;}
 ny+=dy;const hitY=specialWall(s,nx,ny);if(hitY){contact=hitY;dy=0;s.vy=0;if(!hitX)s.air=false;}else if(!hitX)s.air=true;
 s.vx=dx>>8;s.vy=dy>>8;s.wasJump=!!input.jump;return{contact,jumped};
}
export function specialItem(s,index,solid=false,rom=null){const id=s.grid[index];if(!id)return;
 if(id===0x3a){s.grid[index]=0;s.rings++;s.events.push('ring');}
 else if(id===0x28){s.grid[index]=0;s.events.push('extraLife');s.lifeAward=(s.lifeAward??0)+1;}
 else if(id>=0x3b&&id<=0x40){s.grid[index]=0;s.won=true;s.emerald=id-0x3b;s.phase='exit';s.timer=90;s.events.push('emerald');}
 else if(id===0x41)s.ghost=1;
 else if(id===0x4a&&s.ghost===1){for(let i=0;i<s.grid.length;i++)if(s.grid[i]===0x41)s.grid[i]=0x2c;s.ghost=0;}
 if(!solid)return;
 if(id===0x27){s.phase='exit';s.timer=90;s.events.push('ssGoal');}
 if(id===0x25){const x=(index%128)*24-20,y=Math.floor(index/128)*24-68,dx=x-(s.x>>16),dy=y-(s.y>>16),trig=calcSine(rom,velocityAngle(rom,dx,dy));s.vx=trig.cosine*-1792>>8;s.vy=trig.sine*-1792>>8;s.air=true;s.events.push('bumper');}
 if((id===0x29||id===0x2a)&&!s.cooldown){s.cooldown=30;if(id===0x29&&Math.abs(s.rotate)===64){s.rotate*=2;s.grid[index]=0x2a;}else if(id===0x2a&&Math.abs(s.rotate)===128){s.rotate/=2;s.grid[index]=0x29;}s.events.push('ssItem');}
 if(id===0x2b&&!s.reverseCooldown){s.reverseCooldown=30;s.rotate=-s.rotate;s.events.push('ssItem');}
 if(id>=0x2d&&id<=0x30&&!s.glass.has(index)){s.glass.set(index,{ticks:36,next:id===0x30?0:id+1});s.events.push('ssGlass');}
}
export function stepSpecial(s,input,rom){s.events=[];s.ticks++;if(s.phase==='results')return s;
 if(s.phase==='exit'){s.angle=(s.angle+Math.abs(s.rotate)+s.timer*32)&65535;if(--s.timer<=0){s.phase='results';s.timer=0;s.remainingBonus=s.rings*100;s.events.push('clear');}return s;}
 if(s.cooldown)s.cooldown--;if(s.reverseCooldown)s.reverseCooldown--;
 for(const[index,g]of s.glass)if(--g.ticks<=0){s.grid[index]=g.next;s.glass.delete(index);}
 const{contact}=specialMove(s,input,rom),col=Math.floor(((s.x>>16)+32)/24),row=Math.floor(((s.y>>16)+80)/24);specialItem(s,row*128+col,false,rom);if(s.phase==='play'&&contact)specialItem(s,contact.index,true,rom);
 s.x+=s.vx*256;s.y+=s.vy*256;s.angle=(s.angle+s.rotate)&65535;
 if(s.x<0||s.y<0||s.x>3072*65536||s.y>3072*65536){s.phase='exit';s.timer=90;s.events.push('ssGoal');}
 return s;
}
export function createSpecialSprites(bytes){const vram=new Uint8Array(65536),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),colors=Array.from({length:4},(_,i)=>palette(bytes,SS_ROM.palette+i*32)).flat(),cache=new Map();for(const[at,tile]of SS_ROM.art)vram.set(nemesis(bytes,at),tile*32);
 return(id,angle=0,tick=0)=>{if(!id||id===0x4a)return null;const at=SS_ROM.table+(id-1)*6,raw=view.getUint32(at),map=raw&0xffffff,gfx=view.getUint16(at+4);let frame=raw>>>24;if(id<=0x24)frame=(angle>>2)&15;else if(id===0x3a)frame=Math.floor(tick/8)%4;const count=view.getUint16(map)/2;frame%=count;const key=id+':'+frame;if(!cache.has(key)){const pieces=mapping(bytes,map,frame).map(p=>({...p,tile:(p.tile+gfx)&65535}));cache.set(key,rasterSprite(vram,pieces,colors));}return cache.get(key);};
}
export function drawSpecial(ctx,s,sprite,sonic,owned=[]){
 ctx.fillStyle='#111b46';ctx.fillRect(0,0,320,224);ctx.fillStyle='#23335d';for(let i=0;i<12;i++){const x=(i*47+s.ticks*.12)%340;ctx.fillRect(x,(i*37)%224,2,2);}
 const angle=(s.angle>>8)&252,a=angle*Math.PI/128,cos=Math.cos(a),sin=Math.sin(a),pixels=ctx.getImageData(0,0,320,224),px=s.x/65536,py=s.y/65536,col=Math.floor((px+20)/24),row=Math.floor((py+68)/24);
 for(let y=row-10;y<=row+10;y++)for(let x=col-10;x<=col+10;x++){const index=y*128+x,id=s.grid[index];if(!id||s.glass.has(index)&&Math.floor(s.ticks/3)%2)continue;const dx=x*24-20-px,dy=y*24-68-py,cx=160+dx*cos-dy*sin,cy=112+dx*sin+dy*cos;if(cx< -40||cx>360||cy< -40||cy>264)continue;const block=sprite(id,angle,s.ticks);if(block)blitSprite(pixels.data,block,Math.floor(cx),Math.floor(cy));}
 blitSprite(pixels.data,sonic(46+Math.floor(s.ticks/4)%5),160,112);ctx.putImageData(pixels,0,0);ctx.font='bold 11px monospace';ctx.fillStyle='#fff';ctx.fillText('SPECIAL STAGE '+(s.id+1),8,15);ctx.fillText('RINGS '+s.rings,8,30);ctx.fillText('EMERALDS '+owned.length+'/6',208,15);
 if(s.phase==='results'){ctx.fillStyle='rgba(5,10,30,.94)';ctx.fillRect(20,55,280,132);ctx.textAlign='center';ctx.fillStyle=s.won?'#ffe061':'#fff';ctx.font='bold 16px monospace';ctx.fillText(s.won?'CHAOS EMERALD!':'SPECIAL STAGE CLEAR',160,82);ctx.font='12px monospace';ctx.fillStyle='#fff';ctx.fillText('RING BONUS '+s.remainingBonus,160,109);ctx.fillText('TOTAL '+s.bonus,160,130);ctx.fillText('ESMERALDAS '+owned.length+' / 6',160,154);ctx.textAlign='start';}
}
