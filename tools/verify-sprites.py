"""Independent raster + original 68000 DPLC loading, all 88 Sonic frames."""
from pathlib import Path
import sys,json,subprocess,base64,hashlib
from unicorn import *
from unicorn.m68k_const import *
r=Path(sys.argv[1]).resolve().read_bytes();assert hashlib.sha256(r).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
root=Path(__file__).resolve().parents[1];candidate=json.loads(subprocess.run(['node',str(root/'tools/sprite-cases.mjs'),str(Path(sys.argv[1]).resolve())],capture_output=True,text=True,check=True).stdout)
u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
for a,n in [(0,0x80000),(0xffff0000,65536),(0x200000,65536)]:u.mem_map(a,n)
u.mem_write(0,r)
word=lambda p:int.from_bytes(r[p:p+2],'big')
signed=lambda n:n-256 if n>127 else n
colors=[bytes([round(((word(0x2388+i*2)>>s)&7)*255/7)for s in (1,5,9)]+[255])for i in range(16)]
hashes=[]
for frame,s in enumerate(candidate):
 u.mem_write(0xffffc800,bytes(0x1000));u.mem_write(0xfffff766,b'\xff');u.mem_write(0xffffd01a,bytes([frame]));u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A0,0xffffd000);u.reg_write(UC_M68K_REG_A7,0x20fff0);u.mem_write(0x20fff0,(0x7f000).to_bytes(4,'big'));u.emu_start(0x13c3e,0x7f000,count=10000)
 assert u.reg_read(UC_M68K_REG_PC)==0x7f000
 tiles=u.mem_read(0xffffc800,0x1000);p=0x211e2+word(0x211e2+frame*2);pieces=[]
 for i in range(r[p]):
  at=p+1+i*5;pieces.append((signed(r[at+4]),signed(r[at]),((r[at+1]>>2)&3)+1,(r[at+1]&3)+1,word(at+2)))
 left=min([0]+[p[0]for p in pieces]);top=min([0]+[p[1]for p in pieces]);right=max([1]+[x+w*8 for x,y,w,h,t in pieces]);bottom=max([1]+[y+h*8 for x,y,w,h,t in pieces]);width=right-left;height=bottom-top;rgba=bytearray(width*height*4)
 # Per output pixel: first visible mapping piece wins.
 for y in range(top,bottom):
  for x in range(left,right):
   for px,py,w,h,t in pieces:
    if not(px<=x<px+w*8 and py<=y<py+h*8):continue
    sx=x-px;sy=y-py
    if t&0x800:sx=w*8-1-sx
    if t&0x1000:sy=h*8-1-sy
    tile=(t&2047)+(sx//8)*h+sy//8;packed=tiles[tile*32+(sy%8)*4+(sx%8)//2];pixel=packed&15 if sx%2 else packed>>4
    if pixel:
     at=((y-top)*width+x-left)*4;rgba[at:at+4]=colors[pixel];break
 assert (s['width'],s['height'],s['originX'],s['originY'])==(width,height,-left,-top),frame
 assert base64.b64decode(s['rgba'])==rgba,frame
 hashes.append(hashlib.sha256(rgba).hexdigest())
print(json.dumps(dict(frames=88,mismatches=0,reference='Original Sonic_LoadGfx@0x13c3e in Unicorn M68000, independent Python mapping/pixel compositor; linear 3-bit palette',scope='All default-orientation frames and origins. Not a VDP framebuffer oracle or original animation timing validation.',rgba_sha256=hashes),indent=2))
