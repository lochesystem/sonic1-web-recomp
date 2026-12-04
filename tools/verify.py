"""Compare translated JS with actual ROM instructions executed by Unicorn."""
import hashlib,json,sys,tempfile,zipfile,subprocess
from pathlib import Path
from unicorn import Uc,UC_ARCH_M68K,UC_MODE_BIG_ENDIAN
from unicorn.m68k_const import UC_CPU_M68K_M68000,UC_M68K_REG_D0,UC_M68K_REG_D1
EXPECTED='46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6'
p=Path(sys.argv[1])
if zipfile.is_zipfile(p):
 with zipfile.ZipFile(p) as z:
  entries=[n for n in z.namelist() if n.lower().endswith(('.md','.bin','.gen'))]
  if len(entries)!=1: raise SystemExit('ZIP deve conter exatamente uma ROM.')
  data=z.read(entries[0])
else: data=p.read_bytes()
if len(data)!=524288 or hashlib.sha256(data).hexdigest()!=EXPECTED: raise SystemExit('ROM não corresponde à revisão validada.')
root=Path(__file__).resolve().parents[1]
cases=[[n,0] for n in range(65536)]
cases += [[(hi<<16)|a,0x5aa5f00d] for hi in (1,0x7fff,0x8000,0xffff) for a in range(256)]
with tempfile.TemporaryDirectory() as td:
 f=Path(td)/'input.bin';f.write_bytes(data)
 result=subprocess.run(['node',str(root/'tools/run-cases.mjs'),str(f)],input=json.dumps(cases),capture_output=True,text=True,check=True)
 translated=json.loads(result.stdout)
u=Uc(UC_ARCH_M68K,UC_MODE_BIG_ENDIAN);u.ctl_set_cpu_model(UC_CPU_M68K_M68000)
u.mem_map(0,0x80000);u.mem_write(0,data)
for (d0,d1),actual in zip(cases,translated,strict=True):
 u.reg_write(UC_M68K_REG_D0,d0);u.reg_write(UC_M68K_REG_D1,d1)
 u.emu_start(0x29da,0x29f0,count=6)
 expected={'d0':u.reg_read(UC_M68K_REG_D0),'d1':u.reg_read(UC_M68K_REG_D1)}
 if actual!=expected: raise SystemExit(f'Divergência para {d0:08x}/{d1:08x}: JS={actual}, 68k={expected}')
report={'routine':'CalcSine','rom_sha256':EXPECTED,'cases':len(cases),'mismatches':0,'reference':'Unicorn 2.1.4 M68000','candidate':'web/core.js JavaScript','scope':'D0/D1 only, excludes CCR, RTS and timing'}
print(json.dumps(report,indent=2))
