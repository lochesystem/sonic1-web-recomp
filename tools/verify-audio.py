"""Compare the audio-only WASM's original SMPS driver with an independent CPU."""
from pathlib import Path
import sys,json,hashlib,subprocess,base64
from unicorn import *
from unicorn.m68k_const import *
rom=Path(sys.argv[1]).resolve().read_bytes();assert hashlib.sha256(rom).hexdigest()=='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
root=Path(__file__).resolve().parents[1];c=json.loads(subprocess.run(['node',str(root/'tools/audio-cases.mjs'),str(Path(sys.argv[1]).resolve())],capture_output=True,text=True,check=True).stdout);results=[]
for case in c['cases']:
 u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
 for a,n in [(0,0x80000),(0xff0000,65536),(0xffff0000,65536),(0xa00000,0x20000),(0xc00000,65536),(0x100000,65536)]:u.mem_map(a,n)
 u.mem_write(0,rom);u.mem_write(0xa00000,base64.b64decode(c['z80']));u.mem_write(0xfff009,b'\x80');u.mem_write(0xfffff009,b'\x80')
 trace=[]
 def record(uc,access,address,size,value,unused):
  if 0xa04000<=address<=0xa04003:
   for i in range(size):trace.append(((1+((address+i)&3))<<24)|((value>>((size-1-i)*8))&255))
  elif address==0xc00011:trace.append((5<<24)|(value&255))
  elif address==0xa01fff:trace.append((6<<24)|(value&255))
  if 0xff0000<=address<=0xffffff:uc.mem_write(address+0xff000000,value.to_bytes(size,'big'))
  elif 0xffff0000<=address<=0xffffffff:uc.mem_write(address-0xff000000,value.to_bytes(size,'big'))
 def io_read(uc,access,address,size,value,unused):
  if address==0xa11100 or 0xa04000<=address<=0xa04003:uc.mem_write(address,bytes(size))
 u.hook_add(UC_HOOK_MEM_READ,io_read)
 u.hook_add(UC_HOOK_MEM_WRITE,record)
 writes=0;digest=hashlib.sha256()
 for frame,state in enumerate(case['states']):
  command=case['commands'].get(str(frame))
  if command:
   at=0xfff00a if command<=0x93 else 0xfff00b;u.mem_write(at,bytes([command]));u.mem_write(at+0xff000000,bytes([command]))
  trace.clear();u.reg_write(UC_M68K_REG_SR,0x2700);u.reg_write(UC_M68K_REG_A7,0xffef00);u.mem_write(0xffef00,(0x100000).to_bytes(4,'big'));u.mem_write(0xffffef00,(0x100000).to_bytes(4,'big'));u.emu_start(0x71b4c,0x100000,count=100000);assert u.reg_read(UC_M68K_REG_PC)==0x100000,(case['name'],frame,hex(u.reg_read(UC_M68K_REG_PC)))
  assert trace==state['trace'],(case['name'],frame,'register trace',trace[:20],state['trace'][:20])
  actual=bytes(u.mem_read(0xfff000,4096));expected=base64.b64decode(state['ram'])
  if actual!=expected:
   differences=[(hex(0xfff000+i),a,b)for i,(a,b)in enumerate(zip(actual,expected))if a!=b];raise AssertionError((case['name'],frame,'driver RAM',differences[:12]))
  writes+=len(trace);digest.update(b''.join(v.to_bytes(4,'big')for v in trace))
 assert case['stats'][1]>0,'DAC must actually run';results.append(dict(name=case['name'],frames=case['frames'],register_writes=writes,trace_sha256=digest.hexdigest(),dac_samples=case['stats'][1]))
assert .001<c['rms']<.5;assert c['peak']<1
print(json.dumps(dict(rom_sha256=hashlib.sha256(rom).hexdigest(),cases=results,mismatches=0,reference='Original SMPS UpdateMusic@0x71b4c on Unicorn M68000 versus audio-only WASM Musashi, ordered YM2612/PSG/DAC-command writes and all 4096 bytes of sound-driver RAM every frame; no original driver instructions patched.',render_checks=dict(peak=c['peak'],rms=c['rms'],samples=c['samples'],finite=True,clipping=False),scope='Title and GHZ with representative current gameplay SFX. Z80/DAC and FM/PSG rendering run in the candidate; this test does not independently compare the final PCM, analog console sound, all songs/SFX, cycle-exact bus contention or audio/video timing.'),indent=2))
