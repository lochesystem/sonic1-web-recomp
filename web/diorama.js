// An isolated presentation layer: simulation stays in PlayLab / the ROM-derived port.
import {PlayLab} from './play.js?v=0.15.0';
import {GHZ} from './terrain.js?v=0.15.0';
const W=4096,H=1024,Y0=512,END=2176,STEP=8,DEPTH=112;
export function solidPixel(bytes,terrain,x,y){
 const word=terrain.blockAt(x,y);if(!(word&0x2000))return false;
 const id=bytes[GHZ.collision+(word&2047)];if(!id)return false;
 const column=word&0x800?15-(x&15):x&15;
 let h=(bytes[GHZ.heights+id*16+column]<<24)>>24;if(word&0x1000)h=-h;
 return h>0?(y&15)>=16-h:h<0&&(y&15)<-h;
}
function quad(out,points,uv,shade=1){
 for(const i of [0,1,2,0,2,3])out.push(...points[i],...uv[i],shade);
}
const rectUV=(u,v,w,h)=>[[u,v],[u+w,v],[u+w,v+h],[u,v+h]];
export function buildDepthMesh(bytes,terrain){
 const out=[],nx=END/STEP,ny=H/STEP,grid=new Uint8Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)grid[j*nx+i]=+solidPixel(bytes,terrain,i*STEP+4,Y0+j*STEP+4);
 const has=(i,j)=>i>=0&&i<nx&&j>=0&&j<ny&&grid[j*nx+i];
 let cells=0,faces=0;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(has(i,j)){
  cells++;const x=i*STEP,y=Y0+j*STEP,u=x/W,v=j*STEP/H,uv=rectUV(u,v,STEP/W,STEP/H);
  if(!has(i,j-1)){quad(out,[[x,-y,0],[x+STEP,-y,0],[x+STEP,-y,-DEPTH],[x,-y,-DEPTH]],uv,1.08);faces++;}
  if(!has(i,j+1)){quad(out,[[x,-y-STEP,0],[x+STEP,-y-STEP,0],[x+STEP,-y-STEP,-DEPTH],[x,-y-STEP,-DEPTH]],uv,.48);faces++;}
  if(!has(i-1,j)){quad(out,[[x,-y,0],[x,-y-STEP,0],[x,-y-STEP,-DEPTH],[x,-y,-DEPTH]],uv,.7);faces++;}
  if(!has(i+1,j)){quad(out,[[x+STEP,-y,0],[x+STEP,-y-STEP,0],[x+STEP,-y-STEP,-DEPTH],[x+STEP,-y,-DEPTH]],uv,.82);faces++;}
 }
 // Original front art includes non-solid flowers and palms, kept as cutouts.
 quad(out,[[0,-Y0,.2],[END,-Y0,.2],[END,-Y0-H,.2],[0,-Y0-H,.2]],rectUV(0,0,END/W,1));
 quad(out,[[0,-Y0,-DEPTH],[END,-Y0,-DEPTH],[END,-Y0-H,-DEPTH],[0,-Y0-H,-DEPTH]],rectUV(0,0,END/W,1),.65);
 return {vertices:new Float32Array(out),cells,faces};
}
function sampler(bytes,t){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),chunks=new DataView(t.chunks.buffer,t.chunks.byteOffset,t.chunks.byteLength);
 const colors=Array.from({length:64},(_,i)=>{const a=i<16?GHZ.sonicPalette+i*2:GHZ.palette+(i-16)*2,w=view.getUint16(a);return [1,5,9].map(s=>Math.round(((w>>s)&7)*255/7));});
 return (x,y,bg=false)=>{
  let word=t.blockAt(x,y);
  if(bg){const c=t.chunkAt(x,y,true);if(!c)return null;const at=(((c&127)-1)&127)*512+((y&255)>>4)*32+((x&255)>>4)*2;word=chunks.getUint16(at);}
  const sx=word&0x800?15-(x&15):x&15,sy=word&0x1000?15-(y&15):y&15;
  const tile=t.blocks[(word&1023)*4+(sy>>3)*2+(sx>>3)]??0,tx=tile&0x800?7-(sx&7):sx&7,ty=tile&0x1000?7-(sy&7):sy&7;
  const packed=t.vram[(tile&2047)*32+ty*4+(tx>>1)],p=tx&1?packed&15:packed>>4;
  return p?colors[p+((tile>>13)&3)*16]:null;
 };
}
export class DioramaRenderer{
 constructor(play,canvas){
  this.play=play;this.canvas=canvas;this.gl=canvas.getContext('webgl',{alpha:false,antialias:false});if(!this.gl)throw Error('WebGL indisponível');
  const g=this.gl;this.resources=[];this.camera='diorama';
  const shader=(type,source)=>{const s=g.createShader(type);g.shaderSource(s,source);g.compileShader(s);this.resources.push(['Shader',s]);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));return s;};
  this.program=g.createProgram();this.resources.push(['Program',this.program]);g.attachShader(this.program,shader(g.VERTEX_SHADER,`attribute vec3 position;attribute vec2 uv;attribute float shade;uniform vec3 target;uniform vec2 angles;uniform vec2 halfSize;varying vec2 tex;varying float light;void main(){vec3 d=position-target;float rx=cos(angles.x)*d.x-sin(angles.x)*d.z;float rz=sin(angles.x)*d.x+cos(angles.x)*d.z;float ry=cos(angles.y)*d.y-sin(angles.y)*rz;float depth=sin(angles.y)*d.y+cos(angles.y)*rz;gl_Position=vec4(rx/halfSize.x,ry/halfSize.y,-depth/4096.0,1.0);tex=uv;light=shade;}`));
  g.attachShader(this.program,shader(g.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D image;varying vec2 tex;varying float light;void main(){vec4 c=texture2D(image,tex);if(c.a<0.5)discard;gl_FragColor=vec4(c.rgb*light,1.0);}`));g.linkProgram(this.program);if(!g.getProgramParameter(this.program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(this.program));g.useProgram(this.program);
  this.locations=Object.fromEntries(['position','uv','shade'].map(k=>[k,g.getAttribLocation(this.program,k)]));this.uniforms=Object.fromEntries(['target','angles','halfSize'].map(k=>[k,g.getUniformLocation(this.program,k)]));
  this.staticBuffer=this.buffer();this.dynamicBuffer=this.buffer();this.backgroundBuffer=this.buffer();
  const sample=sampler(play.bytes,play.baseTerrain),pixels=new Uint8Array(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<END;x++){const c=sample(x,y+Y0);if(c)pixels.set([...c,255],(y*W+x)*4);}
  this.terrainTexture=this.texture(W,H,pixels);this.mesh=buildDepthMesh(play.bytes,play.baseTerrain);g.bindBuffer(g.ARRAY_BUFFER,this.staticBuffer);g.bufferData(g.ARRAY_BUFFER,this.mesh.vertices,g.STATIC_DRAW);
  const bg=new Uint8Array(512*256*4);for(let y=0;y<256;y++)for(let x=0;x<512;x++){const c=sample(x,y,true)??[105,207,238];bg.set([...c,255],(y*512+x)*4);}this.bgTexture=this.texture(512,256,bg,true);
  this.atlas=new Map();const atlas=new Uint8Array(1024*1024*4);let ax=0,ay=0,row=0;
  const add=(key,s)=>{if(ax+s.width+2>1024){ax=0;ay+=row+2;row=0;}if(ay+s.height>1024)throw Error('Atlas excedeu o orçamento');for(let y=0;y<s.height;y++)atlas.set(s.rgba.subarray(y*s.width*4,(y+1)*s.width*4),((ay+y)*1024+ax)*4);this.atlas.set(key,{...s,uv:[ax/1024,ay/1024,s.width/1024,s.height/1024]});ax+=s.width+2;row=Math.max(row,s.height);};
  for(let i=0;i<88;i++)add('sonic'+i,play.sonicSprites(i));
  play.ringSprites.forEach((s,i)=>add('ring'+i,s));for(const [kind,sprites]of Object.entries(play.objectSprites))sprites.forEach((s,i)=>add(kind+i,s));
  this.spriteTexture=this.texture(1024,1024,atlas);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.clearColor(.41,.81,.93,1);
 }
 buffer(){const b=this.gl.createBuffer();this.resources.push(['Buffer',b]);return b;}
 texture(w,h,data,repeat=false){const g=this.gl,t=g.createTexture();this.resources.push(['Texture',t]);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,data);for(const p of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,p,g.NEAREST);for(const p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,p,repeat?g.REPEAT:g.CLAMP_TO_EDGE);return t;}
 draw(buffer,texture,vertices){const g=this.gl;g.bindBuffer(g.ARRAY_BUFFER,buffer);if(vertices)g.bufferData(g.ARRAY_BUFFER,new Float32Array(vertices),g.DYNAMIC_DRAW);for(const [key,size,offset]of [['position',3,0],['uv',2,12],['shade',1,20]]){const a=this.locations[key];g.enableVertexAttribArray(a);g.vertexAttribPointer(a,size,g.FLOAT,false,24,offset);}g.bindTexture(g.TEXTURE_2D,texture);g.drawArrays(g.TRIANGLES,0,vertices?vertices.length/6:this.mesh.vertices.length/6);}
 render(){
  const g=this.gl,p=this.play.player,x=p.x/256,y=p.y/256;
  g.viewport(0,0,this.canvas.width,this.canvas.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(this.program);
  const angles=this.camera==='lateral'?[0,0]:this.camera==='opposite'?[.4,.4]:[-.4,.35];
  const targetX=Math.max(230,Math.min(END-230,x+80)),targetY=-y+30;
  g.uniform3f(this.uniforms.target,targetX,targetY,-35);g.uniform2f(this.uniforms.angles,...angles);g.uniform2f(this.uniforms.halfSize,320,180);
  // A ROM-textured distant backdrop moves with the camera; depth does not affect physics.
  const bg=[];quad(bg,[[targetX-1600,targetY+1100,-1800],[targetX+1600,targetY+1100,-1800],[targetX+1600,targetY-1100,-1800],[targetX-1600,targetY-1100,-1800]],rectUV(targetX/2048,0,2,1));this.draw(this.backgroundBuffer,this.bgTexture,bg);
  this.draw(this.staticBuffer,this.terrainTexture);
  const out=[],sprite=(key,sx,sy,flip=false,flipY=false)=>{const s=this.atlas.get(key);if(!s)return;const [u,v,w,h]=s.uv;const left=sx-(flip?s.width-s.originX:s.originX),top=sy-(flipY?s.height-s.originY:s.originY);let uv=rectUV(u,v,w,h);if(flip)uv=uv.map(([a,b])=>[u+w-(a-u),b]);if(flipY)uv=uv.map(([a,b])=>[a,v+h-(b-v)]);quad(out,[[left,-top,3],[left+s.width,-top,3],[left+s.width,-top-s.height,3],[left,-top-s.height,3]],uv);};
  for(const r of this.play.session.rings)if(!r.collected||r.spark)sprite('ring'+(r.collected?4+Math.min(3,Math.floor((24-r.spark)/6)):Math.floor(p.ticks/8)%4),r.x,r.y);
  const o=this.play.objects;
  for(const b of o.bridges)for(let i=0;i<b.count;i++)sprite('bridge0',b.x-Math.floor(b.count/2)*16+i*16,b.logs[i]);
  for(const s of o.stumps)sprite('bridge1',s.x,s.y,s.flip);
  for(const e of o.enemies)if(!e.defeated&&['drive','wait'].includes(e.mode))sprite('moto'+(e.mode==='drive'?[0,1,0,2][Math.floor(e.ticks/8)%4]:2),e.x/256,e.y/256,e.direction>0);
  for(const r of o.lost)sprite('ring'+(r.collected?4+Math.min(3,Math.floor((24-r.spark)/6)):Math.floor(p.ticks/4)%4),r.x/256,r.y/256);
  for(const e of o.effects)sprite('explosion'+Math.min(4,Math.floor((24-e.life)/5)),e.x,e.y);
  for(const s of o.smoke)sprite('moto'+[3,6,3,6,4,6,4,6,4,6,5][Math.min(10,Math.floor((24-s.life)/2))],s.x,s.y,s.flip);
  if(!p.invulnerable||p.dead||Math.floor(p.ticks/4)%2===0)sprite('sonic'+(p.animation?.frame??1),x,y,p.animation?.flip??p.facing<0,p.animation?.flipY??false);
  this.draw(this.dynamicBuffer,this.spriteTexture,out);
 }
 destroy(){for(const [type,item]of this.resources)this.gl['delete'+type](item);this.resources=[];}
}
export class DioramaLab{
 constructor(bytes,audio,onStart){
  this.play=new PlayLab(bytes,null,audio,{prefix:'dio-',onStart,present:()=>this.renderer?.render()});
  this.canvas=document.createElement('canvas');this.canvas.width=960;this.canvas.height=540;this.canvas.className='diorama-gl';this.canvas.setAttribute('aria-hidden','true');
  this.status=document.getElementById('dio-renderStatus');this.camera=document.getElementById('dio-camera');
  this.change=()=>{if(this.renderer){this.renderer.camera=this.camera.value;this.renderer.render();}};
  this.lost=e=>{e.preventDefault();this.play.canvas.classList.remove('diorama-input');this.canvas.hidden=true;this.status.textContent='O contexto 3D foi perdido. Teste em 2D disponível; recarregue para tentar o 3D novamente.';this.renderer?.destroy();this.renderer=null;};
  try{this.renderer=new DioramaRenderer(this.play,this.canvas);this.play.canvas.parentElement.append(this.canvas);this.play.canvas.classList.add('diorama-input');this.status.textContent='WebGL ativo · terreno com 112 px de profundidade · sprites da ROM · câmeras comparáveis';this.change();}
  catch(error){this.renderer?.destroy();this.renderer=null;this.status.textContent='3D indisponível neste navegador. O trecho continua disponível em 2D.';console.warn('Diorama:',error);}
  this.camera.addEventListener('change',this.change);this.canvas.addEventListener('webglcontextlost',this.lost);
 }
 update(t){this.play.update(t);}
 destroy(){this.camera.removeEventListener('change',this.change);this.canvas.removeEventListener('webglcontextlost',this.lost);this.renderer?.destroy();this.canvas.remove();this.play.canvas.classList.remove('diorama-input');this.play.destroy();this.status.textContent='Carregue sua ROM para montar o cenário.';}
}
