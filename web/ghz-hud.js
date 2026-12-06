import{nemesis}from'./codecs.js?v=0.11.4';
import{mapping,palette,rasterSprite}from'./sprites.js?v=0.11.4';
export function createGhzHud(bytes){
 const base=new Uint8Array(0x120*32);base.set(nemesis(bytes,0x39368));base.set(nemesis(bytes,0x3945e),0x10a*32);
 const colors=[...palette(bytes,0x2388),...palette(bytes,0x23a8)],cache=new Map();
 return game=>{
  const seconds=Math.floor(game.session.ticks/60),red=game.session.count===0&&(game.player.ticks&8)===0,frame=(red?1:0)+(red&&seconds>=540?2:0),key=[game.score,seconds,game.session.count,game.lives,frame].join(':');if(cache.has(key))return cache.get(key);
  const art=base.slice(),write=(tile,glyph)=>art.set(bytes.subarray(0x1cada+glyph*64,0x1cada+glyph*64+64),tile*32);
  write(0x18,11);
  const digits=(value,count,tile,leading=false)=>{const text=String(value).padStart(count,leading?'0':' ');for(let i=0;i<count;i++)if(text[i]!==' ')write(tile+i*2,Number(text[i]));};
  digits(game.score,7,0x1a);digits(Math.floor(seconds/60),1,0x28,true);write(0x2a,10);digits(seconds%60,2,0x2c,true);digits(game.session.count,3,0x30);
  const life=String(Math.min(99,game.lives)).padStart(2,' ');for(let i=0;i<2;i++){const tile=0x113+i*2;if(life[i]===' ')art.fill(0,tile*32,(tile+1)*32);else art.set(bytes.subarray(0x1cdda+Number(life[i])*32,0x1cdda+Number(life[i])*32+32),tile*32);}
  const result=rasterSprite(art,mapping(bytes,0x1c5b4,frame),colors);if(cache.size>120)cache.clear();cache.set(key,result);return result;
 };
}
