/* GPL-2.0-or-later: timing/UI bridge for TamaLIB. ROM is supplied locally. */
let engine=null,timer=null,halt=false,clockMs=0,lastSent=0,held=new Set(),catching=false,input=[],interactiveUntil=0,careUntil=0;
const HZ=32768,clock=()=>Date.now(),send=(type,data={})=>postMessage({type,...data});
function snapshot(){if(!engine)return;engine.snapshot_save();const data=new Uint8Array(engine.memory.buffer,engine.snapshot_ptr(),engine.snapshot_size()).slice();send('save',{data,at:clockMs});}
// Epson E0C6S46 LCD driver is clocked at OSC1/1024 (32 Hz).
// Latch all segments together at the hardware boundary, independently of
// the worker message frequency and the browser's own refresh rate.
const LCD_PERIOD=1024;
// Observe RAM at 256 Hz; normal LCD output remains on its actual 32 Hz scan.
const LCD_OBSERVE=128, PASSIVE_STILL=4915, POSE_PHASE=3604, POSE_QUIET=786, POSE_LIMIT=5243;
let lcdDots=null,lcdIcons=null,lcdTick=0,lcdDirty=false;
let observedDots=null,observedIcons=null,lastChangeTick=0,pendingTick=null;
const elapsed=(now,then)=>(now-then)>>>0;
function resetPresentation(){observedDots=observedIcons=null;lastChangeTick=0;pendingTick=null;}
function sameBits(a,b){return a&&b&&a.length===b.length&&a.every((v,i)=>v===b[i]);}
function passive(dots,icons){
 if(!dots||!icons)return false;
 if(!icons.slice(0,7).some(Boolean))return true;
 // The selected icon can remain illuminated while the pet walks. A small
 // compact sprite is not a full-width status screen or menu.
 let min=32,max=-1,count=0;
 for(let i=0;i<512;i++)if(dots[i]){min=Math.min(min,i%32);max=Math.max(max,i%32);count++;}
 return count>0&&count<=180&&max-min<24;
}
// A fixed presentation phase, anchored to the first real RAM write, avoids
// varying the duration of a passive pose according to how long its next
// sprite takes to draw. The 110 ms phasing is visual only, never CPU time.
// Require 24 ms without writes, with a 160 ms maximum for unusual sequences.
// Buttons, menus, care/game and catch-up retain raw 32 Hz presentation.
function coherentPose(dots,icons,tick,emit,bypass=false){
 const sameIcons=sameBits(icons,observedIcons);
 const same=sameBits(dots,observedDots)&&sameIcons;
 if(!same){
  if(bypass||!sameIcons)pendingTick=null;
  else if(pendingTick===null&&passive(observedDots,observedIcons)&&elapsed(tick,lastChangeTick)>=PASSIVE_STILL)pendingTick=tick;
  observedDots=dots.slice();observedIcons=icons.slice();lastChangeTick=tick;
 }
 if(bypass)pendingTick=null;
 if(pendingTick!==null&&lcdDots){
  const age=elapsed(tick,pendingTick),quiet=elapsed(tick,lastChangeTick);
  if(age<POSE_LIMIT&&(age<POSE_PHASE||quiet<POSE_QUIET))return emit?{dots:lcdDots,icons:lcdIcons}:null;
  // Only a completed passive pose may be presented at the fixed phase
  // between LCD scans. This removes one full scan of timing quantization.
  pendingTick=null;return {dots:observedDots,icons:observedIcons};
 }
 if(!emit)return null;
 pendingTick=null;return {dots:observedDots,icons:observedIcons};
}
function latchLCD(bypass=false,emit=true){
 const m=engine.memory.buffer,tick=engine.ticks_now()>>>0;
 const dots=new Uint8Array(m,engine.lcd_ptr(),512),icons=new Uint8Array(m,engine.icons_ptr(),8);
 const f=coherentPose(dots,icons,tick,emit,bypass);
 if(f){
  lcdDirty=lcdDirty||!sameBits(f.dots,lcdDots)||!sameBits(f.icons,lcdIcons);
  lcdDots=f.dots;lcdIcons=f.icons;lcdTick=tick;
 }
}
function display(audio=true,events=[],startTick=0){
 if(!lcdDots)latchLCD();
 send('frame',{dots:lcdDots,icons:lcdIcons,lcdTick,frequency:audio?engine.tone_now()/10:0,events,startTick});lcdDirty=false;
}
// Preserve each physical button edge in hardware time, even when two
// messages arrive in one worker slice or the emulator is catching up.
function applyEdge(d){
 if(d.down){if(held.has(d.key))return;held.add(d.key);}
 else{if(!held.delete(d.key))return;}
 engine.button(d.key,d.down?1:0);
}
function run(){
 clearTimeout(timer);
 if(!engine||halt)return;
 const now=clock(),delta=Math.max(0,now-clockMs),start=performance.now();let counts=0;
 catching=delta>500;const events=[];const first=engine.ticks_now()>>>0;

 // A bounded worker slice keeps the interface responsive throughout offline catch-up.
 while(performance.now()-start<13){
  const edge=input[0];
  const target=edge?Math.min(now,edge.at):now;
  const remaining=Math.floor((target-clockMs)*HZ/1000);
  if(edge&&edge.at<=now&&remaining<=0){input.shift();applyEdge(edge);continue;}
  if(remaining<=0)break;
  const before=engine.ticks_now()>>>0;
  const toScan=LCD_PERIOD-(before%LCD_PERIOD);
  const bypass=catching||now<interactiveUntil||(now<careUntil&&lcdIcons?.slice(0,7).some(Boolean));
  const toObservation=LCD_OBSERVE-(before%LCD_OBSERVE);
  const n=engine.run(Math.min(remaining,catching?32768:bypass?toScan:toObservation),150000);
  if(n<0){halt=true;send('error',{message:'El procesador alcanzó una instrucción no válida. Comprueba que sea una ROM Gen1 P1.'});return;}
  if(n===0)break;
  if(!catching){const p=new Uint32Array(engine.memory.buffer,engine.events_ptr(),engine.event_count()*2);for(let i=0;i<p.length;i+=2)events.push([((p[i]-first)>>>0)/HZ,p[i+1]/10]);}
  counts+=n;clockMs+=n*1000/HZ;
  if(n>=toScan)latchLCD(bypass,true);
  else if(!bypass&&n>=toObservation)latchLCD(false,false);
 }
 const interactive=now<interactiveUntil;
 if(lcdDirty||now-lastSent>=(interactive?8:16)||events.length||catching){lastSent=now;if(catching){send('catchup',{seconds:Math.ceil(Math.max(0,now-clockMs)/1000)});}else display(true,events,first);}
 if(!catching&&Math.floor(clockMs/2000)!==Math.floor((clockMs-counts*1000/HZ)/2000))snapshot();
 timer=setTimeout(run,catching?0:interactive?4:8);
}
async function boot(data){
 if(timer)clearTimeout(timer);halt=false;held.clear();input=[];interactiveUntil=0;careUntil=0;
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
 resetPresentation();latchLCD(true);display(false);send('ready',{restored:loaded});snapshot();run();
}
onmessage=async e=>{try{
 const d=e.data;
 if(d.type==='boot')await boot(d);
 else if(d.type==='button'&&engine&&!halt){
  if(!Number.isInteger(d.key)||d.key<0||d.key>2)return;
  const now=clock(),at=Number.isFinite(d.at)?Math.min(now,d.at):now;
  input.push({key:d.key,down:!!d.down,at:Math.max(input.at(-1)?.at??clockMs,at)});
  interactiveUntil=now+400;
  if(d.down&&d.key===1&&lcdIcons?.slice(0,7).some(Boolean))careUntil=now+5000;
  if(d.down&&d.key===2)careUntil=0;
  run();
 }
 else if(d.type==='save')snapshot();
 else if(d.type==='reset'&&engine){clearTimeout(timer);engine.boot();resetPresentation();latchLCD(true);halt=false;held.clear();input=[];interactiveUntil=0;careUntil=0;clockMs=clock();snapshot();run();}
 else if(d.type==='stop'){clearTimeout(timer);snapshot();halt=true;send('stopped');}
}catch(err){send('error',{message:err instanceof Error?err.message:String(err)});}};
