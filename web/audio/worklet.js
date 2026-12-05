import{instantiateCore}from'./core-loader.js?v=0.11.0';
class SonicAudioProcessor extends AudioWorkletProcessor{
 constructor(options){super();this.core=null;this.paused=false;this.frames=0;this.peak=0;this.reported=false;try{const o=options.processorOptions;this.core=instantiateCore(o.module,o.rom,o.z80,sampleRate);if(o.song)this.core.audio_queue(o.song);this.port.postMessage({type:'ready'});}catch(e){this.port.postMessage({type:'error',message:e.message});}
 this.port.onmessage=({data})=>{if(!this.core)return;if(data.type==='scene'){this.core.audio_clear_queue();this.core.audio_queue(data.id);}else if(data.type==='sound')this.core.audio_queue(data.id);else if(data.type==='pause')this.paused=!!data.value;};
 }
 process(inputs,outputs){const channels=outputs[0];if(!this.core||this.paused){for(const c of channels)c.fill(0);return true;}try{const n=channels[0].length,result=this.core.audio_render(n);if(result<0)throw new Error('O driver de áudio parou ('+result+').');const data=new Float32Array(this.core.memory.buffer,this.core.audio_output(),n*2);for(let i=0;i<n;i++)for(let c=0;c<channels.length;c++){const value=data[i*2+(c&1)];if(!Number.isFinite(value))throw new Error('Amostra de áudio inválida.');channels[c][i]=value;this.peak=Math.max(this.peak,Math.abs(value));}this.frames+=n;if(!this.reported||this.frames>=sampleRate){const stats=Array.from(new Uint32Array(this.core.memory.buffer,this.core.audio_stats(),6));this.port.postMessage({type:'meter',peak:this.peak,stats});this.reported=true;this.frames=0;this.peak=0;}}catch(e){this.port.postMessage({type:'error',message:e.message});this.core=null;for(const c of channels)c.fill(0);}return true;
 }
}
registerProcessor('sonic-rom-audio',SonicAudioProcessor);
