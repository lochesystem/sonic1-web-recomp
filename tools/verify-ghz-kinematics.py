"""Independent REV00 routines for newly integrated GHZ1 motion/bonus primitives."""
import json,sys,subprocess,hashlib
from pathlib import Path
from unicorn import *
from unicorn.m68k_const import *
root=Path(__file__).resolve().parents[1];path=Path(sys.argv[1]).resolve();rom=path.read_bytes()
assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
c=json.loads(subprocess.run(['node',str(root/'tools/ghz-kinematics.mjs')],capture_output=True,text=True,check=True).stdout)
def make():
 u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
 for a,n in [(0,0x80000),(0xff0000,65536),(0xffff0000,65536),(0x200000,65536)]:u.mem_map(a,n)
 u.mem_write(0,rom);return u
obj=0xffffd800
def w(u,a,n,size=2):
 data=(n&((1<<(size*8))-1)).to_bytes(size,'big');u.mem_write(a,data)
 if a>=0xffff0000:u.mem_write(a-0xff000000,data)
def r(u,a,size=2,signed=False):return int.from_bytes(u.mem_read(a,size),'big',signed=signed)
def run(u,entry):
 u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A0,obj);u.reg_write(UC_M68K_REG_A7,0x20fff0);w(u,0x20fff0,0x7f000,4);u.emu_start(entry,0x7f000,count=20000);assert u.reg_read(UC_M68K_REG_PC)==0x7f000
u=make();w(u,obj,0x2b,1);w(u,obj+8,1184<<16,4);w(u,obj+12,1120<<16,4)
for i,expected in enumerate(c['chopper']):
 w(u,0xfffff700,1024);run(u,0xab20);actual=dict(y=r(u,obj+12,4)>>8,vy=r(u,obj+0x12,signed=True));assert actual==expected,('chopper',i,actual,expected)
u=make();w(u,obj,0x22,1);w(u,obj+8,1056<<16,4);w(u,obj+12,816<<16,4);w(u,0xffffd008,20000)
for i,expected in enumerate(c['buzz']):
 w(u,0xfffff700,max(0,(r(u,obj+8,4)>>16)-160));run(u,0x97de)
 actual=dict(x=r(u,obj+8,4)>>8,vx=r(u,obj+0x10,signed=True),wait=r(u,obj+0x32,signed=True),direction=1 if r(u,obj+0x22,1)&1 else -1,mode='fly'if r(u,obj+0x25,1)==2 else 'wait')
 assert actual==expected,('buzz',i,actual,expected)
u=make();run(u,0x4118)
for i,expected in enumerate(c['oscillator']):
 run(u,0x416e);actual=dict(value=r(u,0xfffffe5e+0x1a),rate=r(u,0xfffffe5e+0x1c,signed=True),down=bool(r(u,0xfffffe5e)&(1<<9)));assert actual==expected,('oscillator',i,actual,expected)
for i,actual in enumerate(c['timeBonuses']):
 band=min(20,(i*15)//900);expected=int.from_bytes(rom[0xecf0+band*2:0xecf2+band*2],'big')*10;assert actual==expected
print(json.dumps(dict(chopperTicks=len(c['chopper']),buzzFlightTicks=len(c['buzz']),oscillatorTicks=len(c['oscillator']),timeBonusCases=len(c['timeBonuses']),mismatches=0,reference='REV00 Chopper@0xab20, BuzzBomber@0x97de, OscillateNumDo@0x416e in Unicorn/M68000 and time bonus ROM table@0xecf0.',scope='Chopper position/vertical velocity; Buzz position/speed/wait/direction without nearby-player firing; platform frequency-8 global oscillator; full time range bonus lookup. Excludes integrated collision, other enemies, platform transport, projectiles, graphics and whole-game equivalence.'),indent=2))
