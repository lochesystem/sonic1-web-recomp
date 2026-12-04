export async function unpackRom(buffer) {
  const v=new DataView(buffer);
  if(v.byteLength<4||v.getUint32(0,true)!==0x04034b50)return buffer;
  if(v.byteLength>16*1024*1024)throw new Error('ZIP maior que 16 MiB.');
  let end=-1;
  for(let p=v.byteLength-22;p>=Math.max(0,v.byteLength-65557);p--)if(v.getUint32(p,true)===0x06054b50&&p+22+v.getUint16(p+20,true)===v.byteLength){end=p;break;}
  if(end<0)throw new Error('Diretório ZIP não encontrado.');
  const count=v.getUint16(end+10,true);let pos=v.getUint32(end+16,true),selected=[];
  if(count>256)throw new Error('ZIP contém arquivos demais.');
  for(let i=0;i<count;i++){
    if(v.getUint32(pos,true)!==0x02014b50)throw new Error('Diretório ZIP inválido.');
    const flags=v.getUint16(pos+8,true),method=v.getUint16(pos+10,true),size=v.getUint32(pos+20,true),rawSize=v.getUint32(pos+24,true),nameSize=v.getUint16(pos+28,true),extra=v.getUint16(pos+30,true),comment=v.getUint16(pos+32,true),local=v.getUint32(pos+42,true);
    const name=new TextDecoder().decode(new Uint8Array(buffer,pos+46,nameSize));
    if(/\.(md|bin|gen)$/i.test(name)&&!name.startsWith('__MACOSX/'))selected.push({flags,method,size,rawSize,local});
    pos+=46+nameSize+extra+comment;
  }
  if(selected.length!==1)throw new Error('O ZIP precisa conter exatamente uma ROM .md, .bin ou .gen.');
  const e=selected[0];
  if(e.flags&1||e.rawSize!==524288||e.size>16*1024*1024)throw new Error('ROM no ZIP incompatível.');
  if(v.getUint32(e.local,true)!==0x04034b50)throw new Error('Cabeçalho ZIP inválido.');
  const start=e.local+30+v.getUint16(e.local+26,true)+v.getUint16(e.local+28,true);
  const compressed=buffer.slice(start,start+e.size);
  if(compressed.byteLength!==e.size)throw new Error('ZIP truncado.');
  if(e.method===0)return compressed;
  if(e.method!==8)throw new Error('Método ZIP não suportado.');
  const reader=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const chunks=[];let length=0;
  try {while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>524288){await reader.cancel();throw new Error('ROM expandida excedeu 512 KiB.');}chunks.push(value);}}
  finally{reader.releaseLock();}
  const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
  return bytes.buffer;
}
