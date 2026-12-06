"""Execute isolated REV00 swing and GHZ2 large-platform routines in M68000."""
from pathlib import Path
import sys,json,hashlib,subprocess
from unicorn import Uc,UC_ARCH_M68K,UC_MODE_BIG_ENDIAN
from unicorn.m68k_const import *
rom_path=Path(sys.argv[1]).resolve();data=rom_path.read_bytes();assert hashlib.sha256(data).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
root=Path(__file__).resolve().parents[1];cases=json.loads(subprocess.run(['node',str(root/'tools/ghz2-cases.mjs'),str(rom_path)],capture_output=True,text=True,check=True).stdout)
u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
for at,n in [(0,0x80000),(0xff0000,65536),(0xffff0000,65536),(0x200000,65536)]:u.mem_map(at,n)
u.mem_write(0,data);obj=0xffffd800

def write(at,n,size=2):
 b=(n&((1<<(size*8))-1)).to_bytes(size,'big');u.mem_write(at,b)
 if at>=0xffff0000:u.mem_write(at-0xff000000,b)
def read(at):return int.from_bytes(u.mem_read(at,2),'big',signed=True)
def run(at):
 u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_D0,0);u.reg_write(UC_M68K_REG_A0,obj);u.reg_write(UC_M68K_REG_A7,0x20fff0);write(0x20fff0,0x7f000,4);u.emu_start(at,0x7f000,count=5000);assert u.reg_read(UC_M68K_REG_PC)==0x7f000
for c in cases['swing']:
 write(obj+0x38,456);write(obj+0x3a,2280);write(obj+0x28,0,1);write(obj+0x29,32,1);write(obj+0x3c,c['radius'],1);write(obj+0x22,int(c['flip']),1);write(0xfffffe78,c['angle'],1);run(0x7b64)
 assert (read(0xffd808),read(0xffd80c))==(c['x'],c['y']),c
for c in cases['platform']:
 write(obj+0x34,648);write(obj+0x26,c['old'],1);write(0xfffffe78,c['next'],1);run(0x80ba)
 assert read(obj+0x2c)==c['y'] and u.mem_read(obj+0x26,1)[0]==c['motion'],c
print(json.dumps(dict(swingCases=len(cases['swing']),largePlatformCases=len(cases['platform']),mismatches=0,reference='REV00 Swing_Move@0x7b64 and Plat_DownUp_LargeGHZ2@0x80ba executed with Unicorn/M68000.',scope='Isolated pendulum positions for 129 angles, two radii and both flips; large-platform raw Y and previous-oscillation update. Does not compare rider transport, collision, activation, animation, fragments, springs, audio or complete game.'),indent=2))
