/* 8-in-1 original emulation: upstream CC0 EM73000 interpreter, browser clock and state. */
importScripts('mini-hal.js','em73000.js');
const HZ=455000,STATE_VERSION=1;
let core=null,timer=null,clockMs=0,lastSent=0,lastSave=0,halt=false,catching=false,events=[],tone=0,noise=false,ticks=0,held=new Set();
const send=(type,obj={})=>postMessage({type,...obj});
const interconnect={register_pin_device(){},emit_audio(chan,val){const hz=val?.[0]||0,n=!!val?.[1];if(hz!==tone||n!==noise){tone=hz;noise=n;if(!catching)events.push([ticks,hz,n]);}}};
const cfg=bytes=>({rom_path:bytes,port_pullup:{P0:15},port_wakeup:{P0:15}});
function snapshot(){
 if(!core)return;
 const regs={};for(const [k,v] of Object.entries(core))if(typeof v==='number'||typeof v==='boolean'||k==='_RAM')regs[k]=v;
 const sound={};for(const [k,v] of Object.entries(core._sound))if(typeof v==='number')sound[k]=v;
 const data=new TextEncoder().encode(JSON.stringify({version:STATE_VERSION,regs,sound,ticks,tone,noise}));
 send('save',{data,at:clockMs});
}
function restore(data){
 try{
  const s=JSON.parse(new TextDecoder().decode(data));if(s.version!==STATE_VERSION||!s.regs||s.regs._RAM?.length!==384||!s.regs._RAM.every(x=>Number.isInteger(x)&&x>=0&&x<=15))return false;
  for(const [k,v] of Object.entries(s.regs))if(k==='_RAM'||((typeof core[k]==='boolean'||typeof core[k]==='number')&&Number.isFinite(+v)))core[k]=v;
  for(const [k,v] of Object.entries(s.sound||{}))if(typeof core._sound[k]==='number'&&Number.isFinite(v))core._sound[k]=v;
  ticks=Number.isFinite(s.ticks)?s.ticks:0;tone=Number.isFinite(s.tone)?s.tone:0;noise=!!s.noise;
  for(let i=0;i<3;i++)core.pin_handler('P0',i,-1);return true;
 }catch{return false}
}
function display(audio=true,first=ticks){send('frame',{model:'mini',vram:Uint8Array.from(core.get_VRAM()),frequency:audio?tone:0,noise,events:audio?events.map(([t,h,n])=>[Math.max(0,(t-first)/HZ),h,n]):[]});events=[]}
function run(){
 if(!core||halt)return;
 const now=Date.now(),delta=Math.max(0,now-clockMs),start=performance.now(),first=ticks;
 catching=delta>450;events=[];
 let remaining=Math.floor(delta*HZ/1000);
 // At most 12ms per worker slice; actual EM73000 clock never runs at UI repaint speed.
 let cycles=0;
 while(remaining>0&&performance.now()-start<12){
  const n=core.clock();if(!Number.isFinite(n)||n<=0)throw Error('Ciclo inválido en EM73000.');
  ticks+=n;remaining-=n;cycles+=n;clockMs+=n*1000/HZ;
 }
 if(now-lastSent>=33||events.length||catching){lastSent=now;if(catching)send('catchup',{seconds:Math.ceil(Math.max(0,now-clockMs)/1000)});else display(true,first);}
 if(!catching&&now-lastSave>=2000){lastSave=now;snapshot();}
 timer=setTimeout(()=>{try{run()}catch(e){halt=true;send('error',{message:e.message})}},catching?0:12);
}
let currentBytes=null;
function boot(d){
 clearTimeout(timer);held.clear();halt=false;ticks=0;tone=0;events=[];currentBytes=new Uint8Array(d.words);core=new EM73000(cfg(currentBytes.slice()),HZ,interconnect);
 const restored=d.state?.data?restore(d.state.data):false;clockMs=restored&&Number.isFinite(d.state.at)?Math.min(Date.now(),d.state.at):Date.now();lastSent=lastSave=0;
 display(false);send('ready',{restored});snapshot();run();
}
onmessage=e=>{try{const d=e.data;
 if(d.type==='boot')boot(d);
 else if(d.type==='button'&&core&&!halt&&!catching){if(d.key<0||d.key>2)return;if(d.down){if(!held.has(d.key)){held.add(d.key);core.pin_handler('P0',d.key,0)}}else if(held.delete(d.key))core.pin_handler('P0',d.key,-1)}
 else if(d.type==='save')snapshot();
 else if(d.type==='reset'&&currentBytes)boot({words:currentBytes.slice().buffer});
 else if(d.type==='stop'){clearTimeout(timer);snapshot();halt=true;send('stopped');}
}catch(e){halt=true;send('error',{message:e.message})}};
