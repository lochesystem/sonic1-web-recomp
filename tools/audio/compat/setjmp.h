/* SPDX-License-Identifier: LGPL-2.1-or-later */
/* The audio-only 68000 bridge does not model address/bus faults. Fail closed
 * if a core path attempts one; no WASM exception-handling proposal required. */
#ifndef SONIC_AUDIO_SETJMP_H
#define SONIC_AUDIO_SETJMP_H
typedef int jmp_buf[1];
#define setjmp(env) ((void)(env),0)
#define longjmp(env,value) ((void)(env),(void)(value),__builtin_trap())
#endif
