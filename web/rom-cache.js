import { ROM_SHA256 } from './core.js?v=0.11.4';
const DATABASE='sonic1-web-recomp', STORE='roms';
function openDatabase(){
  return new Promise((resolve,reject)=>{
    if(!globalThis.indexedDB){reject(new Error('Armazenamento local indisponível.'));return;}
    const request=indexedDB.open(DATABASE,1);let settled=false;
    request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE);};
    request.onerror=()=>{settled=true;reject(request.error);};
    request.onblocked=()=>{settled=true;reject(new Error('Armazenamento ocupado por outra aba.'));};
    request.onsuccess=()=>{if(settled)request.result.close();else{settled=true;resolve(request.result);}};
  });
}
async function transact(mode,operation){
  const database=await openDatabase();
  try{return await new Promise((resolve,reject)=>{
    const tx=database.transaction(STORE,mode);let result;
    tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Operação local cancelada.'));
    const request=operation(tx.objectStore(STORE));request.onsuccess=()=>{result=request.result;};
  });}finally{database.close();}
}
export const readSavedRom=()=>transact('readonly',store=>store.get(ROM_SHA256));
export function saveRom(buffer){
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength!==524288)throw new Error('ROM inválida para armazenamento.');
  return transact('readwrite',store=>store.put(buffer,ROM_SHA256));
}
export const forgetRom=()=>transact('readwrite',store=>store.delete(ROM_SHA256));
