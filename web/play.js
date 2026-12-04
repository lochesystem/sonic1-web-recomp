// Straight-floor study. Full GHZ terrain, slopes and collision sensors are not implemented.
export function groundSpeed(speed,direction){
  if(direction<0)return speed>0?(speed-128<0?-128:speed-128):Math.max(-1536,speed-12);
  if(direction>0)return speed<0?(speed+128>=0?128:speed+128):Math.min(1536,speed+12);
  return speed>0?Math.max(0,speed-12):Math.min(0,speed+12);
}
export function stepPlayer(p,input){
  if(p.grounded){
    if(input.left)p.vx=groundSpeed(p.vx,-1);if(input.right)p.vx=groundSpeed(p.vx,1);if(!input.left&&!input.right)p.vx=groundSpeed(p.vx,0);
    if(input.left||input.right){if(input.left&&p.vx<=0)p.facing=-1;if(input.right&&p.vx>=0)p.facing=1;}
    if(input.jump&&!p.wasJump){p.grounded=false;p.vy=-1664;p.y+=5*256;}
  }else{
    if(!input.jump&&p.vy<-1024)p.vy=-1024;
    if(input.left){p.vx=Math.max(-1536,p.vx-24);p.facing=-1;}
    if(input.right){p.vx=Math.min(1536,p.vx+24);p.facing=1;}
    if(p.vy>=-1024&&p.vy<0)p.vx-=p.vx>>5;
  }
  p.x+=p.vx;p.y+=p.vy;
  if(!p.grounded){p.vy+=56;if(p.y>=164*256&&p.vy>=0){p.y=164*256;p.vy=0;p.grounded=true;}}
  if(p.x<20*256){p.x=20*256;p.vx=0;}if(p.x>300*256){p.x=300*256;p.vx=0;}
  p.wasJump=input.jump;p.ticks++;
}
export class PlayLab {
  constructor(bytes,title){
    this.bytes=bytes;this.title=title;this.view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    this.canvas=document.getElementById('play');this.ctx=this.canvas.getContext('2d');this.input={left:false,right:false,jump:false};this.active=false;this.last=0;this.accumulator=0;
    this.reset();this.cache=new Map();this.removers=[];
    const on=(el,event,fn,options)=>{el.addEventListener(event,fn,options);this.removers.push(()=>el.removeEventListener(event,fn,options));};
    on(document.getElementById('resetPlay'),'click',()=>this.start());
    for(const [id,key]of [['playLeft','left'],['playRight','right'],['playJump','jump']]){
      const el=document.getElementById(id);on(el,'pointerdown',e=>{e.preventDefault();if(!this.active)this.start();this.input[key]=true;el.setPointerCapture(e.pointerId);});
      for(const event of ['pointerup','pointercancel','lostpointercapture'])on(el,event,()=>{this.input[key]=false;});
    }
    const keys={ArrowLeft:'left',ArrowRight:'right',Space:'jump',KeyZ:'jump'};
    on(window,'keydown',e=>{if(!this.active||!keys[e.code]||e.target.tagName==='INPUT')return;e.preventDefault();this.input[keys[e.code]]=true;});
    on(window,'keyup',e=>{if(keys[e.code])this.input[keys[e.code]]=false;});
    on(window,'blur',()=>this.clear());on(document,'visibilitychange',()=>{this.clear();this.last=0;});
    for(const id of ['resetPlay','playLeft','playRight','playJump'])document.getElementById(id).disabled=false;
    this.draw();
  }
  reset(){this.player={x:80*256,y:164*256,vx:0,vy:0,grounded:true,facing:1,wasJump:false,ticks:0};this.clear();this.last=0;this.accumulator=0;}
  clear(){for(const key of Object.keys(this.input))this.input[key]=false;}
  start(){this.reset();this.active=true;document.getElementById('playStatus').textContent='Teste de movimento ativo · ← → para andar · Espaço/Z para pular · segure para pular mais alto.';this.canvas.focus();this.draw();}
  destroy(){this.active=false;for(const remove of this.removers)remove();this.clear();this.ctx.clearRect(0,0,320,224);for(const id of ['resetPlay','playLeft','playRight','playJump'])document.getElementById(id).disabled=true;}
  update(time){if(!this.active)return;if(this.last)this.accumulator+=Math.min(100,time-this.last);this.last=time;let changed=false;while(this.accumulator>=1000/60){stepPlayer(this.player,this.input);this.accumulator-=1000/60;changed=true;}if(changed)this.draw();}
  sprite(frame){
    if(this.cache.has(frame))return this.cache.get(frame);
    const b=this.bytes,v=this.view,plc=0x217fe+v.getUint16(0x217fe+frame*2,false),tiles=[];
    for(let i=0;i<b[plc];i++){const code=v.getUint16(plc+1+i*2,false),at=0x21afe+(code&4095)*32,count=((code>>12)+1)*32;tiles.push(...b.slice(at,at+count));}
    const mapping=0x211e2+v.getUint16(0x211e2+frame*2,false),pieces=[];
    for(let i=0;i<b[mapping];i++){const at=mapping+1+i*5,size=b[at+1];pieces.push({x:v.getInt8(at+4),y:v.getInt8(at),w:((size>>2)&3)+1,h:(size&3)+1,tile:v.getUint16(at+2,false)});}
    const data={tiles,pieces};this.cache.set(frame,data);return data;
  }
  draw(){
    const p=this.player,ctx=this.ctx;
    ctx.putImageData(new ImageData(this.title.background(p.ticks),320,224),0,0);
    // Deliberately synthetic, flat test platform; never presented as the GHZ terrain.
    ctx.fillStyle='#57ba2c';ctx.fillRect(0,184,320,5);ctx.fillStyle='#82431d';ctx.fillRect(0,189,320,35);
    for(let y=189;y<224;y+=8)for(let x=0;x<320;x+=8){ctx.fillStyle=((x+y)&8)?'#ac632a':'#673216';ctx.fillRect(x,y,8,8);}
    const speed=Math.abs(p.vx);let frame=1;
    if(!p.grounded)frame=46+Math.floor(p.ticks/4)%5;
    else if(speed>0)frame=(speed>=0x600?30:6)+Math.floor(p.ticks/Math.max(2,8-(speed>>8)))%(speed>=0x600?4:6);
    const {tiles,pieces}=this.sprite(frame),image=ctx.getImageData(0,0,320,224),colors=Array.from({length:16},(_,i)=>{const w=this.view.getUint16(0x2388+i*2,false);return [1,5,9].map(shift=>Math.round(((w>>shift)&7)*255/7));});
    const cx=Math.floor(p.x/256),cy=Math.floor(p.y/256);
    for(const piece of pieces)for(let x=0;x<piece.w*8;x++)for(let y=0;y<piece.h*8;y++){
      const lx=piece.x+x,px=cx+(p.facing<0?-lx-1:lx),py=cy+piece.y+y;if(px<0||px>=320||py<0||py>=224)continue;
      const tile=(piece.tile&2047)+(x>>3)*piece.h+(y>>3),packed=tiles[tile*32+(y&7)*4+((x&7)>>1)],pixel=x&1?packed&15:packed>>4;
      if(pixel)image.data.set([...colors[pixel],255],(py*320+px)*4);
    }
    ctx.putImageData(image,0,0);document.getElementById('playSpeed').textContent=(p.vx/256).toFixed(2)+' px/quadro';
  }
}
