// Integration pilot: emits only ordinary directional/jump inputs. It never
// changes player positions, velocities, powers, object states or life counters.
export function createAct2Pilot(waitX=2200){let hold=0,gapTicks=0;return(g,tick)=>{
 const p=g.player,x=p.x/256,y=p.y/256,swing=g.objects.platforms.find(o=>o.kind==='swing'&&o.originX===2280);
 let input={right:true,jump:tick%70<24&&!(x>3150&&x<3700)};
 if(x>1900&&x<2510){
  if(p.standingOn===swing.id){input={};if(swing.x>2360){input={right:true,jump:true};hold=40;}}
  else if(hold>0){hold--;input={left:x>swing.x+10,right:x<swing.x-10,jump:true};if(p.grounded)hold=0;}
  else{input={left:x>waitX+5,right:x<waitX-5};if(p.grounded&&Math.abs(swing.x-x)<70&&swing.y<y+10&&swing.y>y-100){input.jump=true;hold=40;}}
  if(x>2400&&y<550)input={right:true,jump:tick%70<24};
 }
 if(x>4050&&x<5250){
  if(p.grounded)gapTicks=0;else gapTicks++;
  const gap=g.world.probe(Math.floor(x+24),Math.floor(y+p.radius)).distance>10;
  const rock=g.objects.items.some(o=>o.kind==='rock'&&o.x>x&&o.x<x+60&&Math.abs(o.y-y)<50);
  input={right:true,jump:p.grounded?!p.wasJump&&(gap||rock):gapTicks<(x<4350?6:x<4700?0:x<4900?18:35)};
 }
 return input;
};}
