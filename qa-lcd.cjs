const assert=require('node:assert/strict');
const api=require('./p2-english.js');
const p2='09e5101b37636a314fc599d5d69b4846721b3c88',p1='4b4979cf92dc9d2fb6d7295a38f209f3da144f72';
// Synthetic LCD sequence: one new frame per 16ms must never be delayed by
// the optional text translation. No firmware or character assets in the test.
for(const hash of [p2,p1]){
 for(const icon of [-1,2,3,4,6,7]){
  api.resetPresentation();
  for(let n=0;n<100;n++){
   const dots=new Uint8Array(512),icons=new Uint8Array(8);
   dots[n%32+32*(n%16)]=1;if(icon>=0)icons[icon]=1;
   const frame={dots,icons};assert.equal(api.present(frame,hash,n*16),frame);
  }
 }
}
console.log('PASS: idle, games, medicine, washing, discipline, alerts; P1 and P2 raw frames.');

// Display state is latched exactly at 1024-tick scan boundaries, not at
// arbitrary CPU writes or the browser's repaint frequency.
const fs=require('node:fs'),vm=require('node:vm');
const workerCode=fs.readFileSync(require('node:path').join(__dirname,'worker.js'),'utf8');
let now=0,tick=0,frames=[],mem=new ArrayBuffer(520);
const displayBytes=new Uint8Array(mem);
const fake={
 memory:{buffer:mem},lcd_ptr:()=>0,icons_ptr:()=>512,ticks_now:()=>tick,
 tone_now:()=>0,events_ptr:()=>0,event_count:()=>0,
 run:n=>{tick+=n;displayBytes[0]=tick%1024===0?1:0;return n},
 snapshot_save:()=>{},snapshot_size:()=>0,snapshot_ptr:()=>0
};
const context=vm.createContext({Uint8Array,Uint32Array,Math,Number,Date:{now:()=>now},performance:{now:()=>0},postMessage:d=>{if(d.type==='frame')frames.push(d)},setTimeout:()=>0,clearTimeout:()=>{},fake});
vm.runInContext(workerCode+'\nengine=fake;clockMs=0;latchLCD();',context);
for(now=4;now<=1020;now+=4)vm.runInContext('run()',context);
assert(frames.length>30);
const changes=frames.filter((f,i)=>!i||f.lcdTick!==frames[i-1].lcdTick);
assert(changes.every(f=>f.lcdTick%1024===0));
assert(changes.every(f=>f.lcdTick===0||f.dots[0]===1));
assert.equal(changes.at(-1).lcdTick,32768);
assert(changes.length>=30&&changes.length<=33);
console.log('PASS: native 32 Hz LCD latching (memory writes between scans are not displayed).');
// Display an entire passive pose, not the sequential LCD RAM writes.
// The selected icon must not disable the protection when walking.
vm.runInContext('testPose=(d,i,b)=>{const f=coherentPose(d,i,b);lcdDots=f.dots;lcdIcons=f.icons;return f.dots;}',context);
for (const selected of [false,true]) {
 vm.runInContext('resetPresentation();lcdDots=lcdIcons=null',context);
 const icon=new Uint8Array(8);if(selected)icon[0]=1;
 const pose=n=>Uint8Array.from({length:512},(_,i)=>+(i===n));
 const first=pose(3),partial=pose(4),complete=pose(5);
 for(let i=0;i<8;i++)assert.equal(context.testPose(first,icon,false),first);
 assert.equal(context.testPose(partial,icon,false),first);
 assert.equal(context.testPose(complete,icon,false),first);
 assert.equal(context.testPose(complete,icon,false),first);
 assert.equal(context.testPose(complete,icon,false),complete);
 // Immediate interaction bypass must keep every authored frame.
 assert.equal(context.testPose(partial,icon,true),partial);
}
console.log('PASS: passive motion commits whole poses, with or without selected icon; input frames bypass.');
