// Ports of the observed Nemesis/Enigma formats. No compressed game data is bundled.
class Bits {
  constructor(bytes, offset) { this.bytes=bytes;this.bit=offset*8; }
  read(n) {
    if(n<0||n>16||this.bit+n>this.bytes.length*8)throw new Error('Fluxo comprimido inválido.');
    let value=0;
    while(n--){value=(value<<1)|((this.bytes[this.bit>>3]>>(7-(this.bit&7)))&1);this.bit++;}
    return value;
  }
  peek(n){const at=this.bit,value=this.read(n);this.bit=at;return value;}
}
export function nemesis(bytes, offset) {
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const header=view.getUint16(offset,false), count=header&0x7fff;
  if(count===0||count>2048)throw new Error('Quantidade de tiles inválida.');
  const codes=new Map();let p=offset+2,pixel=0;
  while(true){
    let b=bytes[p++];if(b===undefined)throw new Error('Tabela Nemesis truncada.');if(b===255)break;
    if(b&0x80){pixel=b&15;b=bytes[p++];if(b===255)break;}
    const length=b&15,repeat=((b>>4)&7)+1,code=bytes[p++];
    if(length<1||length>8||code===undefined)throw new Error('Código Nemesis inválido.');
    codes.set(length+':'+code,{pixel,repeat});
  }
  const bits=new Bits(bytes,p), pixels=new Uint8Array(count*64);let out=0;
  while(out<pixels.length){
    let entry;
    if(bits.peek(6)===63){bits.read(6);entry={repeat:bits.read(3)+1,pixel:bits.read(4)};}
    else {let code=0;for(let length=1;length<=8;length++){code=(code<<1)|bits.read(1);entry=codes.get(length+':'+code);if(entry)break;}}
    if(!entry)throw new Error('Prefixo Nemesis desconhecido.');
    // The original returns immediately after the final row, even inside a run.
    const end=Math.min(out+entry.repeat,pixels.length);pixels.fill(entry.pixel,out,end);out=end;
  }
  const packed=new Uint8Array(count*32);
  for(let i=0;i<packed.length;i++)packed[i]=(pixels[i*2]<<4)|pixels[i*2+1];
  if(header&0x8000)for(let i=4;i<packed.length;i++)packed[i]^=packed[i-4];
  return packed;
}
export function enigma(bytes, offset, baseTile=0) {
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const width=bytes[offset],flags=bytes[offset+1];
  if(width<1||width>16)throw new Error('Largura Enigma inválida.');
  let incremental=(view.getUint16(offset+2,false)+baseTile)&65535;
  const literal=(view.getUint16(offset+4,false)+baseTile)&65535;
  const bits=new Bits(bytes,offset+6),out=[];
  const inline=()=>{
    let attrs=baseTile;
    for(let flag=4;flag>=0;flag--)if(flags&(1<<flag)){
      const set=bits.read(1);if(set){const v=1<<(flag+11);attrs=(flag===4||flag<2)?attrs|v:attrs+v;}
    }
    return (attrs+bits.read(width))&65535;
  };
  while(out.length<65536){
    const high=bits.read(1);let mode;
    if(!high)mode=bits.read(1);else mode=4+bits.read(2);
    const n=bits.read(4);
    if(mode===7&&n===15)return Uint16Array.from(out);
    let value=mode>=4&&mode<=6?inline():0;
    for(let i=0;i<=n;i++){
      if(mode===0){out.push(incremental);incremental=(incremental+1)&65535;}
      else if(mode===1)out.push(literal);
      else if(mode===7)out.push(inline());
      else {out.push(value);value=(value+(mode===5?1:mode===6?-1:0))&65535;}
    }
  }
  throw new Error('Limite Enigma excedido.');
}

export const SEGA = Object.freeze({art:0x1dc00,map:0x1e062,palette:0x2208,fade:0x20cc});
export function segaFrame(bytes) {
  const tiles=nemesis(bytes,SEGA.art),map=enigma(bytes,SEGA.map);
  if(map.length!==1312)throw new Error('Tilemap SEGA com tamanho inesperado.');
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const palette=Array.from({length:64},(_,i)=>view.getUint16(SEGA.palette+i*2,false));
  for(let i=0;i<5;i++)palette[i+2]=view.getUint16(SEGA.fade+36+i*2,false);
  const fill=view.getUint16(SEGA.fade+46,false);
  for(let i=16;i<64;i++)if(i%16!==0)palette[i]=fill;
  const rgb=word=>[((word>>1)&7)*255/7,((word>>5)&7)*255/7,((word>>9)&7)*255/7].map(Math.round);
  const out=new Uint8ClampedArray(320*224*4),bg=rgb(palette[0]);
  for(let i=0;i<out.length;i+=4)out.set([...bg,255],i);
  const plane=(start,width,height,left,top,priority)=>{
    for(let ty=0;ty<height;ty++)for(let tx=0;tx<width;tx++){
      const word=map[start+ty*width+tx];if((word>>>15)!==priority)continue;
      const tile=word&0x7ff,line=(word>>>13)&3;
      if((tile+1)*32>tiles.length)throw new Error('Tile SEGA fora dos padrões carregados.');
      for(let y=0;y<8;y++)for(let x=0;x<8;x++){
        const sx=word&0x800?7-x:x,sy=word&0x1000?7-y:y;
        const packed=tiles[tile*32+sy*4+(sx>>1)],pixel=sx&1?packed&15:packed>>4;
        if(!pixel)continue;
        const px=left+tx*8+x,py=top+ty*8+y;
        if(px>=0&&px<320&&py>=0&&py<224)out.set([...rgb(palette[line*16+pixel]),255],(py*320+px)*4);
      }
    }
  };
  for(let priority=0;priority<=1;priority++){plane(0,24,8,64,80,priority);plane(192,40,28,0,0,priority);}
  return {rgba:out,tiles:tiles.length/32,mapWords:map.length};
}

export function kosinski(bytes,offset,maxOutput=65536){
  let p=offset,descriptor=0,left=0;const out=[];
  const byte=()=>{if(p>=bytes.length)throw new Error('Kosinski truncado.');return bytes[p++];};
  const load=()=>{descriptor=byte()|(byte()<<8);left=16;};load();
  const bit=()=>{const b=descriptor&1;descriptor>>>=1;if(--left===0)load();return b;};
  while(out.length<maxOutput){
    if(bit()){out.push(byte());continue;}
    let displacement,count;
    if(!bit()){count=(bit()<<1|bit())+2;displacement=byte()-256;}
    else {const low=byte(),high=byte();displacement=((high&0xf8)<<5|low)-8192;count=high&7;
      if(count)count+=2;else {count=byte();if(count===0)return Uint8Array.from(out);if(count===1)continue;count++;}}
    if(out.length+displacement<0||out.length+count>maxOutput)throw new Error('Referência Kosinski inválida.');
    while(count--)out.push(out[out.length+displacement]);
  }
  throw new Error('Limite Kosinski excedido.');
}
