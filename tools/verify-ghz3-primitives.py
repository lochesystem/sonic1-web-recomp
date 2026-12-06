"""Independent REV00/M68000 GBall_Move state and chain-position replay."""
from pathlib import Path
import sys,json,hashlib,subprocess
from unicorn import Uc,UC_ARCH_M68K,UC_MODE_BIG_ENDIAN
from unicorn.m68k_const import *
p=Path(sys.argv[1]).resolve();data=p.read_bytes();assert hashlib.sha256(data).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
root=Path(__file__).resolve().parents[1];cases=json.loads(subprocess.run(['node',str(root/'tools/ghz3-cases.mjs'),str(p)],capture_output=True,text=True,check=True).stdout)
u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
for at,n in [(0,0x80000),(0xff0000,65536),(0xffff0000,65536),(0x200000,65536)]:u.mem_map(at,n)
u.mem_write(0,data);obj=0xffffd800

def write(at,n,size=2):
 b=(n&((1<<(size*8))-1)).to_bytes(size,'big');u.mem_write(at,b)
 if at>=0xffff0000:u.mem_write(at-0xff000000,b)
def read(at,size=2,signed=False):return int.from_bytes(u.mem_read(at,size),'big',signed=signed)
write(obj+0x26,0x4080);write(obj+0x3e,-512);write(obj+0x3d,0,1);write(obj+0x38,832);write(obj+0x3a,10752);write(obj+0x28,5,1)
for i,r in enumerate([0,16,32,48,64,96]):write(obj+0x29+i,32+i,1);write(obj+i*64+0x3c,r,1)
for c in cases:
 u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_D0,0);u.reg_write(UC_M68K_REG_A0,obj);u.reg_write(UC_M68K_REG_A7,0x20fff0);write(0x20fff0,0x7f000,4);u.emu_start(0x7b7a,0x7f000,count=5000);assert u.reg_read(UC_M68K_REG_PC)==0x7f000
 assert read(obj+0x26)==c['angle'] and read(obj+0x3e,signed=True)==c['speed'] and bool(read(obj+0x3d,1))==c['reverse'],c
 for i,q in enumerate(c['chain']):assert (read(0xffd808+i*64),read(0xffd80c+i*64))==(q['x'],q['y']),c
print(json.dumps(dict(ticks=len(cases),chainPositions=len(cases)*6,mismatches=0,reference='Qualified REV00 GBall_Move@0x7b7a in Unicorn/M68000, including CalcSine and Swing_UpdateSwingPosition.',scope='Angle, speed, direction and six chain coordinates of the fully extended ball. Does not compare ship states, extension, damage, scheduler, rendering, capsule, RNG or full gameplay.'),indent=2))
