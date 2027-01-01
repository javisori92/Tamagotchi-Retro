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

// Idle transitions may update both old/new silhouettes in sequential writes.
// Publish only the settled binary frame; never hold an interactive frame.
const fs=require('node:fs'),vm=require('node:vm');
const env={window:{},document:{},Uint8Array,performance:{now:()=>0}};
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'lcd.js'),'utf8'),env);
const lcd=env.window.TamaLCD;
const f=(i,ic=-1)=>({dots:Uint8Array.from({length:512},(_,n)=>+(n===i)),icons:Uint8Array.from({length:8},(_,n)=>+(n===ic))});
let a=f(1),b=f(2),c=f(3);
assert.equal(lcd.presentIdle(a,p1,0),a);assert.equal(lcd.presentIdle(a,p1,200),a);
assert.equal(lcd.presentIdle(b,p1,208),a);assert.equal(lcd.presentIdle(c,p1,216),a);
assert.equal(lcd.presentIdle(c,p1,248),c);
lcd.bypassIdle(300);assert.equal(lcd.presentIdle(b,p1,310),b);
assert.equal(lcd.presentIdle(a,p2,312),a);
const wash=f(4,4);assert.equal(lcd.presentIdle(wash,p2,800),wash);
console.log('PASS: atomic idle display, instant care frames, button and model reset.');
