"""Rebuild the audio-only WASM module from the accompanied source, no ROM."""
from pathlib import Path
import subprocess,base64,json,hashlib,sys
root=Path(__file__).resolve().parents[2];src=root/'tools/audio';vendor=src/'vendor';build=root/'build/audio';build.mkdir(parents=True,exist_ok=True)
subprocess.run(['gcc',str(vendor/'musashi/m68kmake.c'),'-o',str(build/'m68kmake')],check=True)
subprocess.run([str(build/'m68kmake'),str(build),str(vendor/'musashi/m68k_in.c')],check=True)
exports=['audio_rom','audio_zram','audio_init','audio_queue','audio_clear_queue','audio_render','audio_output','audio_ram','audio_trace','audio_trace_count','audio_step','audio_fault','audio_stats']
flags=['-DM68K_EMULATE_'+cpu+'=0'for cpu in ['010','EC020','020','030','040','PMMU']]+['-DM68K_INSTRUCTION_HOOK=1']
cmd=[sys.executable,'-m','ziglang','cc','--target=wasm32-wasi','-O2','-s','-ffile-prefix-map='+str(root)+'=.',*flags]
for p in [src/'compat',build,vendor/'musashi',vendor/'nuked-opn2',vendor]:cmd+=['-I'+str(p)]
cmd +=[str(p)for p in [src/'audio_core.c',vendor/'musashi/m68kcpu.c',build/'m68kops.c',vendor/'musashi/softfloat/softfloat.c',vendor/'nuked-opn2/ym3438.c']]
cmd+=['-lm','-Wl,--no-entry','-Wl,--export-memory',*['-Wl,--export='+e for e in exports],'-o',str(build/'audio-core.wasm')]
subprocess.run(cmd,check=True);wasm=(build/'audio-core.wasm').read_bytes();out=root/'web/audio/audio-core.wasm.b64';encoded=base64.b64encode(wasm).decode();out.write_text('\n'.join(encoded[i:i+76]for i in range(0,len(encoded),76))+'\n')
manifest={'format':'wasm32-wasi, audio-only, no ROM/assets embedded','bytes':len(wasm),'sha256':hashlib.sha256(wasm).hexdigest(),'compiler':'ziglang 0.17.1','sources':'tools/audio/audio_core.c + accompanied vendor source; see THIRD_PARTY.md'}
(root/'web/audio/build.json').write_text(json.dumps(manifest,indent=2)+'\n');print(json.dumps(manifest))
