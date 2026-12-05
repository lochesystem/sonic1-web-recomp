"""Tick-level opening movement reference, original REV00 modes in Unicorn."""
import sys,json,subprocess,base64,hashlib
from pathlib import Path
from unicorn import *
from unicorn.m68k_const import *
root=Path(__file__).resolve().parents[1];rom=Path(sys.argv[1]).resolve().read_bytes()
assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
cases=[];names=[]
for kind,jumpAt,hold in [('walk',-1,0),('brake',-1,0),('coast',-1,0)]+[('jump',at,hold)for at in (25,50,75,100,125,150,175)for hold in (1,24)]:
 inputs=[];names.append(f'{kind}-{jumpAt}-{hold}')
 for t in range(220):
  inputs.append(dict(left=kind=='brake' and 130<=t<170,right=t>=10 and not(kind in ('brake','coast') and t>=130),jump=jumpAt<=t<jumpAt+hold and jumpAt>=0))
 cases.append(inputs)
result=json.loads(subprocess.run(['node',str(root/'tools/movement-cases.mjs'),str(Path(sys.argv[1]).resolve())],input=json.dumps(cases),capture_output=True,text=True,check=True).stdout)
alltraces=[];diffs=[]
for ci,inputs in enumerate(cases):
 u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
 for a,n in [(0,0x80000),(0xffff0000,65536),(0x200000,65536)]:u.mem_map(a,n)
 u.mem_write(0,rom);u.mem_write(0x139c,b'\x4e\x75') # sound only
 u.mem_write(0xffff0000,base64.b64decode(result['chunks']))
 for row in range(5):u.mem_write(0xffffa400+row*128,rom[0x68c80+row*48:0x68c80+(row+1)*48])
 def w(a,n,size=2):u.mem_write(a,(n&((1<<(size*8))-1)).to_bytes(size,'big'))
 w(0xfffff796,0x64a00,4);w(0xfffff760,1536);w(0xfffff762,12);w(0xfffff764,128);w(0xfffff72a,0x2800);w(0xfffff72e,0x400);w(0xfffff73e,96)
 obj=0xffffd000;w(obj+8,80<<16,4);w(obj+12,944<<16,4);w(obj+0x16,19,1);w(obj+0x17,9,1);w(obj+0x19,24,1)
 def read(off,size=2,signed=False):return int.from_bytes(u.mem_read(obj+off,size),'big',signed=signed)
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
Path('/tmp/sonic-reference-traces.json').write_text(json.dumps(alltraces))
print(json.dumps(dict(scenarios=names,cases=len(cases),ticks=sum(map(len,cases)),firstDifferences=diffs,reference='Original Sonic_MdNormal@0x12e18 and Sonic_MdJump@0x12e3c in Unicorn M68000. Original terrain and movement code, QueueSound2 only stubbed to RTS.',fields=['x8.8','y8.8','vx','vy','inertia','angle','grounded'],scope='17 deterministic 220-tick opening replays: walk, reverse/brake, coast and seven jump timings with tap/hold. Excludes camera, animation, rings, objects, boundary clamp, loops, left bound and general full-game equivalence.'),indent=2))
if diffs:sys.exit(1)
