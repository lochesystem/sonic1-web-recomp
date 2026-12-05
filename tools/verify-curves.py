"""Tick-level first-curve replays against original REV00 modes in Unicorn."""
import sys,json,subprocess,base64,hashlib
from pathlib import Path
from unicorn import *
from unicorn.m68k_const import *
root=Path(__file__).resolve().parents[1];rom=Path(sys.argv[1]).resolve().read_bytes()
assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
initial=dict(x=1728*256,y=926*256,angle=16,inertia=1536,vx=1416,vy=588)
names=['curve-fast-right','curve-slow-right','curve-coast','curve-reverse'];cases=[[dict(left=kind=='reverse' and t>=25,right=kind in ('fast','slow') or kind=='reverse' and t<25,jump=False)for t in range(90)]for kind in ('fast','slow','coast','reverse')]
initials=[{**initial,'inertia':384,'vx':354,'vy':145} if i==1 else initial for i in range(4)]
result=json.loads(subprocess.run(['node',str(root/'tools/curve-cases.mjs'),str(Path(sys.argv[1]).resolve())],input=json.dumps([dict(initial=initial,inputs=c)for initial,c in zip(initials,cases)]),capture_output=True,text=True,check=True).stdout)
alltraces=[];diffs=[]
for ci,inputs in enumerate(cases):
 initial=initials[ci]
 u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
 for a,n in [(0,0x80000),(0xffff0000,65536),(0x200000,65536)]:u.mem_map(a,n)
 u.mem_write(0,rom);u.mem_write(0x139c,b'\x4e\x75') # sound only
 u.mem_write(0xffff0000,base64.b64decode(result['chunks']))
 for row in range(5):u.mem_write(0xffffa400+row*128,rom[0x68c80+row*48:0x68c80+(row+1)*48])
 def w(a,n,size=2):u.mem_write(a,(n&((1<<(size*8))-1)).to_bytes(size,'big'))
 w(0xfffff796,0x64a00,4);w(0xfffff760,1536);w(0xfffff762,12);w(0xfffff764,128);w(0xfffff72a,0x2800);w(0xfffff72e,0x400);w(0xfffff73e,96)
 obj=0xffffd000;w(obj+8,initial['x']<<8,4);w(obj+12,initial['y']<<8,4);w(obj+0x16,19,1);w(obj+0x17,9,1);w(obj+0x19,24,1)
 def read(off,size=2,signed=False):return int.from_bytes(u.mem_read(obj+off,size),'big',signed=signed)
 w(obj+0x26,initial['angle'],1);w(obj+0x14,initial['inertia']);w(obj+0x10,initial['vx']);w(obj+0x12,initial['vy'])
 trace=[];prev=0
 for tick,inp in enumerate(inputs):
  held=(4 if inp['left'] else 0)|(8 if inp['right'] else 0)|(16 if inp['jump'] else 0);w(0xfffff602,held,1);w(0xfffff603,held&~prev,1);prev=held
  u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A0,obj);u.reg_write(UC_M68K_REG_A7,0x20fff0);w(0x20fff0,0x7f000,4)
  entry=0x12e3c if read(0x22,1)&2 else 0x12e18
  u.emu_start(entry,0x7f000,count=20000)
  assert u.reg_read(UC_M68K_REG_PC)==0x7f000,hex(u.reg_read(UC_M68K_REG_PC))
  state=dict(x=read(8,4)>>8,y=read(12,4)>>8,vx=read(0x10,signed=True),vy=read(0x12,signed=True),inertia=read(0x14,signed=True),angle=read(0x26,1),grounded=not bool(read(0x22,1)&2));trace.append(state)
  candidate=result['traces'][ci][tick]
  if state!=candidate and len(diffs)<20:diffs.append(dict(case=ci,tick=tick,original=state,candidate=candidate))
 alltraces.append(trace)
Path('/tmp/sonic-curve-reference.json').write_text(json.dumps(alltraces))
print(json.dumps(dict(scenarios=names,cases=len(cases),ticks=sum(map(len,cases)),firstDifferences=diffs,reference='Original Sonic_MdNormal@0x12e18 and Sonic_MdJump@0x12e3c in Unicorn M68000. Original terrain and movement code, QueueSound2 only stubbed to RTS.',fields=['x8.8','y8.8','vx','vy','inertia','angle','grounded'],scope='Four 90-tick first-curve replays from x1728: fast right, slower approach, coast, and brake/reverse. Artificial initial states. Excludes camera, animation, objects, rolling, jump from wall, full loops and general full-game equivalence.'),indent=2))
if diffs:sys.exit(1)
