import{nemesis}from'./codecs.js?v=0.15.0';
import{mapping,palette,rasterSprite}from'./sprites.js?v=0.15.0';
// Qualified REV00 addresses. Only descriptors are shipped; pixels come from ROM.
export const GHZ_ASSETS=Object.freeze({
 boss:{map:0x17d0c,art:0x5cc62,flame:0x5f548},bossAnchor:{map:0x17dd4,art:0x5d4c6},bossBall:{map:0x81aa,art:0x2f6b6,pal:2},capsule:{map:0x1ad74,art:0x5d7b0},helix:{map:0x7df8,art:0x2fae4,pal:2},
 swing:{map:0x7c48,art:0x2f468,pal:2},swingChain:{map:0x7c48,art:0x2f468,pal:0},smash:{map:0xd2b6,art:0x2fd3e,pal:2},springSide:{map:0xdd1a,art:0x3a462},
 platform:{map:0x813c,level:true,pal:2},ledge:{map:0x85a0,level:true,pal:2},
 crab:{map:0x9750,art:0x35a06},buzz:{map:0x9a36,art:0x35ef4},missile:{map:0x9b06,art:0x35ef4,pal:1},
 chopper:{map:0xabca,art:0x36b6c},newtron:{map:0xdf42,art:0x3780c},
 monitor:{map:0xa58a,art:0x39658},spring:{map:0xdd1a,art:0x3a360},
 spikes:{map:0xcfe8,art:0x2f854},rock:{map:0xd10e,art:0x2fc10,pal:3},edge:{map:0xe250,art:0x2fddc,pal:2},
 checkpoint:{map:0x170f8,art:0x3a9ba},sign:{map:0xed38,art:0x3a53e},
 animal:{map:0x947e,art:0x3ba5c},rabbit:{map:0x9466,art:0x3b3da},points:{map:0x94ae,art:0x3a11e},bonus:{map:0x17248,art:0x3abee},shield:{map:0x143b2,art:0x2bd5c},stars:{map:0x1446c,art:0x2bef2},giant:{map:0x9fd2,raw:0x6a324,length:3136,pal:1},
});
export function createGhzSprites(bytes,terrain){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),cache=new Map(),artCache=new Map();
 const colors=[...palette(bytes,0x2388),...palette(bytes,0x23a8),...palette(bytes,0x23a8+32),...palette(bytes,0x23a8+64)];
 return (kind,frame=0,alternatePalette=false,piece=null)=>{
  const spec=GHZ_ASSETS[kind];if(!spec)throw new Error('Unknown GHZ sprite '+kind);
  const count=view.getUint16(spec.map)/2;if(frame<0||frame>=count)throw new Error(`Invalid ${kind} frame ${frame}/${count}`);
  const key=kind+':'+frame+':'+alternatePalette+':'+piece;if(cache.has(key))return cache.get(key);
  let art=spec.level?terrain.vram:spec.raw?bytes.subarray(spec.raw,spec.raw+spec.length):artCache.get(spec.art);if(!art){art=nemesis(bytes,spec.art);if(spec.flame){const combined=new Uint8Array(0x140*32);combined.set(art);combined.set(nemesis(bytes,spec.flame),0x12a*32);art=combined;}artCache.set(spec.art,art);}
  const pal=alternatePalette?1:(spec.pal??0),pieces=mapping(bytes,spec.map,frame).map(p=>({...p,tile:p.tile+(pal<<13)}));
  const sprite=rasterSprite(art,piece===null?pieces:[pieces[piece]],colors);cache.set(key,sprite);return sprite;
 };
}
