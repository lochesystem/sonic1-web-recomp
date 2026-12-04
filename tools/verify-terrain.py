"""Compare ROM floor/wall sensors, not the whole player controller, with Unicorn."""
import json,sys,hashlib,zipfile,tempfile,subprocess,random,base64
from pathlib import Path
from unicorn import Uc,UC_ARCH_M68K,UC_MODE_BIG_ENDIAN
from unicorn.m68k_const import *
p=Path(sys.argv[1])
if zipfile.is_zipfile(p):
 with zipfile.ZipFile(p) as z:rom=z.read(next(n for n in z.namelist() if n.lower().endswith(('.md','.bin','.gen'))))
else:rom=p.read_bytes()
assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
rng=random.Random(20261204);cases=[]
for axis in ('floor','wall'):
 for step in (16,-16):
  for i in range(5000):cases.append({'x':rng.randrange(0,12288),'y':rng.randrange(0,1280),'axis':axis,'step':step,'solidBit':13 if axis=='floor' and step>0 else 14,'eor':0 if step>0 else 0x1000 if axis=='floor' else 0x800})
# Fine sampling around the opening ground profile, including block edges.
for x in range(0,1025,4):
 for y in range(880,985,4):cases.append({'x':x,'y':y,'axis':'floor','step':16,'solidBit':13,'eor':0})
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as td:
 f=Path(td)/'rom.bin';f.write_bytes(rom)
 result=json.loads(subprocess.run(['node',str(root/'tools/terrain-cases.mjs'),str(f)],input=json.dumps(cases),capture_output=True,text=True,check=True).stdout)
u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
for a,size in [(0,0x80000),(0xffff0000,0x10000),(0x100000,0x10000),(0x200000,0x10000)]:u.mem_map(a,size)
u.mem_write(0,rom);u.mem_write(0xffff0000,base64.b64decode(result['chunks']))
width=rom[0x68c7e]+1;height=rom[0x68c7f]+1
for row in range(height):u.mem_write(0xffffa400+row*128,rom[0x68c80+row*width:0x68c80+(row+1)*width])
u.mem_write(0xfffff796,(0x64a00).to_bytes(4,'big'))
for case,candidate in zip(cases,result['answers'],strict=True):
 u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A7,0x20fff0);u.mem_write(0x20fff0,(0x7f000).to_bytes(4,'big'))
 for register,value in [(UC_M68K_REG_A0,0x100000),(UC_M68K_REG_A4,0x100100),(UC_M68K_REG_A3,case['step']&0xffffffff),(UC_M68K_REG_D2,case['y']),(UC_M68K_REG_D3,case['x']),(UC_M68K_REG_D5,case['solidBit']),(UC_M68K_REG_D6,case['eor'])]:u.reg_write(register,value)
 u.mem_write(0x100100,b'\x03');u.emu_start(0x149ce if case['axis']=='floor' else 0x14b0c,0x7f000,count=2000)
 if u.reg_read(UC_M68K_REG_PC)!=0x7f000:raise SystemExit('Instruction limit')
 d=u.reg_read(UC_M68K_REG_D1)&65535;d=d-65536 if d&32768 else d
 expected={'distance':d,'angle':u.mem_read(0x100100,1)[0]}
 if candidate!=expected:raise SystemExit(f'Mismatch {case}: JS={candidate}, original={expected}')
coverage={axis:sum(c['axis']==axis and a['angle']!=3 for c,a in zip(cases,result['answers'])) for axis in ('floor','wall')}
assert min(coverage.values())>20,coverage
print(json.dumps({'nonempty_angle_queries':coverage,'rom_sha256':hashlib.sha256(rom).hexdigest(),'cases':len(cases),'mismatches':0,'reference':'Unicorn M68000 executing original FindFloor@0x149ce and FindWall@0x14b0c, including their secondary scans and FindNearestTile. Foreground layout and chunks loaded into original RAM addresses.','scope':'Distance and angle outputs for sampled coordinates, normal and inverted scans. Excludes loop-behind object flag, full player integration, object platforms, full VDP and entire-level correctness.'},indent=2))
