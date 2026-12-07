from pathlib import Path
import sys,json,subprocess,hashlib
from unicorn import Uc,UC_ARCH_M68K,UC_MODE_BIG_ENDIAN
from unicorn.m68k_const import *
p=Path(sys.argv[1]).resolve();data=p.read_bytes();assert hashlib.sha256(data).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
root=Path(__file__).resolve().parents[1];j=json.loads(subprocess.run(['node',str(root/'tools/special-cases.mjs'),str(p)],capture_output=True,text=True,check=True).stdout)
u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
for at,n in [(0,0x80000),(0xff0000,65536),(0xffff0000,65536),(0x200000,65536)]:u.mem_map(at,n)
u.mem_write(0,data);u.mem_write(0x139c,b'\x4e\x75');obj=0xffffd000

def w(at,n,size=2):
 b=(n&((1<<(size*8))-1)).to_bytes(size,'big');u.mem_write(at,b)
 if at>=0xffff0000:u.mem_write(at-0xff000000,b)
def r(at,size=2,signed=False):return int.from_bytes(u.mem_read(at,size),'big',signed=signed)
def run(at):
 u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A0,obj);u.reg_write(UC_M68K_REG_A7,0x20fff0);w(0x20fff0,0x7f000,4);u.emu_start(at,0x7f000,count=5000);assert u.reg_read(UC_M68K_REG_PC)==0x7f000
for n,c in enumerate(j['cases']):
 grid=bytes(j['stages'][c['id']]);u.mem_write(0xff0000,grid);u.mem_write(0xffff0000,grid);u.mem_write(obj,bytes(64));b=c['before'];inp=c['input']
 for k,off,size in [('x',8,4),('y',12,4),('vx',16,2),('vy',18,2),('inertia',20,2)]:w(obj+off,b[k],size)
 w(obj+0x22,2 if b['air'] else 0,1);w(0xfffff780,b['angle']);w(0xfffff602,(4 if inp['left'] else 0)|(8 if inp['right'] else 0),1);w(0xfffff603,16 if inp['jump'] else 0,1)
 if not b['air']:run(0x1bb56)
 run(0x1ba60);run(0x1bc56)
 got={k:r(obj+off,size,k in ['vx','vy','inertia']) for k,off,size in [('x',8,4),('y',12,4),('vx',16,2),('vy',18,2),('inertia',20,2)]};got['air']=bool(r(obj+0x22,1)&2)
 assert got==c['after'],dict(case=n,got=got,expected=c['after'])
print(json.dumps(dict(cases=len(j['cases']),mismatches=0,reference='REV00 SonicSS_Jump@0x1bb56, SonicSS_Move@0x1ba60 and SonicSS_Fall@0x1bc56 executed in Unicorn/M68000. QueueSound2 only is stubbed.',scope='Six ROM layouts, 64 snapped angles, grounded/airborne states and directional/jump inputs. Compares 16.16 position after inertia movement, velocities, inertia and air flag before SpeedToPos/item actions. Does not compare rendering, palette, items, bumper CalcAngle, transitions, animation or entire Special Stage.'),indent=2))
