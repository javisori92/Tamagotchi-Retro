/* GPL-2.0-or-later. Browser-local firmware loader and real-time emulator transport. */
(() => {
 const ROM_KEY='tama-original-p1-rom-v1', STATE_KEY='tama-original-p1-state-v1', KNOWN={'4b4979cf92dc9d2fb6d7295a38f209f3da144f72':'P1 internacional','09e5101b37636a314fc599d5d69b4846721b3c88':'P2 japonés','6a768ea8ac1489e8bb5aa80060531a5a74238142':'Mini Pets 8 en 1'};
 const MINI='6a768ea8ac1489e8bb5aa80060531a5a74238142', P1='4b4979cf92dc9d2fb6d7295a38f209f3da144f72', P2='09e5101b37636a314fc599d5d69b4846721b3c88';
 const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
 const unb64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
 const sha1=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',a))).map(x=>x.toString(16).padStart(2,'0')).join('');
 let worker=null,active=false,loading=false,callbacks={},currentHash='',currentRom=null,frame=null,storedState=null,ready=false,ctx=null,osc=null,gain=null,sound=true;
 const status=t=>callbacks.status?.(t);
 function storageGet(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
 function storagePut(key,val){try{localStorage.setItem(key,JSON.stringify(val));return true}catch{return false}}
 async function decode(bytes){
  if(![12288,8192].includes(bytes.byteLength))throw Error('Selecciona el BIN descomprimido: P1/P2 12.288 bytes o Mini Pets 8.192 bytes.');
  let canonical=new Uint8Array(bytes),hash=await sha1(canonical);
  if(hash===MINI&&bytes.byteLength===8192)return {canonical,hash,words:canonical.slice(),mini:true};
  if(bytes.byteLength!==12288)throw Error('El BIN de 8.192 bytes no corresponde al Mini Pets válido.');
  if(!KNOWN[hash]){const swapped=canonical.slice();for(let i=0;i<swapped.length;i+=2){const a=swapped[i];swapped[i]=swapped[i+1];swapped[i+1]=a;}const swappedHash=await sha1(swapped);if(KNOWN[swappedHash]){canonical=swapped;hash=swappedHash;}}
  if(!KNOWN[hash])throw Error('La huella SHA-1 no corresponde a una ROM P1 internacional o P2 japonesa catalogada. No se ha modificado la mascota guardada.');
  const words=new Uint16Array(6144);for(let i=0;i<words.length;i++)words[i]=(canonical[2*i]<<8)|canonical[2*i+1];
  if(words.some(x=>x>4095))throw Error('El firmware contiene palabras fuera del formato de 12 bits.');
  return {canonical,hash,words};
 }
 function mute(){if(gain&&ctx)try{gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setValueAtTime(0,ctx.currentTime)}catch{}}
 function unlock(){if(!sound)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(!osc){osc=ctx.createOscillator();gain=ctx.createGain();osc.type='square';gain.gain.value=0;osc.connect(gain);gain.connect(ctx.destination);osc.start();}if(ctx.state!=='running')ctx.resume();if(frame?.frequency&&sound){osc.frequency.setValueAtTime(frame.frequency,ctx.currentTime);gain.gain.setValueAtTime(.025,ctx.currentTime)}}catch{}}
 function audio(d){if(!ctx||!sound||ctx.state!=='running'||document.hidden)return;let base=ctx.currentTime+.012;for(const [offset,f] of d.events||[]){const t=base+Math.min(.1,Math.max(0,offset));if(f){osc.frequency.setValueAtTime(f,t);gain.gain.setValueAtTime(.025,t);}else gain.gain.setValueAtTime(0,t);}const end=base+(d.events?.length?Math.min(.11,d.events[d.events.length-1][0]+.002):0);if(d.frequency){osc.frequency.setValueAtTime(d.frequency,end);gain.gain.setValueAtTime(.025,end)}else gain.gain.setValueAtTime(0,end);}
 function persist(d){if(!currentHash)return;storedState={hash:currentHash,at:d.at,data:b64(d.data)};sessionStates.set(currentHash,storedState);if(currentRom&&(storageGet(ROM_KEY+'-'+currentHash)?.hash===currentHash||storageGet(ROM_KEY)?.hash===currentHash)&&!storagePut(STATE_KEY+'-'+currentHash,storedState))status('No se pudo guardar el estado del emulador en este navegador.');if(saveResolve){let done=saveResolve;saveResolve=null;done(storedState);}}
 let stopResolve=null,saveResolve=null,pendingHash=''; const sessionStates=new Map();
 function stop(){if(worker){worker.terminate();worker=null;}mute();active=false;ready=false;loading=false;frame=null;callbacks.change?.(false);if(stopResolve){let done=stopResolve;stopResolve=null;done();}}
 async function closePrevious(){if(!worker)return;const old=worker;await new Promise(resolve=>{stopResolve=resolve;old.postMessage({type:'stop'});setTimeout(()=>{if(worker===old)stop();},800)});}
 async function start(bytes,{remember=true,restore=true}={}){
  if(loading)throw Error('Ya se está cargando un firmware.');loading=true;
  try {
   const decoded=await decode(bytes);await closePrevious();loading=true;currentHash=decoded.hash;currentRom=decoded.canonical;pendingHash='';
   if(remember){let entry={hash:decoded.hash,data:b64(decoded.canonical)};if(!storagePut(ROM_KEY,entry)||!storagePut(ROM_KEY+'-'+decoded.hash,entry))status('La ROM solo se mantendrá durante esta sesión.');}
   if(!remember){try{localStorage.removeItem(ROM_KEY);localStorage.removeItem(ROM_KEY+'-'+currentHash);localStorage.removeItem(STATE_KEY+'-'+currentHash)}catch{}}
   const prev=restore?(sessionStates.get(currentHash)||storageGet(STATE_KEY+'-'+currentHash)||storageGet(STATE_KEY)):null;
   const state=prev?.hash===currentHash?{at:prev.at,data:unb64(prev.data)}:null;
   worker=new Worker(decoded.mini?'mini-worker.js':'worker.js'); active=true;ready=false;callbacks.change?.(true);status('Inicializando procesador original…');
   worker.onmessage=e=>{const d=e.data;
    if(d.type==='frame'){frame=d;callbacks.frame?.(d);audio(d);if(ready)status('Firmware '+KNOWN[currentHash]+(currentHash===MINI?' verificado · 290 segmentos':' verificado · 32 × 16 puntos'));}
    else if(d.type==='save')persist(d);
    else if(d.type==='catchup'){mute();status('Recuperando tiempo transcurrido: '+d.seconds+' s');}
    else if(d.type==='ready'){loading=false;ready=true;callbacks.ready?.(d.restored);status('Firmware '+KNOWN[currentHash]+(currentHash===MINI?' verificado · 290 segmentos':' verificado · 32 × 16 puntos'));}
    else if(d.type==='error'){status(d.message);callbacks.error?.(d.message);stop();}
    else if(d.type==='stopped')stop();
   };
   worker.onerror=()=>{status('No se pudo ejecutar el motor en este navegador.');callbacks.error?.('No se pudo ejecutar el motor en este navegador.');stop();};
   worker.postMessage({type:'boot',words:decoded.words.buffer,state},[decoded.words.buffer]);return true;
  }catch(e){loading=false;throw e}
 }
 function setMode(value){if(value==='simulation'){if(worker){const stopping=worker;worker.postMessage({type:'stop'});setTimeout(()=>{if(worker===stopping)stop()},500);}else stop();try{localStorage.setItem('tama-engine','simulation')}catch{};return;}if(value==='emulator'&&!active){let saved=storageGet(ROM_KEY);const bytes=saved?.data?unb64(saved.data):currentRom;if(bytes)start(bytes.slice().buffer,{remember:!!saved}).then(()=>{try{localStorage.setItem('tama-engine','emulator')}catch{}}).catch(e=>status(e.message));}}
 async function modelBytes(h){if(!KNOWN[h])throw Error('Modelo desconocido.');if(currentHash===h&&currentRom)return currentRom.slice().buffer;const saved=storageGet(ROM_KEY+'-'+h)||storageGet(ROM_KEY);let bytes=saved?.hash===h&&saved?.data?unb64(saved.data).buffer:null;return bytes;}
 async function switchModel(h){if(!KNOWN[h])throw Error('Modelo desconocido.');if(currentHash===h&&active)return;const bytes=await modelBytes(h);if(!bytes)throw Error('Selecciona tu BIN autorizado de '+KNOWN[h]+'.');unlock();await start(bytes);try{localStorage.setItem('tama-engine','emulator')}catch{}}
 async function backupStates(){if(worker){if(!ready)throw Error('Espera a que la mascota termine de cargar.');await new Promise((resolve,reject)=>{let t=setTimeout(()=>{saveResolve=null;reject(Error('No se pudo obtener el estado actual. Inténtalo de nuevo.'))},2000);saveResolve=d=>{clearTimeout(t);resolve(d)};worker.postMessage({type:'save'});});}let states=[];for(const h of Object.keys(KNOWN)){const x=sessionStates.get(h)||storageGet(STATE_KEY+'-'+h)||storageGet(STATE_KEY);if(x?.hash===h&&x.data)states.push({...x});}return states;}
 async function applyBackup(states,h){if(loading)throw Error('Espera a que la mascota termine de cargar.');const bytes=await modelBytes(h);await closePrevious();if(bytes)currentRom=null;for(const x of states){if(!storagePut(STATE_KEY+'-'+x.hash,x))throw Error('No hay espacio disponible para guardar la copia.');sessionStates.set(x.hash,x);}storedState=null;pendingHash=h;if(bytes){unlock();await start(bytes);try{localStorage.setItem('tama-engine','emulator')}catch{};return true;}return false;}
 function validatePending(decoded){if(pendingHash&&decoded.hash!==pendingHash)throw Error('Esta ROM es de '+KNOWN[decoded.hash]+'. La copia necesita '+KNOWN[pendingHash]+'.');}
 function configure(c){callbacks=c;}
 function button(k,down){if(!active||!ready||!worker)return false;const key='ABC'.indexOf(k);if(key<0)return false;worker.postMessage({type:'button',key,down,at:Date.now()});if(down&&(!ctx||ctx.state!=='running'))unlock();return true}
 function forget(){stop();try{localStorage.removeItem(ROM_KEY);for(const h of Object.keys(KNOWN)){localStorage.removeItem(STATE_KEY+'-'+h);localStorage.removeItem(ROM_KEY+'-'+h)}localStorage.removeItem(STATE_KEY);localStorage.setItem('tama-engine','simulation')}catch{};currentRom=null;storedState=null;sessionStates.clear();pendingHash='';currentHash='';status('No hay firmware cargado.');}
 function auto(){let saved=storageGet(ROM_KEY);if(saved?.data&&localStorage.getItem('tama-engine')==='emulator')start(unb64(saved.data).buffer).catch(e=>{status(e.message);callbacks.error?.(e.message)});}
 window.addEventListener('pagehide',()=>{worker?.postMessage({type:'save'});mute()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){worker?.postMessage({type:'save'});mute()}});
 window.TamaEmulator={configure,switchModel,get hash(){return currentHash},backupStates,applyBackup,models:Object.freeze({...KNOWN}),get pendingHash(){return pendingHash},load:async(file,remember)=>{unlock();const bytes=await file.arrayBuffer();validatePending(await decode(bytes));await start(bytes,{remember:pendingHash?true:remember});try{localStorage.setItem('tama-engine','emulator')}catch{}},auto,setMode,button,forget,reset:()=>worker?.postMessage({type:'reset'}),setSound(v){sound=v;if(!v)mute();else if(active)unlock()},get model(){return KNOWN[currentHash]||''},get active(){return active},get frame(){return frame},get hasRom(){return Boolean(currentRom||storageGet(ROM_KEY)?.data)},get ready(){return ready}};
})();
