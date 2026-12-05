"""REV00 camera and 224-line GHZ parallax comparison, laboratory framing +40px."""
import sys,json,subprocess,hashlib,random
from pathlib import Path
from unicorn import *
from unicorn.m68k_const import *
root=Path(__file__).resolve().parents[1];path=Path(sys.argv[1]).resolve();rom=path.read_bytes()
assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
rng=random.Random(20261205);cases=[]
for i in range(2400):
 cx=rng.randrange(0,11969);cy=rng.randrange(0,1057)
 cases.append(dict(x=rng.randrange(max(20,cx-160),min(12276,cx+480))*256+rng.randrange(256),y=rng.randrange(max(0,cy-150),min(1280,cy+380))*256+rng.randrange(256),cameraX=cx,cameraY=cy,inertia=rng.choice([-4096,-2048,-1536,0,1536,2048,4096]),grounded=bool(i&1),rolling=bool(i&2),lookShift=rng.choice([8,40,96,128,200])))
for x in (0,1,159,160,511,512,1023,1792,5301,5400,5535,5888,10000):
 for y in (0,400,568,808,1056):cases.append(dict(parallax=True,x=x,y=y))
answers=json.loads(subprocess.run(['node',str(root/'tools/camera-cases.mjs')],input=json.dumps(cases),text=True,capture_output=True,check=True).stdout)
u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
for a,n in [(0,0x80000),(0xffff0000,65536),(0x200000,65536)]:u.mem_map(a,n)
u.mem_write(0,rom)
def w(a,n,size=2):u.mem_write(a,(n&((1<<(size*8))-1)).to_bytes(size,'big'))
def read(a,size=2,signed=False):return int.from_bytes(u.mem_read(a,size),'big',signed=signed)
def run(entry):
 u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A7,0x20fff0);w(0x20fff0,0x7f000,4);u.emu_start(entry,0x7f000,count=15000);assert u.reg_read(UC_M68K_REG_PC)==0x7f000
for c,candidate in zip(cases,answers,strict=True):
 u.mem_write(0xffff0000,bytes(65536))
 if c.get('parallax'):
  x,y=c['x'],c['y'];w(0xfffff700,x);w(0xfffff704,y);w(0xfffff708,x*3*65536//8,4);w(0xfffff710,x*65536//2,4)
  run(0x62ec)
  bgY=read(0xfffff714)
  expected=[dict(sourceY=row+bgY,scroll=-read(0xffffcc00+row*4+2,signed=True))for row in range(224)]
 else:
  w(0xffffd008,c['x']<<8,4);w(0xffffd00c,c['y']<<8,4);w(0xffffd014,c['inertia']);w(0xffffd022,(0 if c['grounded'] else 2)|(4 if c['rolling'] else 0),1)
  w(0xfffff700,c['cameraX']);w(0xfffff704,(c['cameraY']+40)<<16,4);w(0xfffff73e,c['lookShift']);w(0xfffff72a,12288-320);w(0xfffff72c,40);w(0xfffff72e,1280-224+40)
  run(0x65b2);run(0x6616);expected=dict(x=read(0xfffff700),y=read(0xfffff704)-40)
 assert candidate==expected,dict(input=c,original=expected,candidate=candidate)
print(json.dumps(dict(cameraCases=2400,parallaxViews=65,parallaxLines=65*224,mismatches=0,rom_sha256=hashlib.sha256(rom).hexdigest(),reference='REV00 MoveScreenHoriz@0x65b2, ScrollVertical@0x6616, Deform_GHZ@0x62ec in Unicorn.',scope='GHZ 320x224 camera within 12288x1280 bounds, ball height, air dead zone, low/high ground speed, look shift and limits. Original camera Y translated by +40 to preserve the requested 136px laboratory framing. Parallax compares all 224 BG offsets; not VDP/pixel equivalence or other zones.'),indent=2))
