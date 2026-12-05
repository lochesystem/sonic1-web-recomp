/* Audio-only bridge: original ROM SMPS/DAC programs + reusable chip/CPU cores.
 * No game CPU, VDP, input, physics or level emulation is performed here.
 * LGPL-2.1-or-later for this combined audio module; see THIRD_PARTY.md. */
#include <stdint.h>
#include <string.h>
#include <math.h>
#include "m68k.h"
#include "ym3438.h"
#define CHIPS_IMPL
#include "chips/z80.h"
static uint8_t rom[0x80000],ram[65536],zram[8192];
static float output[8192];
static ym3438_t fm;static z80_t zcpu;static uint64_t zpins;static uint32_t bank;
static uint32_t trace[8192],trace_count;static uint16_t bus[8192];static unsigned bus_read,bus_write,bus_delay;
static uint8_t commands[64];static unsigned command_read,command_write;static uint32_t stats[6];static unsigned zreg;
static int fault,returned,rate=44100;static double zphase,framephase;static unsigned ymphase,psg_div;
static int tone[3],counter[4],level[4],volume[4],noise_reg,latch;static unsigned noise_lfsr;
static double sum_l,sum_r;static unsigned fm_clocks;
static float dc_l,dc_r,last_l,last_r;
static const float attenuation[16]={1,.794328,.630957,.501187,.398107,.316228,.251189,.199526,.158489,.125893,.1,.079433,.063096,.050119,.039811,0};
static void log_write(unsigned type,unsigned value){if(trace_count<8192)trace[trace_count++]=(type<<24)|(value&0xffffff);else fault=2;}
static void ym_write(unsigned port,unsigned value){unsigned next=(bus_write+1)&8191;if(next==bus_read){fault=3;return;}bus[bus_write]=(port<<8)|(value&255);bus_write=next;}
static void psg_write(unsigned v){
 if(v&128){latch=(v>>4)&7;if(latch&1)volume[latch>>1]=v&15;else if(latch==6){noise_reg=v&7;noise_lfsr=0x8000;}else tone[latch>>1]=(tone[latch>>1]&0x3f0)|(v&15);}
 else if(latch&1)volume[latch>>1]=v&15;else if(latch==6){noise_reg=v&7;noise_lfsr=0x8000;}else tone[latch>>1]=(tone[latch>>1]&15)|((v&63)<<4);
}
unsigned int m68k_read_memory_8(unsigned int address){unsigned a=address&0xffffff;if(a<sizeof rom)return rom[a];if(a>=0xff0000)return ram[a&65535];if(a>=0xa00000&&a<0xa02000)return zram[a&8191];if(a==0x100000)return 0x4e;if(a==0x100001)return 0x71;return 0;}
unsigned int m68k_read_memory_16(unsigned int a){return(m68k_read_memory_8(a)<<8)|m68k_read_memory_8(a+1);}
unsigned int m68k_read_memory_32(unsigned int a){return(m68k_read_memory_16(a)<<16)|m68k_read_memory_16(a+2);}
void m68k_write_memory_8(unsigned int address,unsigned int value){unsigned a=address&0xffffff;value&=255;if(a>=0xff0000)ram[a&65535]=value;else if(a>=0xa00000&&a<0xa02000){zram[a&8191]=value;if(a==0xa01fff)log_write(6,value);}else if(a>=0xa04000&&a<=0xa04003){stats[3]++;log_write(1+(a&3),value);ym_write(a&3,value);}else if(a==0xc00011){stats[4]++;log_write(5,value);psg_write(value);}}
void m68k_write_memory_16(unsigned int a,unsigned int v){m68k_write_memory_8(a,v>>8);m68k_write_memory_8(a+1,v);}
void m68k_write_memory_32(unsigned int a,unsigned int v){m68k_write_memory_16(a,v>>16);m68k_write_memory_16(a+2,v);}
unsigned int m68k_read_disassembler_8(unsigned int a){return m68k_read_memory_8(a);}
unsigned int m68k_read_disassembler_16(unsigned int a){return m68k_read_memory_16(a);}
unsigned int m68k_read_disassembler_32(unsigned int a){return m68k_read_memory_32(a);}
static void hook(unsigned int pc){if(pc==0x100000){returned=1;m68k_end_timeslice();}}
static uint8_t zread(unsigned a){if(a<0x4000)return zram[a&8191];if(a>=0x8000)return rom[(bank+(a&0x7fff))&0x7ffff];if(a>=0x4000&&a<0x4004)return OPN2_Read(&fm,a&3);return 0xff;}
static void zwrite(unsigned a,unsigned v){if(a<0x4000)zram[a&8191]=v;else if(a>=0x4000&&a<0x4004){if(a==0x4000)zreg=v;if(a==0x4001&&zreg==0x2a)stats[1]++;OPN2_Write(&fm,a&3,v);}else if(a>=0x6000&&a<0x6100)bank=((bank>>1)|((v&1)<<23))&0xff8000;else if(a==0x7f11)psg_write(v);}
static void ztick(void){
 if(bus_read==bus_write){zpins=z80_tick(&zcpu,zpins);if(zpins&Z80_MREQ){unsigned a=Z80_GET_ADDR(zpins);if(zpins&Z80_RD){Z80_SET_DATA(zpins,zread(a));}else if(zpins&Z80_WR)zwrite(a,Z80_GET_DATA(zpins));}}
 ymphase+=5;if(ymphase>=14){ymphase-=14;if(bus_delay)bus_delay--;else if(bus_read!=bus_write&&!(OPN2_Read(&fm,0)&128)){unsigned v=bus[bus_read];bus_read=(bus_read+1)&8191;OPN2_Write(&fm,v>>8,v&255);bus_delay=1;}int16_t sample[2];OPN2_Clock(&fm,sample);sum_l+=sample[0];sum_r+=sample[1];fm_clocks++;}
 if(++psg_div==16){psg_div=0;for(int i=0;i<3;i++)if(--counter[i]<=0){counter[i]=tone[i]?tone[i]:1024;level[i]^=1;}
  if(--counter[3]<=0){counter[3]=(noise_reg&3)==3?(tone[2]?tone[2]:1024)*2:32<<(noise_reg&3);unsigned feedback=(noise_reg&4)?((noise_lfsr^(noise_lfsr>>3))&1):(noise_lfsr&1);noise_lfsr=(noise_lfsr>>1)|(feedback<<15);level[3]=noise_lfsr&1;}}
}
unsigned audio_stats(void){stats[0]=fault;stats[5]=zcpu.pc;return(uintptr_t)stats;}
unsigned audio_rom(void){return(uintptr_t)rom;}unsigned audio_zram(void){return(uintptr_t)zram;}unsigned audio_output(void){return(uintptr_t)output;}unsigned audio_ram(void){return(uintptr_t)ram;}unsigned audio_trace(void){return(uintptr_t)trace;}unsigned audio_trace_count(void){return trace_count;}int audio_fault(void){return fault;}
void audio_init(int sample_rate){rate=sample_rate;memset(ram,0,sizeof ram);ram[0xf009]=0x80;OPN2_Reset(&fm);OPN2_SetChipType(ym3438_mode_ym2612);m68k_init();m68k_set_cpu_type(M68K_CPU_TYPE_68000);m68k_set_instr_hook_callback(hook);m68k_pulse_reset();zpins=z80_init(&zcpu);bank=0;trace_count=bus_read=bus_write=bus_delay=0;fault=0;command_read=command_write=0;memset(stats,0,sizeof stats);zreg=0;zphase=0;framephase=rate;ymphase=psg_div=0;sum_l=sum_r=0;fm_clocks=0;noise_lfsr=0x8000;noise_reg=latch=0;memset(tone,0,sizeof tone);memset(counter,0,sizeof counter);memset(level,0,sizeof level);for(int i=0;i<4;i++)volume[i]=15;dc_l=dc_r=last_l=last_r=0;for(int i=0;i<5000;i++)ztick();sum_l=sum_r=0;fm_clocks=0;}
void audio_queue(int id){if(id<0x81||id>0xe4)return;unsigned next=(command_write+1)&63;if(next!=command_read){commands[command_write]=id;command_write=next;}}
void audio_clear_queue(void){command_read=command_write=0;ram[0xf00a]=ram[0xf00b]=0;}
void audio_step(void){trace_count=0;stats[2]++;if(command_read!=command_write){unsigned id=commands[command_read];command_read=(command_read+1)&63;if(id<=0x93)ram[0xf00a]=id;else ram[0xf00b]=id;}for(int i=0;i<10000&&(zram[0x1ffd]&128);i++)ztick();if(zram[0x1ffd]&128){fault=4;return;}returned=0;m68k_set_reg(M68K_REG_SR,0x2700);m68k_set_reg(M68K_REG_SP,0xffef00);m68k_write_memory_32(0xffef00,0x100000);m68k_set_reg(M68K_REG_PC,0x71b4c);m68k_execute(200000);if(!returned)fault=1;}
int audio_render(int frames){if(frames<0||frames>4096)return-1;for(int i=0;i<frames;i++){if(framephase>=rate){framephase-=rate;audio_step();}framephase+=60;sum_l=sum_r=0;fm_clocks=0;zphase+=53693175.0/15.0/rate;int clocks=(int)zphase;zphase-=clocks;for(int j=0;j<clocks;j++)ztick();float psg=0;for(int c=0;c<4;c++)psg+=(level[c]?1:-1)*attenuation[volume[c]]*.055f;float l=(float)(sum_l/(fm_clocks?fm_clocks:1))*.003f+psg,r=(float)(sum_r/(fm_clocks?fm_clocks:1))*.003f+psg;dc_l=l-last_l+.995f*dc_l;dc_r=r-last_r+.995f*dc_r;last_l=l;last_r=r;output[i*2]=dc_l;output[i*2+1]=dc_r;}return fault?-fault:frames;}
