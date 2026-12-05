# Audio module: sources and notices

The accompanied source rebuilds `web/audio/audio-core.wasm.b64`. It contains no Sonic ROM, music sequence, instrument bank or sampled recording. Programs/data are supplied from the user's qualified ROM at runtime. The gameplay remains separate JavaScript; these CPU/chip cores are used for the sound subsystem only.

| Component | Upstream revision | Accompanied source and notice |
|---|---|---|
| Musashi, Karl Stenerud | [313ebf1bd9f4d0d93341eb5ce21fd8a119e9dbdd](https://github.com/kstenerud/Musashi/tree/313ebf1bd9f4d0d93341eb5ce21fd8a119e9dbdd) | `vendor/musashi/`, including `readme.txt` and original notices; permission notice in source/readme |
| SoftFloat 2b, John R. Hauser, MAME-derived distribution included by Musashi | same Musashi revision | `vendor/musashi/softfloat/`, including README and original notice paragraphs; retained unchanged |
| Nuked OPN2 1.0.9, Alexey Khokholov | [335747d78cb0abbc3b55b004e62dad9763140115](https://github.com/nukeykt/Nuked-OPN2/tree/335747d78cb0abbc3b55b004e62dad9763140115) | `vendor/nuked-opn2/`, LGPL-2.1-or-later, LICENSE and header notices retained |
| chips Z80, Andre Weissflog | [7ef8776f637a6424ac615da64de6b968b06de791](https://github.com/floooh/chips/tree/7ef8776f637a6424ac615da64de6b968b06de791) | `vendor/chips/z80.h`, zlib/libpng license, LICENSE retained |

Vendored upstream files are unmodified. The audio bridge, PSG implementation, WASI compatibility header and build script are local additions. `audio_core.c` and `compat/setjmp.h` are part of the accompanied combined audio module under LGPL-2.1-or-later (see LICENSE), with upstream notices and terms retained for their respective source files. These notices do not grant rights to the user's ROM or its assets.

The build disables later 68k CPU models and the PMMU. The restricted bridge does not implement address/bus-fault recovery; its setjmp compatibility header traps if such an unsupported path is attempted. No original SMPS program instructions are patched. Only mapped audio I/O and a return sentinel outside the ROM are supplied.

## Rebuild / replace the module

From the repository root, install the pinned build compiler (`python3 -m pip install -r tools/audio/requirements-build.txt`), with GCC available, then run `npm run audio:build`. This generates opcode handlers in ignored `build/audio`, compiles the accompanied C sources with Zig 0.17.1 to a standalone WASM module, and updates the public base64 module plus its size/hash manifest. No ROM is needed to rebuild.

The loader reads these local files; a rebuilt module with its matching manifest can replace the distributed one. Source and build inputs are included in the repository rather than relying on an unavailable binary-only library. The module's base64 packaging is for transport through the project's publication tooling; it is decoded to WASM locally in the browser. For tests needing game data, supply the qualified ROM yourself; do not commit it.
