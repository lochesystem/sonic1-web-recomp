// Test-only controller: ordinary inputs, no state injection or gameplay assist.
export function act3Pilot(g,tick){const p=g.player,x=p.x/256,y=p.y/256,b=g.boss;if(!b)return{right:true,jump:tick%45<24};
 if(b.hits<=0)return{right:x<11100,left:x>11108,jump:tick%50<25};
 const on=p.standingOn===g.objects.platforms.find(o=>o.originX===10880).id,target=(y<820&&!p.grounded)||on?b.drawX:10880;
 return{right:x<target-6,left:x>target+6,jump:on?!p.wasJump:tick%75<49};
}
