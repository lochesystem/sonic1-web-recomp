"""Compare JS title object timeline with original TitleSonic code in Unicorn."""
import json,hashlib,subprocess,tempfile,sys,zipfile,base64
from pathlib import Path
from unicorn import Uc,UC_ARCH_M68K,UC_MODE_BIG_ENDIAN,UC_HOOK_CODE
from unicorn.m68k_const import *
p=Path(sys.argv[1])
if zipfile.is_zipfile(p):
 with zipfile.ZipFile(p) as z:rom=z.read(next(n for n in z.namelist() if n.lower().endswith(('.md','.bin','.gen'))))
else:rom=p.read_bytes()
assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as td:
 f=Path(td)/'rom.bin';f.write_bytes(rom)
 candidate=json.loads(subprocess.run(['node',str(root/'tools/title-states.mjs'),str(f)],check=True,text=True,capture_output=True).stdout)
u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
u.mem_map(0,0x80000);u.mem_write(0,rom);u.mem_map(0x100000,0x10000);u.mem_map(0x200000,0x10000)
# DisplaySprite only submits to the renderer queue. Stub it to isolate object state.
u.mem_write(0xd604,b'\x4e\x75');visible=[False]
def seen(uc,address,size,unused):visible[0]=True
u.hook_add(UC_HOOK_CODE,seen,begin=0xd604,end=0xd604)
trace=[]
for tick,state in enumerate(candidate['states']):
 visible[0]=False;u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A0,0x100000);u.reg_write(UC_M68K_REG_A7,0x20fff0);u.mem_write(0x20fff0,(0x7f000).to_bytes(4,'big'))
 u.emu_start(0xa61c,0x7f000,count=10000)
 if u.reg_read(UC_M68K_REG_PC)!=0x7f000:raise SystemExit('Instruction limit')
 data=bytes(u.mem_read(0x100000,64));reference={'visible':visible[0],'y':int.from_bytes(data[10:12],'big')-128,'frame':data[26]}
 if any(state[k]!=v for k,v in reference.items()):raise SystemExit(f'Tick {tick}: original {reference}, JS {state}')
 if tick in (0,29,30,38,46,86,94,102,120):trace.append(dict(tick=tick,**reference))
print(json.dumps({'rom_sha256':hashlib.sha256(rom).hexdigest(),'reference':'Original TitleSonic@0xa61c and AnimateSprite in Unicorn/M68000. DisplaySprite@0xd604 stubbed to RTS, queue submission recorded.','ticks':len(candidate['states']),'fields':['visible','y','frame'],'mismatches':0,'checkpoints':trace,'candidate_frame_hashes':[{'tick':f['tick'],'rgba_sha256':hashlib.sha256(base64.b64decode(f['rgba'])).hexdigest()} for f in candidate['frames']],'scope':'Object timeline only. Frame hashes are candidate regression snapshots, not an independent emulator framebuffer comparison. Background scrolling, audio, full VDP and gameplay are outside this test.'},indent=2))
