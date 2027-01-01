/* P2 Japanese menu text translation, display-only. Exact English P1 label pixels from user-provided firmware; original firmware, numbers and gameplay preserved. */
(()=>{'use strict';const P2='09e5101b37636a314fc599d5d69b4846721b3c88',KEY='tama-p2-english-v1';
const patterns=[{"name":"food first","icon":0,"x":8,"y":0,"w":24,"h":16,"src":["000000000000000000000000","000001010000000000000000","000000000100010001000000","011111000101111001000000","000000000100010001000000","000000000100111001010000","010000000101010001101010","011111000101110001001100","000000000000000000000000","000100100010010001000000","011111010010001001000000","000100000111101001000000","001111000010100001000000","010100100010100001000100","010100100100100000111000","001001000100100000000000"],"dst":["000000000000000000000000","110110000000000001000000","101010011000111001000000","101010100100001001000000","101010111101111001000000","101010100001001001000000","100010011100110101000000","000000000000000000000000","011000000000000000001000","100100000000000000001000","100001111001110011001000","011001001000010100101010","000101001011110100001100","100101001010010100101010","011001001001101011001010","000000000000000000000000"]},{"name":"light first","icon":1,"x":8,"y":0,"w":24,"h":16,"src":["000000000000000000000000","000100100000000000000000","011111010100000000000000","000100000100000000000000","001111000100000000000000","010100100101000000000000","010100100110101000000000","001001000100110000000000","000000000000000000000000","000100100011000000000000","011111010000100000000000","000100000010000000000000","001111000001000000000000","010100100100101000000000","010100100100101000000000","001001000101101000000000"],"dst":["000000000000000000000000","001110000110001000000000","010001000101001000000000","010001000101001000000000","010001000100101000000000","010001000100101000000000","001110000100011000000000","000000000000000000000000","000000000000000000000000","001110011110111100000000","010001010000100000000000","010001011100111000000000","010001010000100000000000","010001010000100000000000","001110010000100000000000","000000000000000000000000"]},{"name":"status 1","icon":5,"x":0,"y":0,"w":32,"h":8,"src":["00000000000000000000000000000000","01000000000000000100010000000000","01000000011111000101111000000000","01000000000000100100010000000000","01000000000000100100010000000000","01000100000000100100010000000000","00111000000111000100110000000000","00000000000000000000000000000000"],"dst":["01110000000000000000100000000000","01001000000000000000100000000000","01001010110110101110101011101110","01001000100100001010100010101010","01001010110100101010101010101110","01001010010100101110101010101000","01110010110110101000101010101110","00000000000000001000000000000000"]},{"name":"status 2","icon":5,"x":0,"y":0,"w":32,"h":8,"src":["00000000000000000000000000000000","00010010001000000010010000000000","01111101011101000010001000000000","00010000001000100111101000000000","00111100010001000010100000000000","01010010010011100010100000000000","01010010000101000100100000000000","00100100000111000100100000000000"],"dst":["10010000000000000000000000000000","10010000000000000000000000000000","10010101011101110101010100000000","11110101010101010110010100000000","10010101010101010100010100000000","10010101010101110100001100000000","10010111010100010100000100000000","00000000000001110000011000000000"]},{"name":"status 3","icon":5,"x":0,"y":0,"w":32,"h":8,"src":["00000000000000000000010000000000","00000101000100000000000100000000","00000000001111000100010001000000","01111100000010000101111001000000","00000000001111100100010001000000","00000000000001000100010001010000","01000000010011000100010001101010","01111100011000000100110001001100"],"dst":["01001000000000000000000000000000","01001000000000000000000000000000","01001001110011101110101000000000","01111000010010101010101000000000","01001011110010101010101000000000","01001010010011101110011000000000","01001001101010001000001000000000","00000000000010001000110000000000"]}],age={"anchor":["00000000","00111100","01011010","01111110","01100110","01111110","00111100","00000000","00000000","01000001","01111111","00001000","00111110","00100010","00101010","01111111"],"srcYear":["00000000","00000100","01111110","00000100","00011110","00100100","01000100","00001100"],"dstYear":["00000000","00000000","01010101","01010110","01010100","00110100","00010100","01100000"],"srcGram":["00000000","00011100","00100100","00011100","00000110","00111100","01000100","00111000"],"dstGram":["00000000","00000000","00111000","01001000","01001000","00111000","00001000","00110000"]};
let enabled=true;try{enabled=localStorage.getItem(KEY)!=='false'}catch{}
function match(d,x,y,rows){for(let i=0;i<rows.length;i++)for(let k=0;k<rows[i].length;k++)if(!!d[(y+i)*32+x+k] !== (rows[i][k]==='1'))return false;return true;}
function write(d,x,y,rows){for(let i=0;i<rows.length;i++)for(let k=0;k<rows[i].length;k++)d[(y+i)*32+x+k]=rows[i][k]==='1'?1:0;}
function translate(frame,hash){if(!enabled||hash!==P2||frame?.dots?.length!==512)return frame;const d=frame.dots;
 for(const p of patterns){if(frame.icons?.[p.icon]&&match(d,p.x,p.y,p.src)){const copy=d.slice();write(copy,p.x,p.y,p.dst);return {...frame,dots:copy};}}
 if(match(d,0,0,age.anchor)&&match(d,24,0,age.srcYear)&&match(d,24,8,age.srcGram)){const copy=d.slice();write(copy,24,0,age.dstYear);write(copy,24,8,age.dstGram);return {...frame,dots:copy};}
 return frame;
}
/* Translation must never debounce the physical LCD. Only hold short,
   partially written menu labels, not pet sprites, games or washing. Stable
   translated labels are committed atomically; the raw firmware remains intact. */
const SETTLE_MS=48, MENU_EXIT_MS=100;
let lastObserved=null,candidate=null,candidateSince=0,presented=null,lastTranslatedAt=-Infinity;
function resetPresentation(){lastObserved=candidate=presented=null;candidateSince=0;lastTranslatedAt=-Infinity;}
function sameFrame(a,b){if(!a||!b||a.dots.length!==b.dots.length||a.icons?.length!==b.icons?.length)return false;for(let i=0;i<a.dots.length;i++)if(!!a.dots[i]!==!!b.dots[i])return false;for(let i=0;i<(a.icons?.length||0);i++)if(!!a.icons[i]!==!!b.icons[i])return false;return true;}
function resemblesLabel(d,x,y,rows){
 let expected=0,actual=0,overlap=0;
 for(let i=0;i<rows.length;i++)for(let k=0;k<rows[i].length;k++){
  const a=!!d[(y+i)*32+x+k],b=rows[i][k]==='1';
  if(a)actual++;if(b)expected++;if(a&&b)overlap++;
 }
 // A partly written label is mostly recognizable glyph pixels. Pet sprites
 // and moving water are not label candidates merely because an icon is lit.
 return overlap>=8&&overlap>=actual*.72&&overlap>=expected*.18;
}
function partialLabel(frame){
 const d=frame.dots,ic=frame.icons||[];
 for(const p of patterns)if(ic[p.icon]&&resemblesLabel(d,p.x,p.y,p.src))return true;
 return ic[5]&&(resemblesLabel(d,24,0,age.srcYear)||resemblesLabel(d,24,8,age.srcGram));
}
function present(frame,hash,now=performance.now()){
 if(!enabled||hash!==P2||frame?.dots?.length!==512){resetPresentation();return frame;}
 if(frame===lastObserved)return presented;
 lastObserved=frame;
 const translated=translate(frame,hash);
 // Exact matches are already complete, so they never need a waiting period.
 if(translated!==frame){candidate=null;lastTranslatedAt=now;return presented=translated;}
 // Firmware may erase the old glyphs column by column while drawing the next
 // sprite. Keep the translated screen only during that short menu transition.
 if(presented&&now-lastTranslatedAt<MENU_EXIT_MS)return presented;
 // The four care/game icons without text and idle/egg/attention are raw LCD.
 // This includes every frame of the fast toilet/washing animation.
 if(!partialLabel(frame)){candidate=null;return presented=frame;}
 if(!presented)presented={...frame,dots:new Uint8Array(512),icons:new Uint8Array(frame.icons?.length||8)};
 if(!sameFrame(frame,candidate)){candidate=frame;candidateSince=now;}
 else if(now-candidateSince>=SETTLE_MS)presented=frame;
 return presented;
}
function init(onChange){const c=document.getElementById('p2English');if(!c)return;c.checked=enabled;c.onchange=()=>{enabled=c.checked;resetPresentation();try{localStorage.setItem(KEY,String(enabled))}catch{};onChange?.()};}
const api={translate,present,resetPresentation,init,get enabled(){return enabled}};if(typeof module==='object')module.exports=api;else window.TamaP2English=api;
})();
