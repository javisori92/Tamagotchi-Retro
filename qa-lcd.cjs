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
