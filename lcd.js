/* Original LCD loader. No firmware or artwork is distributed with the public edition.
   Only the exact user-provided MAME artwork is accepted; parsed paths are rebuilt
   using a strict structural allowlist, never injected as markup. */
(()=>{'use strict';
const NS='http://www.w3.org/2000/svg',HASH='ab49471db21a00a3b3a68da39c40da69da5d7e1b',KEY='tama-lcd-artwork-v1';
const make=n=>document.createElementNS(NS,n),el=id=>document.getElementById(id);
let svg=null,dots=[],icons=[],lastFrame=null,lastActive=false,enabled=false,drawnDots=new Uint8Array(512).fill(255),drawnIcons=new Uint8Array(8).fill(255);
function status(msg){if(el('lcdStatus'))el('lcdStatus').textContent=msg;}
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',b))).map(n=>n.toString(16).padStart(2,'0')).join('');
function coord(d){const m=d.match(/^[mM]\s*([-\d.]+),([-\d.]+)/);if(!m)throw Error('Geometría LCD desconocida');return [Math.round((Number(m[1])-204.42161)/11),Math.round((Number(m[2])-478.44805)/11)];}
function build(text){
 const doc=new DOMParser().parseFromString(text,'image/svg+xml'),r=doc.documentElement;
 const layer=doc.getElementById('layer1');
 if(r.localName!=='svg'||!layer||layer.children.length!==520)throw Error('SVG LCD no reconocido.');
 const next=make('svg');next.setAttribute('viewBox',r.getAttribute('viewBox'));next.setAttribute('preserveAspectRatio','xMidYMid meet');next.setAttribute('role','img');next.setAttribute('aria-label','LCD original, 32 × 16 puntos y 8 iconos');next.classList.add('exact-lcd');
 const l=make('g');l.setAttribute('transform',layer.getAttribute('transform'));next.append(l);
 const dd=new Array(512),ii=new Array(8);
 const titleOf=n=>[...n.children].find(x=>x.localName==='title')?.textContent;
 function shape(src){const p=make('path');p.setAttribute('d',src.getAttribute('d'));if(src.getAttribute('style')?.includes('fill-rule:evenodd'))p.setAttribute('fill-rule','evenodd');return p;}
 const ids=['0.8','1.8','2.8','3.8','12.28','13.28','14.28','15.28'];
 for(const n of layer.children){
  if(n.localName==='path'){
   let [x,y]=coord(n.getAttribute('d'));const k=y*32+x;
   if(x<0||x>=32||y<0||y>=16||dd[k])throw Error('Matriz LCD incorrecta.');
   const p=shape(n);p.dataset.dot=String(k);p.classList.add('lcd-dot');dd[k]=p;l.append(p);
  }else if(n.localName==='g'){
   let k=ids.indexOf(titleOf(n));if(k<0||ii[k])throw Error('Icono LCD incorrecto.');
   const g=make('g');g.setAttribute('transform',n.getAttribute('transform'));g.dataset.icon=String(k);g.classList.add('lcd-icon');for(const c of n.children)if(c.localName==='path')g.append(shape(c));ii[k]=g;l.append(g);
  }else throw Error('Elemento LCD incorrecto.');
 }
 if(dd.filter(Boolean).length!==512||ii.filter(Boolean).length!==8)throw Error('El mapa LCD no está completo.');
 svg?.remove();svg=next;dots=dd;icons=ii;drawnDots.fill(255);drawnIcons.fill(255);el('screen').parentElement.append(svg);enabled=true;render(lastFrame,lastActive);
}
async function load(bytes,remember=true){
 if(bytes.byteLength!==139072||await hash(bytes)!==HASH)throw Error('Este SVG no coincide con la pantalla P1/P2 catalogada por MAME.');
 const t=new TextDecoder().decode(bytes);build(t);if(remember)try{localStorage.setItem(KEY,t)}catch{}
 status('LCD original verificado · 520 segmentos.');return true;
}
function render(frame,active=true){
 lastFrame=frame;lastActive=active;
 if(!svg||!enabled)return false;
 const display=!!active;svg.toggleAttribute('hidden',!display);const screen=el('screen'),visibility=screen.parentElement.querySelector('.exact-lcd:not([hidden])')?'hidden':'visible';if(screen.style.visibility!==visibility)screen.style.visibility=visibility;if(!display)return false;
 for(let i=0;i<512;i++){const v=frame?.dots?.[i]?1:0;if(drawnDots[i]!==v){drawnDots[i]=v;dots[i].dataset.on=String(v);}}
 for(let i=0;i<8;i++){const v=frame?.icons?.[i]?1:0;if(drawnIcons[i]!==v){drawnIcons[i]=v;icons[i].dataset.on=String(v);}}
 return true;
}
function clear(){enabled=false;svg?.remove();svg=null;const screen=el('screen');screen.style.visibility=screen.parentElement.querySelector('.exact-lcd:not([hidden])')?'hidden':'visible';try{localStorage.removeItem(KEY)}catch{}status('Pantalla reconstruida · carga un tama.svg compatible.');if(lastActive)window.dispatchEvent(new Event('tama-lcd-cleared'));}
async function init({bundled=false}={}){
 const file=el('lcdFile');if(file)file.onchange=async()=>{if(!file.files[0])return;try{await load(await file.files[0].arrayBuffer())}catch(e){status(e.message)}finally{file.value=''}};
 if(el('lcdForget'))el('lcdForget').onclick=clear;
 let stored=null;try{stored=localStorage.getItem(KEY)}catch{}
 try{if(stored){await load(new TextEncoder().encode(stored).buffer,false);return;}}catch{}
 if(bundled){try{const r=await fetch('lcd/tama.svg');if(r.ok){await load(await r.arrayBuffer(),false);return;}}catch{}}
 status('Pantalla reconstruida · carga un tama.svg compatible.');
}

// The firmware writes its idle sprite in several small bursts (old/new pixels
// coexist temporarily). Present the completed still-to-still update atomically.
// Never blend pixels or debounce care/game/menu frames, and bound the wait.
let idleHash=null,idleRaw=null,idleShown=null,idleSince=0,idlePending=null,idleBypassUntil=0;
const idleEqual=(a,b)=>a&&b&&a.dots.every((v,i)=>v===b.dots[i])&&a.icons.every((v,i)=>v===b.icons[i]);
const idleFrame=f=>f?.dots?.length===512&&f?.icons?.length===8&&!f.icons.slice(0,7).some(Boolean);
function resetIdle(){idleHash=null;idleRaw=idleShown=idlePending=null;idleSince=0;idleBypassUntil=0;}
function bypassIdle(now=performance.now()){idlePending=null;idleBypassUntil=now+2500;}
function presentIdle(frame,model,now=performance.now()){
 if(!frame?.dots||!frame?.icons){resetIdle();return frame;}
 if(idleHash!==model){resetIdle();idleHash=model;}
 if(!idleRaw){idleRaw=idleShown=frame;idleSince=now;return frame;}
 const changed=!idleEqual(frame,idleRaw);
 const previous=idleRaw,stable=now-idleSince;
 if(changed){idleRaw=frame;idleSince=now;}
 if(now<idleBypassUntil||!idleFrame(frame)||!idleFrame(previous)||frame.icons[7]!==previous.icons[7]){
  idlePending=null;return idleShown=frame;
 }
 if(changed&&!idlePending&&stable>=180)idlePending={start:now};
 if(idlePending){
  if(now-idleSince<28&&now-idlePending.start<110)return idleShown;
  idlePending=null;
 }
 return idleShown=frame;
}
window.TamaLCD={init,render,load,clear,presentIdle,bypassIdle,resetIdle,get loaded(){return !!svg},get active(){return !!svg&&enabled}};
})();
