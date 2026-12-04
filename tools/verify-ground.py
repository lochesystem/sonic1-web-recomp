"""Validate only flat-ground inertia changes against isolated original routines."""
import json,sys,zipfile,hashlib,subprocess
from pathlib import Path
from unicorn import Uc,UC_ARCH_M68K,UC_MODE_BIG_ENDIAN
from unicorn.m68k_const import *
p=Path(sys.argv[1])
if zipfile.is_zipfile(p):
 with zipfile.ZipFile(p) as z:rom=z.read(next(n for n in z.namelist() if n.lower().endswith(('.md','.bin','.gen'))))
else:rom=p.read_bytes()
assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
root=Path(__file__).resolve().parents[1]
cases=[[speed,direction]for speed in range(-1536,1537)for direction in (-1,0,1)]
js="import {groundSpeed} from './web/play.js'; let s='';for await(const b of process.stdin)s+=b;process.stdout.write(JSON.stringify(JSON.parse(s).map(([v,d])=>groundSpeed(v,d))));"
actual=json.loads(subprocess.run(['node','--input-type=module','-e',js],cwd=root,input=json.dumps(cases),text=True,capture_output=True,check=True).stdout)
u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000);u.mem_map(0,0x80000);u.mem_write(0,rom);u.mem_write(0x139c,b'\x4e\x75')
for a in (0x100000,0x200000,0xffff0000):u.mem_map(a,65536)
for (speed,direction),candidate in zip(cases,actual,strict=True):
 u.mem_write(0x100000,bytes(64));u.mem_write(0x100014,(speed&65535).to_bytes(2,'big'))
 u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A0,0x100000);u.reg_write(UC_M68K_REG_A7,0x20fff0);u.mem_write(0x20fff0,(0x7f000).to_bytes(4,'big'))
 for reg,val in [(UC_M68K_REG_D4,128),(UC_M68K_REG_D5,12),(UC_M68K_REG_D6,1536)]:u.reg_write(reg,val)
 entry=0x1307e if direction<0 else 0x130ea if direction>0 else 0x12fc2
 end=0x12fee if direction==0 else 0x7f000
 u.emu_start(entry,end,count=1000)
 if u.reg_read(UC_M68K_REG_PC)!=end:raise SystemExit('Instruction limit')
 expected=int.from_bytes(u.mem_read(0x100014,2),'big',signed=True)
 if expected!=candidate:raise SystemExit(f'{speed}/{direction}: 68000={expected}, JS={candidate}')
print(json.dumps({'cases':len(cases),'mismatches':0,'reference':'REV00 Sonic_MoveLeft@0x1307e, Sonic_MoveRight@0x130ea, friction@0x12fc2 until 0x12fee, Unicorn M68000. QueueSound2 stubbed to RTS.','scope':'Inertia output only, every initial speed -1536..1536, angle zero, defaults accel12/decel128/max1536. Does not validate integrated jumping, air movement, sprite timing, platform collision or GHZ terrain.'},indent=2))
