"""Tick-level first-curve replays against original REV00 modes in Unicorn."""
import sys,json,subprocess,base64,hashlib,random
from pathlib import Path
from unicorn import *
from unicorn.m68k_const import *
root=Path(__file__).resolve().parents[1];rom=Path(sys.argv[1]).resolve().read_bytes()
assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
cases=[];initials=[];names=[]
def add(name,initial,inputs):
 names.append(name);initials.append(initial);cases.append(inputs)
for speed in (384,640,1024,1536,2048,3072):
 for reverse in (False,True):
  x=5660 if reverse else 5390
  # Flat lower track at both entrances to the loop.
  initial=dict(x=x*256,y=684*256,angle=0,inertia=-speed if reverse else speed,vx=-speed if reverse else speed,vy=0,facing=-1 if reverse else 1)
  for mode in ('hold','coast','roll','jump'):
   inputs=[dict(left=reverse and mode=='hold',right=not reverse and mode=='hold',down=mode=='roll',jump=mode=='jump' and 12<=t<30)for t in range(160)]
   add(f'loop-{speed}-{reverse}-{mode}',initial,inputs)
for angle,x,y in [(0,80,944),(192,5580,620),(128,5510,552),(64,5430,620)]:
 for rolling in (False,True):
  for hold in (1,24):
   initial=dict(x=x*256,y=y*256,angle=angle,inertia=1536,vx=0,vy=0,rolling=rolling,radius=14 if rolling else 19,widthRadius=7 if rolling else 9)
   add(f'jump-{angle}-{rolling}-{hold}',initial,[dict(jump=t<hold,left=False,right=False)for t in range(100)])
for pose in ('up','down','roll-brake'):
 initial=dict(x=80*256,y=944*256,angle=0,inertia=512 if pose=='roll-brake' else 0,vx=512 if pose=='roll-brake' else 0,vy=0)
 add(pose,initial,[dict(up=pose=='up' and t<100,down=pose!='up',left=pose=='roll-brake' and t>=15,right=False,jump=False)for t in range(150)])
for x,y in [(535,844),(1055,892),(1893,876),(1878,908)]:
 for kind in ('idle','right','left','up','down'):
  add(f'posture-{x}-{kind}',dict(x=x*256,y=y*256,angle=0,inertia=0,vx=0,vy=0),[dict(left=kind=='left',right=kind=='right',up=kind=='up',down=kind=='down',jump=False)for t in range(80)])
add('idle-script-loop',dict(x=80*256,y=944*256,angle=0,inertia=0,vx=0,vy=0),[dict(left=False,right=False,jump=False)for t in range(800)])
# Contact states sampled from the natural rightward loop replay; no teleport
# into a hypothetical wall. Restart animation equally on both implementations.
for x,y,vx,vy,inertia,angle,behind in [(1423881,156250,402,-1328,1393,196,False),(1409682,140591,-1250,-379,1311,132,False),(1393967,154028,-444,1464,1536,68,True)]:
 for hold in (1,24):
  for direction in ('left','right'):
   add(f'contact-jump-{angle}-{hold}-{direction}',dict(x=x,y=y,vx=vx,vy=vy,inertia=inertia,angle=angle,behind=behind,pose='walk',animId=0),[dict(jump=t<hold,left=direction=='left',right=direction=='right')for t in range(120)])
rng=random.Random(20261205)
for i in range(1024):
 initial=dict(x=rng.randrange(100*256,10000*256),y=rng.randrange(200*256,1000*256),angle=rng.randrange(256),inertia=rng.randrange(-3072,3073),vx=rng.randrange(-4000,4001),vy=rng.randrange(-4000,4001),grounded=False)
 add(f'air-partition-{i}',initial,[dict(left=False,right=False,jump=False)])
for angle in range(256):
 for rolling in (False,True):
  initial=dict(x=5500*256+91,y=600*256+37,angle=angle,inertia=1536,vx=512,vy=-256,rolling=rolling,radius=14 if rolling else 19,widthRadius=7 if rolling else 9)
  add(f'headroom-launch-{angle}-{rolling}',initial,[dict(left=False,right=False,jump=True)])
