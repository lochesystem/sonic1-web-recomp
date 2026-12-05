"""Compare immediate hit/death state with original HurtSonic, no full combat claim."""
from pathlib import Path
import json,subprocess,sys,hashlib
from unicorn import *
from unicorn.m68k_const import *
rom=Path(sys.argv[1]).resolve().read_bytes();assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
root=Path(__file__).resolve().parents[1];cases=json.loads(subprocess.run(['node',str(root/'tools/damage-cases.mjs'),str(Path(sys.argv[1]).resolve())],capture_output=True,text=True,check=True).stdout)
for case in cases:
 u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
 for a,n in [(0,0x80000),(0xffff0000,65536),(0xff0000,65536),(0x200000,65536)]:u.mem_map(a,n)
 u.mem_write(0,rom);u.mem_write(0x139c,b'\x4e\x75');obj=0xffffd000;enemy=0xffffd040
 def w(a,n,size=2):u.mem_write(a,n.to_bytes(size,'big'))
 w(obj+8,case['x']);w(obj+12,940);w(obj+0x16,19,1);w(obj+0x17,9,1);w(enemy+8,832);w(0xfffffe20,case['count'])
 u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A0,obj);u.reg_write(UC_M68K_REG_A2,enemy);u.reg_write(UC_M68K_REG_A7,0x20fff0);w(0x20fff0,0x7f000,4);u.emu_start(0x1aff4,0x7f000,count=10000);assert u.reg_read(UC_M68K_REG_PC)==0x7f000
 def r(off,size=2,signed=False):return int.from_bytes(u.mem_read(obj+off,size),'big',signed=signed)
 result=dict(vx=r(0x10,signed=True),vy=r(0x12,signed=True),inertia=r(0x14,signed=True),angle=r(0x26,1),grounded=not bool(r(0x22,1)&2),routine=r(0x24,1),flash=r(0x30))
 assert result==case['result'],(case,result)
print(json.dumps(dict(cases=len(cases),mismatches=0,reference='Original HurtSonic@0x1aff4 (including KillSonic branch) in Unicorn M68000; QueueSound2 stubbed to RTS.',scope='Immediate velocity, inertia, angle, air state, routine and flash timer: with/without rings, on both sides of enemy. Excludes hitbox detection, subsequent hurt motion, ring scattering, object order and full combat equivalence.'),indent=2))
