/* GPL-2.0-or-later: timing/UI bridge for TamaLIB. ROM is supplied locally. */
let engine=null,timer=null,halt=false,clockMs=0,lastSent=0,held=new Set(),catching=false;
const HZ=32768,clock=()=>Date.now(),send=(type,data={})=>postMessage({type,...data});
function snapshot(){if(!engine)return;engine.snapshot_save();const data=new Uint8Array(engine.memory.buffer,engine.snapshot_ptr(),engine.snapshot_size()).slice();send('save',{data,at:clockMs});}
function display(audio=true,events=[],startTick=0){
 const m=engine.memory.buffer;const dots=new Uint8Array(m,engine.lcd_ptr(),512).slice();const icons=new Uint8Array(m,engine.icons_ptr(),8).slice();
 send('frame',{dots,icons,frequency:audio?engine.tone_now()/10:0,events,startTick});
}
function run(){
 if(!engine||halt)return;
 const now=clock(),delta=Math.max(0,now-clockMs),start=performance.now();let counts=0;
 catching=delta>500;const events=[];const first=engine.ticks_now()>>>0;
 let remaining=Math.floor(delta*HZ/1000);
 // A bounded worker slice keeps the interface responsive throughout offline catch-up.
 while(remaining>0&&performance.now()-start<13){
  const n=engine.run(Math.min(remaining,catching?32768:1024),150000);
  if(n<0){halt=true;send('error',{message:'El procesador alcanzó una instrucción no válida. Comprueba que sea una ROM Gen1 P1.'});return;}
  if(n===0)break;
  if(!catching){const p=new Uint32Array(engine.memory.buffer,engine.events_ptr(),engine.event_count()*2);for(let i=0;i<p.length;i+=2)events.push([((p[i]-first)>>>0)/HZ,p[i+1]/10]);}
  counts+=n;remaining-=n;clockMs+=n*1000/HZ;
 }
 if(now-lastSent>=33||events.length||catching){lastSent=now;if(catching){send('catchup',{seconds:Math.ceil(Math.max(0,now-clockMs)/1000)});}else display(true,events,first);}
 if(!catching&&Math.floor(clockMs/2000)!==Math.floor((clockMs-counts*1000/HZ)/2000))snapshot();
 timer=setTimeout(run,catching?0:12);
}
async function boot(data){
 if(timer)clearTimeout(timer);halt=false;held.clear();
 const wasm=await fetch('./tamalib.wasm');if(!wasm.ok)throw Error('No se pudo cargar el motor de emulación.');
 engine=(await WebAssembly.instantiate(await wasm.arrayBuffer(),{})).instance.exports;
 const rom=new Uint16Array(data.words);new Uint16Array(engine.memory.buffer,engine.rom_ptr(),6144).set(rom);engine.boot();
 let loaded=false;
 if(data.state?.data?.length===engine.snapshot_size()){
  new Uint8Array(engine.memory.buffer,engine.snapshot_ptr(),engine.snapshot_size()).set(data.state.data);
  loaded=!!engine.snapshot_load();
 }
 if(loaded){for(let i=0;i<3;i++)engine.button(i,0);}
 clockMs=loaded&&Number.isFinite(data.state.at)?Math.min(clock(),data.state.at):clock();lastSent=0;
 display(false);send('ready',{restored:loaded});snapshot();run();
}
onmessage=async e=>{try{
 const d=e.data;
 if(d.type==='boot')await boot(d);
 else if(d.type==='button'&&engine&&!halt){
  // During an offline replay, don't introduce today's button press into yesterday.
  if(catching)return;
  if(d.down){if(held.has(d.key))return;held.add(d.key);}else{if(!held.has(d.key))return;held.delete(d.key);}
  engine.button(d.key,d.down?1:0);
 }
 else if(d.type==='save')snapshot();
 else if(d.type==='reset'&&engine){clearTimeout(timer);engine.boot();halt=false;held.clear();clockMs=clock();snapshot();run();}
 else if(d.type==='stop'){clearTimeout(timer);snapshot();halt=true;send('stopped');}
}catch(err){send('error',{message:err instanceof Error?err.message:String(err)});}};