result=json.loads(subprocess.run(['node',str(root/'tools/p1-cases.mjs'),str(Path(sys.argv[1]).resolve())],input=json.dumps([dict(initial=initial,inputs=c)for initial,c in zip(initials,cases)]),capture_output=True,text=True,check=True).stdout)
alltraces=[];diffs=[]
for ci,inputs in enumerate(cases):
 initial=initials[ci]
 u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
 for a,n in [(0,0x80000),(0xffff0000,65536),(0x200000,65536)]:u.mem_map(a,n)
 u.mem_write(0,rom);u.mem_write(0x139c,b'\x4e\x75') # sound only
 u.mem_write(0xffff0000,base64.b64decode(result['chunks']))
 for row in range(5):u.mem_write(0xffffa400+row*128,rom[0x68c80+row*48:0x68c80+(row+1)*48])
 def w(a,n,size=2):u.mem_write(a,(n&((1<<(size*8))-1)).to_bytes(size,'big'))
 w(0xfffff7ac,0xb57f1f20,4);w(0xfffff796,0x64a00,4);w(0xfffff760,1536);w(0xfffff762,12);w(0xfffff764,128);w(0xfffff72a,0x2800);w(0xfffff72e,0x400);w(0xfffff73e,96)
 obj=0xffffd000;w(obj+8,initial['x']<<8,4);w(obj+12,initial['y']<<8,4);w(obj+0x16,19,1);w(obj+0x17,9,1);w(obj+0x19,24,1);w(obj+0x1c,initial.get('animId',2 if initial.get('rolling') else 5),1);w(obj+0x1d,255,1)
 def read(off,size=2,signed=False):return int.from_bytes(u.mem_read(obj+off,size),'big',signed=signed)
 w(obj+1,64 if initial.get('behind') else 0,1);w(obj+0x22,(4 if initial.get('rolling') else 0)|(2 if initial.get('grounded') is False else 0)|(1 if initial.get('facing',1)<0 else 0),1);w(obj+0x16,initial.get('radius',19),1);w(obj+0x17,initial.get('widthRadius',9),1);w(obj+0x26,initial['angle'],1);w(obj+0x14,initial['inertia']);w(obj+0x10,initial['vx']);w(obj+0x12,initial['vy'])
 trace=[];prev=0
 for tick,inp in enumerate(inputs):
  held=(4 if inp.get('left') else 0)|(8 if inp.get('right') else 0)|(16 if inp.get('jump') else 0)|(1 if inp.get('up') else 0)|(2 if inp.get('down') else 0);w(0xfffff602,held,1);w(0xfffff603,held&~prev,1);prev=held
  u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A0,obj);u.reg_write(UC_M68K_REG_A7,0x20fff0);w(0x20fff0,0x7f000,4)
  entry=[0x12e18,0x12e3c,0x12e66,0x12e86][(read(0x22,1)&6)>>1]
  u.emu_start(entry,0x7f000,count=20000)
  assert u.reg_read(UC_M68K_REG_PC)==0x7f000,hex(u.reg_read(UC_M68K_REG_PC))
  u.reg_write(UC_M68K_REG_A7,0x20fff0);w(0x20fff0,0x7f000,4);w(obj+0x36,int.from_bytes(u.mem_read(0xfffff768,1),'big'),1);w(obj+0x37,int.from_bytes(u.mem_read(0xfffff76a,1),'big'),1);u.emu_start(0x139c4,0x7f000,count=5000)
  u.reg_write(UC_M68K_REG_A7,0x20fff0);w(0x20fff0,0x7f000,4);u.emu_start(0x13916,0x7f000,count=5000)
  state=dict(x=read(8,4)>>8,y=read(12,4)>>8,vx=read(0x10,signed=True),vy=read(0x12,signed=True),inertia=read(0x14,signed=True),angle=read(0x26,1),grounded=not bool(read(0x22,1)&2),rolling=bool(read(0x22,1)&4),rollJump=bool(read(0x22,1)&16),jumping=bool(read(0x3c,1)),behind=bool(read(1,1)&64),height=read(0x16,1),width=read(0x17,1),facing=-1 if read(0x22,1)&1 else 1,lookShift=int.from_bytes(u.mem_read(0xfffff73e,2),'big'),pushing=bool(read(0x22,1)&32),animation=dict(id=read(0x1c,1),previous=read(0x1d,1),index=read(0x1b,1),timer=read(0x1e,1),frame=read(0x1a,1),flip=bool(read(1,1)&1),flipY=bool(read(1,1)&2)));trace.append(state)
  candidate=result['traces'][ci][tick]
  if state!=candidate and len(diffs)<20:diffs.append(dict(case=ci,tick=tick,original=state,candidate=candidate))
 alltraces.append(trace)
coverage={}
for name,index,exit_x,direction in [('right',24,5632,1),('left',28,5376,-1)]:
 trace=alltraces[index]
 quadrants=sorted({(p['angle']+32)&192 for p in trace if p['grounded']})
 exited=any(p['grounded'] and ((p['x']/256>exit_x) if direction>0 else (p['x']/256<exit_x))for p in trace)
 assert quadrants==[0,64,128,192] and exited
 assert any(p['behind'] for p in trace)
 coverage[name]=dict(quadrants=quadrants,exited=exited,pathSwitch=True)
for index in (25,29):
 trace=alltraces[index]
 assert any(p['grounded'] and ((p['angle']+32)&192)!=0 for p in trace)
 assert any(not p['grounded'] for p in trace)
coverage['slowDetachBothWays']=True
Path('/tmp/sonic-p1-reference.json').write_text(json.dumps(alltraces))
print(json.dumps(dict(coverage=coverage,scenarios=names[:100],seededAirCases=1024,allAngleLaunchCases=512,cases=len(cases),ticks=sum(map(len,cases)),firstDifferences=diffs,reference='REV00 four movement modes, Sonic_Animate and Sonic_Loops, sound stub only; original collision, CalcAngle, terrain and loop paths.',scope='100 multi-frame replays plus 1024 seeded air collisions and 512 all-angle headroom/launch cases on ROM terrain. Artificial initial states. Compares x/y8.8, velocities, inertia, angle, grounding, ball/roll-jump/jump/path flags, radii, facing, push, look shift and seven animation fields. Original previous-angle hotspot transfer before animation included. No objects or camera comparison in this suite.'),indent=2))
if diffs:sys.exit(1)
