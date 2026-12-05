"""Original bridge bend and Motobug motion routines; independent from integration."""
import json,sys,subprocess,base64,hashlib
from pathlib import Path
from unicorn import *
from unicorn.m68k_const import *
rom=Path(sys.argv[1]).resolve().read_bytes();assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
root=Path(__file__).resolve().parents[1];candidate=json.loads(subprocess.run(['node',str(root/'tools/object-cases.mjs'),str(Path(sys.argv[1]).resolve())],capture_output=True,text=True,check=True).stdout)
def make():
 u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
 for a,n in [(0,0x80000),(0xffff0000,65536),(0xff0000,65536),(0x200000,65536)]:u.mem_map(a,n)
 u.mem_write(0,rom)
 return u
def write(u,a,n,size=2):u.mem_write(a,(n&((1<<(size*8))-1)).to_bytes(size,'big'))
def run(u,entry,obj):
 u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A0,obj);u.reg_write(UC_M68K_REG_A7,0x20fff0);write(u,0x20fff0,0x7f000,4);u.emu_start(entry,0x7f000,count=100000);assert u.reg_read(UC_M68K_REG_PC)==0x7f000
u=make();obj=0xffffd040
for case in candidate['bends']:
 u.mem_write(obj,bytes(64));write(u,obj+0x28,12,1);write(u,obj+0x3e,case['nudge'],1);write(u,obj+0x3f,case['index'],1)
 for i in range(12):write(u,obj+0x29+i,i+2,1);write(u,0xffd000+(i+2)*64+0x3c,904)
 run(u,0x7620,obj);logs=[int.from_bytes(u.mem_read(0xffd000+(i+2)*64+12,2),'big')for i in range(12)]
 assert logs==case['logs'],(case,logs)
u=make()
for base in (0xffff0000,0xff0000):
 u.mem_write(base,base64.b64decode(candidate['chunks']))
 for row in range(5):u.mem_write(base+0xa400+row*128,rom[0x68c80+row*48:0x68c80+(row+1)*48])
 write(u,base+0xf796,0x64a00,4);write(u,base+0xf700,768)
write(u,obj,0x40,1);write(u,obj+8,832<<16,4);write(u,obj+12,940<<16,4)
def read(off,size=2,signed=False):return int.from_bytes(u.mem_read(obj+off,size),'big',signed=signed)
for tick,expected in enumerate(candidate['moto']):
 write(u,0xfffff700,max(0,(read(8,4)>>16)-128));write(u,0xfff700,max(0,(read(8,4)>>16)-128))
 run(u,0xf61a,obj);routine=read(0x24,1);secondary=read(0x25,1)
 result=dict(x=read(8,4)>>8,y=read(12,4)>>8,vx=read(0x10,signed=True),vy=read(0x12,signed=True),mode='fall'if routine==0 else 'drive'if secondary==2 else 'wait',wait=read(0x30,signed=True),direction=1 if read(0x22,1)&1 else -1)
 # The wait word remains -1 during driving in the original. It is only semantically live while waiting.
 for key in ('x','y','vx','vy','mode','direction'):
  if expected[key]!=result[key]:raise SystemExit(f'Motobug tick {tick}, {key}: candidate={expected}, original={result}')
 if result['mode']=='wait':assert expected['wait']==result['wait'],(tick,expected,result)
print(json.dumps(dict(bridge_cases=len(candidate['bends']),bridge_log_positions=len(candidate['bends'])*12,motobug_ticks=len(candidate['moto']),mismatches=0,reference='Unicorn M68000 running original Bri_Bend@0x7620 and MotoBug@0xf61a. Original map, floor and animation routines; no patched motion procedures.',scope='12-log bend at every standing index, nudge 0..64 step4; isolated 550-tick Motobug spawn/motion replay with camera following the enemy to keep it loaded. Excludes complete object scheduler, bridge-player integration and combat equivalence.'),indent=2))
