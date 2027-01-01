/* Uses only exact supplied MiniPets 8-in-1 LCD artwork. No original shell is copied. */
(()=>{'use strict';
const NS='http://www.w3.org/2000/svg',HASH='d40721cb968751a866eae2d7cf8a19e78a5d9eea',KEY='tama-minipets-lcd-v1',el=id=>document.getElementById(id);
let svg=null,segments=[],last=null,visible=false;
function status(s){el('miniLcdStatus').textContent=s;}
async function load(bytes,remember=true){
 if(bytes.byteLength!==113916)throw Error('Selecciona el SVG MiniPets8in1.svg descomprimido.');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==HASH)throw Error('Este gráfico no corresponde al Mini Pets 8 en 1 verificado.');
 const raw=new TextDecoder().decode(bytes),doc=new DOMParser().parseFromString(raw,'image/svg+xml');
 const make=n=>document.createElementNS(NS,n);
 const next=make('svg');next.setAttribute('viewBox','2089.2 2816.66 4007.63 3809.13');next.setAttribute('preserveAspectRatio','xMidYMid meet');next.setAttribute('role','img');next.setAttribute('aria-label','Pantalla LCD Mini Pets 8 en 1');next.classList.add('exact-lcd','mini-lcd');
 const list=[],ids=new Set();
 function clone(src){
  const n=src.localName;if(!['g','rect','path'].includes(n))throw Error('Segmento inválido.');
  const out=make(n);
  for(const a of (n==='rect'?['x','y','width','height']:n==='path'?['d','fill-rule']:[])){const v=src.getAttribute(a);if(v!=null)out.setAttribute(a,v);}
  if(n==='g'){for(const c of src.children)out.append(clone(c));}
  return out;
 }
 for(const src of doc.querySelectorAll('[id]')){
  let m=src.id.match(/^(\d+)_(\d+)$/);if(!m)continue;
  const i=+m[1],b=+m[2];if(i>=384||b>3||ids.has(src.id))throw Error('Mapa LCD duplicado.');
  ids.add(src.id);const s=clone(src);s.dataset.addr=String(i);s.dataset.bit=String(b);s.classList.add('mini-segment');next.append(s);list.push({node:s,i,b});
 }
 if(list.length!==290)throw Error('Mapa LCD incompleto.');
 svg?.remove();svg=next;segments=list;el('screen').parentElement.append(svg);
 if(remember)try{localStorage.setItem(KEY,raw)}catch{}
 status('Pantalla Mini Pets original · 290 segmentos.');render(last,visible);
 return true;
}
function render(frame,active=true){
 visible=active;last=frame;
 if(!svg)return false;
 svg.toggleAttribute('hidden',!active);const screen=el('screen'),visibility=screen.parentElement.querySelector('.exact-lcd:not([hidden])')?'hidden':'visible';if(screen.style.visibility!==visibility)screen.style.visibility=visibility;
 if(!active)return false;
 for(const segment of segments){const {node,i,b}=segment,v=((frame?.vram?.[i]||0)>>b)&1;if(segment.drawn!==v){segment.drawn=v;node.dataset.on=String(v);}}
 return true;
}
async function init({bundled=false}={}){
 const file=el('miniLcdFile');file.onchange=async()=>{if(!file.files[0])return;try{await load(await file.files[0].arrayBuffer())}catch(e){status(e.message)}finally{file.value=''}};
 let saved=null;try{saved=localStorage.getItem(KEY)}catch{}
 if(saved)try{await load(new TextEncoder().encode(saved).buffer,false);return}catch{}
 if(bundled)try{const r=await fetch('lcd/mini.svg');if(r.ok){await load(await r.arrayBuffer(),false);return}}catch{}
 status('Carga MiniPets8in1.svg para ver la pantalla original.');
}
window.MiniLCD={init,load,render,get active(){return !!svg}};
})();
