"use strict";
// Writers share one Web Lock. Compare the exact raw snapshot as older clients
// may have written a ledger without a revision. Never retry with stale data.
function createStore(key,storage,locks){
  let snapshot=storage.getItem(key);
  let revision=0;
  if(snapshot!==null){
    const data=JSON.parse(snapshot);
    if(!data||typeof data!=="object")throw Error("Invalid saved ledger");
    revision=data.revision??0;
    if(!Number.isSafeInteger(revision)||revision<0)throw Error("Invalid revision");
  }
  function stale(){return storage.getItem(key)!==snapshot}
  async function save(candidate){
    if(!locks)throw Error("Open Pocket in an up-to-date browser over HTTPS or localhost to save safely.");
    return locks.request(key,()=>{
      if(stale())throw Error("Changes in another tab. Copy any unsaved input, then reload to use the latest data.");
      if(!Number.isSafeInteger(revision+1))throw Error("Invalid revision");
      const next={...candidate,revision:revision+1};
      const raw=JSON.stringify(next);
      storage.setItem(key,raw);
      snapshot=raw;
      revision=next.revision;
      return next;
    });
  }
  return {read:()=>snapshot===null?null:JSON.parse(snapshot),stale,save};
}

// Detect accidental corruption, including a changed amount that still has a valid type.
async function checksum(data){
  const bytes=new TextEncoder().encode(JSON.stringify(data));
  const hash=await crypto.subtle.digest("SHA-256",bytes);
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
}
async function encodeBackup(data){
  return JSON.stringify({format:"pocket-ledgers",version:1,createdAt:new Date().toISOString(),sha256:await checksum(data),data});
}

async function decodeBackup(raw,validate){
  const file=JSON.parse(raw);
  if(file?.format!=="pocket-ledgers"||file.version!==1||
     typeof file.createdAt!=="string"||!Number.isFinite(Date.parse(file.createdAt))||
     !validate(file.data)||file.sha256!==await checksum(file.data))throw Error("Unsupported or invalid Pocket backup");
  return file;
}

if(typeof module!=="undefined")module.exports={createStore,encodeBackup,decodeBackup};
