"""Run ROM decompression procedures independently; compare their complete output with JS."""
import base64,hashlib,json,sys,subprocess,tempfile,zipfile
from pathlib import Path
from unicorn import Uc,UC_ARCH_M68K,UC_MODE_BIG_ENDIAN,UC_HOOK_MEM_WRITE
from unicorn.m68k_const import *
EXPECTED='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
p=Path(sys.argv[1])
if zipfile.is_zipfile(p):
 with zipfile.ZipFile(p) as z:
  entries=[n for n in z.namelist() if n.lower().endswith(('.md','.bin','.gen'))]
  if len(entries)!=1:raise SystemExit('Exactly one ROM required')
  rom=z.read(entries[0])
else:rom=p.read_bytes()
if hashlib.sha256(rom).hexdigest()!=EXPECTED:raise SystemExit('Unsupported ROM')
cases=[{'name':'Sega logo patterns','kind':'nemesis','offset':0x1dc00},
 {'name':'Sega logo tilemap','kind':'enigma','offset':0x1e062},
 {'name':'Title foreground patterns','kind':'nemesis','offset':0x1e26e},
 {'name':'Title Sonic patterns','kind':'nemesis','offset':0x1f27a},
 {'name':'Title trademark patterns','kind':'nemesis','offset':0x20c48},
 {'name':'Title tilemap','kind':'enigma','offset':0x1e15a},
 {'name':'GHZ primary patterns','kind':'nemesis','offset':0x3c692},
 {'name':'GHZ blocks','kind':'enigma','offset':0x3bcf2},
 {'name':'GHZ chunks','kind':'kosinski','offset':0x3f09a},
 {'name':'Bridge patterns','kind':'nemesis','offset':0x2f582},
 {'name':'Motobug patterns','kind':'nemesis','offset':0x37582},
 {'name':'Explosion patterns','kind':'nemesis','offset':0x39ab8},
 {'name':'Ring patterns','kind':'nemesis','offset':0x39564},
 {'name':'GHZ secondary patterns','kind':'nemesis','offset':0x3dcf2}]
# Additional base tile inputs check Enigma's attribute/base arithmetic.
cases += [dict(c,name=c['name']+f' base {base:#x}',base=base) for c in cases if c['kind']=='enigma' for base in (0x200,0x2000,0x4000,0x8000)]
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as td:
 path=Path(td)/'input.bin';path.write_bytes(rom)
 candidate=json.loads(subprocess.run(['node',str(root/'tools/run-assets.mjs'),str(path)],input=json.dumps(cases),capture_output=True,text=True,check=True).stdout)
results=[];outputs=[]
for c,encoded in zip(cases,candidate['data'],strict=True):
 u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
 for address,size in [(0,0x80000),(0x100000,0x10000),(0x200000,0x10000),(0xff0000,0x10000),(0xffff0000,0x10000)]:u.mem_map(address,size)
 u.mem_write(0,rom);u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A7,0x20fff0);u.mem_write(0x20fff0,(0x7f000).to_bytes(4,'big'))
 u.reg_write(UC_M68K_REG_A0,c['offset']);u.reg_write(UC_M68K_REG_A1,0x100000);u.reg_write(UC_M68K_REG_A4,0x100000);u.reg_write(UC_M68K_REG_D0,c.get('base',0))
 high=[0]
 def record(uc,access,address,size,value,unused):high[0]=max(high[0],address+size-0x100000)
 u.hook_add(UC_HOOK_MEM_WRITE,record,begin=0x100000,end=0x10ffff)
 u.emu_start(0x1452 if c['kind']=='nemesis' else 0x189c if c['kind']=='kosinski' else 0x171e,0x7f000,count=10000000)
 if u.reg_read(UC_M68K_REG_PC)!=0x7f000:raise SystemExit('Instruction limit exceeded')
 reference=bytes(u.mem_read(0x100000,high[0]));actual=base64.b64decode(encoded)
 if actual!=reference:raise SystemExit(f"Output mismatch: {c['name']}")
 outputs.append(reference);results.append(dict(c,output_bytes=len(actual),sha256=hashlib.sha256(actual).hexdigest()))
# Independent pixel composition from original decompressor outputs. Not a full VDP emulator.
tiles=outputs[0];m=[int.from_bytes(outputs[1][i:i+2],'big') for i in range(0,len(outputs[1]),2)]
pal=[int.from_bytes(rom[0x2208+i*2:0x220a+i*2],'big') for i in range(64)]
colors=[int.from_bytes(rom[0x20f0+i*2:0x20f2+i*2],'big') for i in range(6)]
pal[2:7]=colors[:5]
for i in range(16,64):
 if i%16:pal[i]=colors[5]
def rgb(w):return bytes([round(((w>>shift)&7)*255/7) for shift in (1,5,9)]+[255])
pixels=bytearray(rgb(pal[0])*(320*224))
for prio in (0,1):
 for start,width,height,l,t in [(0,24,8,64,80),(192,40,28,0,0)]:
  for row in range(height):
   for col in range(width):
    word=m[start+row*width+col]
    if word>>15!=prio:continue
    for y in range(8):
     for x in range(8):
      sx=7-x if word&0x800 else x;sy=7-y if word&0x1000 else y
      packed=tiles[(word&0x7ff)*32+sy*4+sx//2];index=packed&15 if sx%2 else packed>>4
      if index:
       dest=((t+row*8+y)*320+l+col*8+x)*4;pixels[dest:dest+4]=rgb(pal[((word>>13)&3)*16+index])
if pixels!=base64.b64decode(candidate['frame']):raise SystemExit('Pixel compositor mismatch')
print(json.dumps({'rom_sha256':EXPECTED,'reference':'Unicorn 2.1.4 M68000, original ROM procedures NemDecToRAM@0x1452 EniDec@0x171e and KosDec@0x189c','cases':results,'mismatches':0,'sega_frame_rgba_sha256':hashlib.sha256(pixels).hexdigest(),'scope':'Complete decompressed outputs; independent static two-plane compositor. No original whole-frame emulator, palette timing, audio or gameplay validation.'},indent=2))
