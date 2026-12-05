"""Independent REV00 Sonic_AnglePos comparison; no full loop claim."""
import sys,json,subprocess,base64,hashlib,random
from pathlib import Path
from unicorn import Uc,UC_ARCH_M68K,UC_MODE_BIG_ENDIAN
from unicorn.m68k_const import *
root=Path(__file__).resolve().parents[1];path=Path(sys.argv[1]).resolve();rom=path.read_bytes()
assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
rng=random.Random(20261205);cases=[]
# Every angle, at each location, exercises exact quadrant boundaries as well as
# signed angle rounding. Fractional positions must survive pixel alignment.
for x,y in [(80,944),(1856,880),(1900,850),(2048,800),(3072,900),(4096,600)]:
 for angle in range(256):cases.append(dict(x=x*256+83,y=y*256+173,angle=angle,grounded=True))
for i in range(6000):cases.append(dict(x=rng.randrange(20*256,12250*256),y=rng.randrange(32*256,1240*256),angle=rng.randrange(256),grounded=True))
for angle in range(256):
 for inertia in (-1536,-641,-640,-639,-1,0,1,639,640,641,1536):
  for lock in (0,1,30):cases.append(dict(operation='repel',angle=angle,inertia=inertia,lockTime=lock,grounded=True))
for i in range(3000):cases.append(dict(operation='obstacle',x=rng.randrange(20*256,12250*256),y=rng.randrange(32*256,1240*256),angle=rng.randrange(256),inertia=rng.choice([-1536,-640,0,640,1536]),vx=rng.randrange(-1536,1537),vy=rng.randrange(-1536,1537)))
r=json.loads(subprocess.run(['node',str(root/'tools/surface-cases.mjs'),str(path)],input=json.dumps(cases),text=True,capture_output=True,check=True).stdout)
u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
for a,n in [(0,0x80000),(0xffff0000,65536),(0x200000,65536)]:u.mem_map(a,n)
u.mem_write(0,rom);u.mem_write(0xffff0000,base64.b64decode(r['chunks']))
for row in range(5):u.mem_write(0xffffa400+row*128,rom[0x68c80+row*48:0x68c80+(row+1)*48])
def w(a,n,size=2):u.mem_write(a,(n&((1<<(size*8))-1)).to_bytes(size,'big'))
w(0xfffff796,0x64a00,4);obj=0xffffd000
counts={'aligned':0,'detached':0,'deep_unchanged':0};quadrants={str(q):0 for q in (0,64,128,192)}
for c,candidate in zip(cases,r['answers'],strict=True):
 u.mem_write(obj,bytes(0x40));w(obj+8,c.get('x',0)<<8,4);w(obj+12,c.get('y',0)<<8,4);w(obj+0x16,19,1);w(obj+0x17,9,1);w(obj+0x26,c['angle'],1)
 w(obj+0x14,c.get('inertia',0));w(obj+0x3e,c.get('lockTime',0));w(obj+0x10,c.get('vx',0));w(obj+0x12,c.get('vy',0))
 u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A0,obj);u.reg_write(UC_M68K_REG_A7,0x20fff0);w(0x20fff0,0x7f000,4)
 u.emu_start({'repel':0x13546,'obstacle':0x1300c}.get(c.get('operation'),0x145ee),0x7f000,count=5000)
 assert u.reg_read(UC_M68K_REG_PC)==0x7f000
 def read(off,size):return int.from_bytes(u.mem_read(obj+off,size),'big')
 if c.get('operation')=='repel':
  expected=dict(inertia=int.from_bytes(u.mem_read(obj+0x14,2),'big',signed=True),grounded=not bool(read(0x22,1)&2),lockTime=read(0x3e,2))
  assert candidate==expected,dict(input=c,original=expected,candidate=candidate)
  continue
 if c.get('operation')=='obstacle':
  expected={k:int.from_bytes(u.mem_read(obj+off,2),'big',signed=True)for k,off in [('vx',0x10),('vy',0x12),('inertia',0x14)]}
  assert candidate==expected,dict(input=c,original=expected,candidate=candidate)
  continue
 expected=dict(x=read(8,4)>>8,y=read(12,4)>>8,angle=read(0x26,1),grounded=not bool(read(0x22,1)&2))
 assert candidate==expected,dict(input=c,original=expected,candidate=candidate)
 quadrants[str(r['quadrants'][c['angle']])]+=1
 if not expected['grounded']:counts['detached']+=1
 elif expected['x']!=c['x'] or expected['y']!=c['y']:counts['aligned']+=1
 else:counts['deep_unchanged']+=1
print(json.dumps(dict(cases=len(cases),surface_cases=7536,repel_cases=8448,obstacle_cases=3000,mismatches=0,quadrants=quadrants,outcomes=counts,rom_sha256=hashlib.sha256(rom).hexdigest(),reference='Original REV00 Sonic_AnglePos@0x145ee, Sonic_SlopeRepel@0x13546 and Sonic_WallSpeedAdjust@0x1300c executed in Unicorn M68000, original terrain scans and RAM layout.',scope='Standing radius 19/9, all 256 angles and fractional positions; fields x, y, angle, grounded. Includes asymmetric quadrant boundaries. Excludes on-object flag, SBZ stick, rolling radii, loop-behind terrain flag, headroom probes, airborne collision, animation and complete loops.'),indent=2))
