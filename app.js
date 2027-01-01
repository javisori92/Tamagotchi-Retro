(()=>{'use strict';const C=TamaCore,K='tama-retro-gen1-v1',el=id=>document.getElementById(id),cv=el('screen'),ctx=cv.getContext('2d');ctx.translate(2,0);let s;try{s=JSON.parse(localStorage.getItem(K))}catch{}if(s?.v!==1)s=C.initial();C.tick(s);let view='pet',sel=-1,opt=0,health=0,round=0,wins=0,dir=0,feedback='',until=0,clockHour=0,clockMin=0,lastAttention=s.attention;let audio,animation=null;if(s.paused){const d=C.clock(s,s.pauseAt);clockHour=d.getHours();clockMin=d.getMinutes();view='setclock';}
const shells={
 ivory:{n:'Blanco y negro · P1',c:['#e9edf0','#ffffff','#bac1c8','#242429','#1e2025','#272727'],logo:'none'},
 yellow:{n:'Amarillo y naranja · P1',c:['#ffd51d','#fff68e','#be9c0a','#e97b22','#ed7921','#653b1f'],logo:'none'},
 pink:{n:'Rosa y azul · P1',c:['#cf3474','#ff83b6','#8c2151','#24c6e7','#24c6e7','#24556f'],logo:'none'},
 blue:{n:'Azul, rosa y amarillo · P1',c:['#168dcc','#7ad2f3','#145d85','#f549a9','#f4ce25','#f5e1c7'],logo:'none'},
 whiteblue:{n:'Blanco y azul · P1',c:['#eceff1','#ffffff','#bac1c8','#0065ae','#0065ae','#0065ae'],logo:'none'},
 white:{n:'Blanco · P1',c:['#eceff1','#ffffff','#bac1c8','#e0e5e8','#26282c','#26282c'],logo:'none'},
 greenwhite:{n:'Verde y blanco · P1',c:['#128d36','#74cb7c','#075c26','#f1f0e5','#f1f0e5','#f3f1e7'],logo:'paint'},
 teal:{n:'Verde turquesa y morado · P1',c:['#10b6ae','#64e0d2','#076d71','#7661a9','#4f5593','#705b99'],logo:'paint'},
 purple:{n:'Morado, azul y rosa · P1',c:['#b15bd1','#e9a1f2','#73349c','#49b6e4','#df6998','#6c3e88'],logo:'none'},
 clear:{n:'Azul translúcido y amarillo · P1',c:['#157a9c','#96cdea','#0c4c6a','#155c79','#f3d54e','#0f617b'],logo:'none',transparent:true},
 aqua:{n:'Aguamarina y amarillo · P1',c:['#5cbdc0','#a0e2d9','#36878a','#e6b529','#e6b529','#3c402e'],logo:'badge'},
 black:{n:'Rojo y negro · P1',c:['#ed493c','#ff9585','#8b2426','#f5f2e8','#f5f2e8','#f5f2e8'],logo:'paint',split:true},
 custom:{n:'Personalizada',c:['#eee4ca','#fffdf0','#ae9e81','#262521','#222220','#282727'],logo:'paint'}
};
const migrations={red:'black',orange:'yellow',green:'greenwhite'};
if(!shells[s.shell])s.shell=migrations[s.shell]||'ivory';
function save(){try{localStorage.setItem(K,JSON.stringify(s))}catch{}}
function applyShell(){
 const p=shells[s.shell],c=s.shell==='custom'?[s.customShell||'#eee4ca','#ffffff55',s.customShell||'#eee4ca',s.customFrame||'#262521',s.customButtons||'#222220',s.customFrame||'#262521']:p.c;
 ['shell','light','shade','frame','button','print'].forEach((n,i)=>el('toy').style.setProperty('--'+n,c[i]));
 el('toy').dataset.logo=p.logo;el('toy').classList.toggle('transparent-shell',!!p.transparent);el('toy').classList.toggle('split-shell',!!p.split);
 el('shell').value=s.shell;el('customColors').hidden=s.shell!=='custom';el('customShell').value=s.customShell||'#eee4ca';el('customFrame').value=s.customFrame||'#262521';el('customButtons').value=s.customButtons||'#222220';el('sound').checked=s.sound!==false;el('vibrate').checked=s.vibrate!==false;
 for(const b of el('swatches').children)b.setAttribute('aria-pressed',String(b.dataset.shell===s.shell));
}
for(const [v,p] of Object.entries(shells)){const b=document.createElement('button');b.type='button';b.dataset.shell=v;b.style.background=v==='black'?'linear-gradient(#ed493c 50%,#222 50%)':'linear-gradient(135deg,'+p.c[0]+' 65%,'+p.c[3]+' 65%)';b.setAttribute('aria-label',p.n);b.title=p.n;b.onclick=()=>{s.shell=v;applyShell();save()};el('swatches').append(b);el('shell').append(new Option(p.n,v));}
for(const id of ['customShell','customFrame','customButtons'])el(id).oninput=e=>{s[id]=e.target.value;s.shell='custom';applyShell();save()};el('shell').onchange=e=>{s.shell=e.target.value;applyShell();save()};el('sound').onchange=e=>{s.sound=e.target.checked;TamaEmulator.setSound(s.sound);save()};el('vibrate').onchange=e=>{s.vibrate=e.target.checked;save()};el('options').onclick=()=>el('settings').showModal();el('help').onclick=()=>el('instructions').showModal();applyShell();
function beep(kind='key'){if(s.vibrate&&navigator.vibrate)navigator.vibrate(kind==='attention'?[70,40,70]:15);if(!s.sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();const start=audio.currentTime,seq=kind==='attention'?[900,900,900]:kind==='ok'?[1400,1750]:kind==='bad'?[420]:[1120];seq.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.035,start+i*.16);g.gain.exponentialRampToValueAtTime(.001,start+i*.16+.065);o.connect(g);g.connect(audio.destination);o.start(start+i*.16);o.stop(start+i*.16+.075);});}catch{}}
const ICONS=[
['101011','101011','111011','010011','010011','010011'],
['001000','101010','011100','110110','110110','011100','001000'],
['011110','100001','101101','100001','110011','100001'],
['001100','001100','111111','100001','101101','101101','100001','111111'],
['011111','010001','011111','001100','001100','011110'],
['001100','011110','110011','100001','100101','101011','111111'],
['001100','011110','011110','011110','111111','001100'],
['010010','101101','100001','100001','010010','001100']];
const sprites={
egg:['0001111000','0011111100','0110110110','0101101010','1101111011','1011101101','1110111111','1011111011','0110111110','0011111100','0001111000'],
baby:['00111100','01111110','11111111','11011011','11111111','01100110','00111100'],
maru:['0001111000','0010000100','0100000010','1000000001','1010000101','1000000001','1001001001','0100110010','0010000100','0001111000'],
tamatchi:['00111110000','01000001000','10000000100','10001000100','10000000100','10000100100','01000001110','01111110010','00100100010','00100100010','00110110000'],
kuchitamatchi:['00011110000','00100001000','01010000100','10000000011','10000011101','10000100001','01000111110','00100001000','00011110000','00010010000','00110011000'],
mametchi:['00110001100','01111011110','01111011110','00111111100','01000000010','10000000001','10010001001','10000000001','10001110001','01000000010','00111111100','00110001100','00110001100'],
ginjirotchi:['00011110000','00100001000','01000000100','10010010010','10000000010','10001100010','01000000100','00111111000','00010010000','00110011000'],
maskutchi:['00011110000','00111111000','01111111100','01100110100','01011000100','01000000100','00111111000','00100001000','00100001000','00110011000'],
kuchipatchi:['0001111100','0010000010','0100100010','1000000011','1000011101','1000010001','1000001111','0100000010','0011111100','0010001000','0110011000'],
nyorotchi:['0011100000','0100010000','1001010000','1000010000','0111100000','0010000000','0010111000','0011000100','0000000010','0001111100'],
tarakotchi:['00011111000','00100000100','01010001010','10000000001','10001110001','01000100010','00111111100','00100000100','01100000110'],
dead:['00011000000011000','00100100000100100','01111110001111110','10000101110100001','10000100000100001','01001000000010010','00110000000001100','00001111111100000','00000000000000000','00001111111100000','00010000000010000','00100100100101000','00011111111100000']};
const FONT={'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'3':['111','001','111','001','111'],'4':['101','101','111','001','001'],'5':['111','100','111','001','111'],'6':['111','100','111','101','111'],'7':['111','001','010','010','010'],'8':['111','101','111','101','111'],'9':['111','101','111','001','111'],':':['0','1','0','1','0'],'A':['010','101','111','101','101'],'B':['110','101','110','101','110'],'C':['111','100','100','100','111'],'D':['110','101','101','101','110'],'E':['111','100','110','100','111'],'F':['111','100','110','100','100'],'G':['111','100','101','101','111'],'H':['101','101','111','101','101'],'I':['111','010','010','010','111'],'J':['001','001','001','101','111'],'K':['101','101','110','101','101'],'L':['100','100','100','100','111'],'M':['101','111','111','101','101'],'N':['101','111','111','111','101'],'O':['111','101','101','101','111'],'P':['111','101','111','100','100'],'Q':['111','101','101','111','001'],'R':['110','101','110','101','101'],'S':['111','100','111','001','111'],'T':['111','010','010','010','010'],'U':['101','101','101','101','111'],'V':['101','101','101','101','010'],'W':['101','101','111','111','101'],'X':['101','101','010','101','101'],'Y':['101','101','010','010','010'],'Z':['111','001','010','100','111'],'-':['000','000','111','000','000'],'/':['001','001','010','100','100'],' ':[ '0','0','0','0','0']};
const ink='#30392a',off='#778268';function pix(rows,x,y,k=1,col=ink){ctx.fillStyle=col;rows.forEach((r,j)=>[...r].forEach((p,i)=>{if(p==='1')ctx.fillRect(x+i*k,y+j*k,k,k)}));}
function words(str,x,y,k=1,col=ink){str=String(str).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');for(const ch of str){let r=FONT[ch]||FONT[' '];pix(r,x,y,k,col);x+=(r[0].length+1)*k;}}function center(str,y,k=1){let l=[...String(str)].reduce((a,ch)=>a+((FONT[ch]?.[0].length||1)+1)*k,0);words(str,Math.round((64-l+k)/2),y,k)}
function heart(x,y,filled){pix(filled?['11011','11111','11111','01110','00100']:['11011','10101','10001','01010','00100'],x,y,2);}
// Vintage LCD motion uses discrete frames, not smooth transforms.
const EGG_FRAMES=[
['0001111000','0011111100','0110110110','0101101010','1101111011','1011101101','1110111111','1011111011','0110111110','0011111100','0001111000'],
['0000111000','0001111100','0011011110','0111110110','0101111011','1101011111','1111110111','1011011110','0111111100','0011111000','0001110000'],
['0001110000','0011111000','0110111100','1111101010','1011111110','1111011101','1011111111','0111101101','0011111110','0001111100','0000111000']];
const FOOD_FRAMES={meal:[['1111111','1000001','1011101','1000001','1000001','1111111'],['0000000','0000111','0000101','0011101','0010001','0011111'],['0000000','0000000','0000000','0000011','0000011','0000011']],snack:[['1100011','1111111','0111110','1111111','1100011'],['0000011','0011111','0011110','0011111','0000011'],['0000000','0000011','0000010','0000011','0000000']]};
function spriteAt(form,x,y,flip=false,scale=2){let spr=sprites[form]||sprites.maru;if(flip)spr=spr.map(r=>[...r].reverse().join(''));pix(spr,x,y,scale);}
function petSprite(x=0,y=0,flip=false,form=s.form){const spr=sprites[form]||sprites[s.stage]||sprites.maru,w=spr[0].length;pix(flip?spr.map(r=>[...r].reverse().join('')):spr,Math.round((64-w*2)/2)+x,Math.round(32-spr.length)+y,2);}
function eggMotion(frame,cracked=false){frame=frame%3;let rows=EGG_FRAMES[frame];if(cracked)rows=rows.map((r,j)=>j===4?'1100010011':j===5?'1011101101':r);pix(rows,22,21+(frame===1?-1:0),2);}
function animate(type,duration,extra={}){animation={type,start:Date.now(),duration,...extra};}
function drawAnimation(now){if(!animation)return false;const {type,start,duration,oldForm,ok}=animation,elapsed=now-start,f=Math.floor(elapsed/240);if(elapsed>=duration){animation=null;return false;}
 if(type==='hatch'){if(elapsed<1200){eggMotion(f,true);if(f%2===0){pix(['100','010','001'],11,24);pix(['001','010','100'],48,24);}}else petSprite(0,f%2?-2:0,false,'baby');}
 else if(type==='evolve'){if(f%2===0)petSprite(0,0,false,oldForm);else if(elapsed>1000)petSprite(0,0);else {pix(['00100','01110','11111','01110','00100'],29,26,2);}}
 else if(type==='meal'||type==='snack'){if(!ok)petSprite(f%2?-3:3,0,f%2===1);else{const frames=FOOD_FRAMES[type],part=Math.min(2,Math.floor(elapsed/500));if(elapsed<1600){petSprite(9,f%2?1:0,true);pix(frames[part],6,34,2);}else{petSprite(9,-1,true);pix(['010','111','010'],47,17,1);}}}
 else if(type==='clean'){petSprite(0,0);const x=60-Math.min(64,Math.floor(elapsed/20));for(let j=16;j<48;j+=4){ctx.fillStyle=ink;ctx.fillRect(Math.max(0,x+(j%8?2:0)),j,Math.min(12,64-Math.max(0,x)),2);} }
 else if(type==='medicine'){petSprite(5,0,f%2===1);if(ok&&f%2===0)pix(['000011','000110','001100','011000','110000','100000'],8,19,2);}
 else if(type==='discipline'){petSprite(f%2?-2:2,0,f%2===1);if(ok)pix(['101','010','101'],49,18,2);}
 else if(type==='win'||type==='loss'){petSprite(0,f%2&&type==='win'?-3:0,f%2===1);if(type==='win')pix(['11011','11111','01110','00100'],46,18,1);else pix(['10001','01010','00100','01010','10001'],48,18,1);}
 else return false;return true;}
function background(){
 ctx.fillStyle='#b8b894';ctx.fillRect(-2,0,68,64);
 ctx.fillStyle='#d2c68d';ctx.fillRect(-2,0,68,15);ctx.fillRect(-2,49,68,15);
 for(let y=16;y<48;y+=8)for(let x=0;x<64;x+=8){ctx.fillStyle=(((x+y)/8)&1)?'#a5b4ac':'#bfa6a3';ctx.fillRect(x,y,8,8);}
 for(let i=0;i<4;i++){const heart=['11011','11111','11111','01110','00100'];const star=['10001','01010','11111','01010','10001'];pix(i%2?heart:star,4+i*15,4,2,i%2?'#a1aaa0':'#bca09c');pix(i%2?star:heart,4+i*15,51,2,i%2?'#bca09c':'#a1aaa0')}
}
let lastCanvasFrame=null;
function sameCanvasFrame(a,b){
 if(!a||!b||a.hash!==TamaEmulator.hash||a.dots.length!==b.dots?.length||a.icons.length!==b.icons?.length)return false;
 return a.dots.every((v,i)=>v===b.dots[i])&&a.icons.every((v,i)=>v===b.icons[i]);
}
function renderHardware(data){
 data=TamaP2English.present(TamaLCD.presentIdle(data,TamaEmulator.hash),TamaEmulator.hash);
 if(data?.model==='mini'||TamaEmulator.model==='Mini Pets 8 en 1'){
  lastCanvasFrame=null;TamaLCD.render(null,false);
  if(MiniLCD.render(data,true))return;
  ctx.clearRect(-2,0,68,64);ctx.fillStyle='#b8b894';ctx.fillRect(-2,0,68,64);
  ctx.fillStyle='#30392a';ctx.font='5px system-ui';ctx.textAlign='center';ctx.fillText('CARGAR SVG',32,31);ctx.fillText('EN AJUSTES',32,38);ctx.textAlign='start';return;
 }
 MiniLCD.render(null,false);
 if(window.TamaLCD?.render(data,true)){lastCanvasFrame=null;return;}
 if(sameCanvasFrame(lastCanvasFrame,data))return;
 lastCanvasFrame=data?.dots&&data?.icons?{hash:TamaEmulator.hash,dots:data.dots,icons:data.icons}:null;
 ctx.clearRect(-2,0,68,64);background();
 for(let y=0;y<16;y++)for(let x=0;x<32;x++){ctx.fillStyle=data?.dots?.[y*32+x]?ink:'#77826825';ctx.fillRect(x*2,16+y*2,2,2);}
 ICONS.forEach((p,i)=>{const x=5+i%4*15,y=i<4?3:53;pix(p,x,y,1,data?.icons?.[i]?ink:off);});
 cv.setAttribute('aria-label','Pantalla LCD del firmware original, matriz de 32 por 16 píxeles.');}
function render(){if(TamaEmulator.active){renderHardware(TamaEmulator.frame);return;}lastCanvasFrame=null;window.TamaLCD?.render(null,false);MiniLCD.render(null,false);ctx.clearRect(-2,0,68,64);background();
ICONS.forEach((p,i)=>{const x=5+i%4*15,y=i<4?3:53;pix(p,x,y,1,sel===i||i===7&&s.attention?ink:off);if(sel===i){ctx.fillStyle=ink;ctx.fillRect(x-2,y+9,10,1)}});
if(view==='clock'||view==='setclock'){const d=C.clock(s,Date.now()),hh=view==='setclock'?clockHour:d.getHours(),mm=view==='setclock'?clockMin:d.getMinutes();center(view==='setclock'?'SET':'TIME',18);center(String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'),29,2);if(view==='setclock')center('A H B M C OK',43);}
else if(view==='food'||view==='light'){center(view==='food'?'FOOD':'LIGHT',16);const a=view==='food'?['MEAL','SNACK']:['ON','OFF'];words((opt===0?' >':'  ')+a[0],14,27);words((opt===1?' >':'  ')+a[1],14,36);ctx.fillStyle=ink;ctx.fillRect(12,27+opt*9,2,5);}
else if(view==='health'){const labels=['AGE','WEIGHT','DISCIPLINE','HUNGRY','HAPPY'];center(labels[health],16);if(health===0||health===1){center(String(health===0?s.age:s.weight).padStart(2,'0')+(health===0?' YR':' G'),30,2);}else if(health===2){ctx.strokeStyle=ink;ctx.strokeRect(8,29,48,9);ctx.fillStyle=ink;ctx.fillRect(10,31,44*s.discipline/100,5);center(s.discipline+'',43);}else for(let i=0;i<4;i++)heart(4+i*15,29,i<(health===3?s.hunger:s.happy));}
else if(view==='game'){center('GAME '+(round+1)+'/5',15);petSprite();if(feedback){center(feedback,43);}else {words('L',6,32,2);words('R',52,32,2);center('GUESS',46);}}
else if(s.stage==='dead'){petSprite(0,-1);center('AGE '+s.age,46);}
else if(s.asleep&&!s.light){ctx.fillStyle='#657053';ctx.fillRect(1,13,62,38);words('ZZZ',25,27,2,'#30392a');}
else if(!drawAnimation(Date.now())){const t=Date.now();if(s.stage==='egg'){eggMotion(Math.floor(t/520));}else if(s.asleep){petSprite(0,5);words(Math.floor(t/650)%2?'ZZ':'Z',48,17);}else{const i=Math.floor(t/560)%8,x=[-12,-8,-4,0,4,8,4,0][i];petSprite(x,i%2?1:0,i>=5);}if(s.poop)pix(['00100','01110','00100','01110','11111'],52,41,1);if(s.sick)pix(['01110','11011','11111','01110','01010'],53,17,1);}
if(Date.now()<until&&view==='pet'&&feedback)center(feedback,46);
cv.setAttribute('aria-label','Pantalla LCD: '+s.stage+', hambre '+s.hunger+' de 4, felicidad '+s.happy+' de 4'+(s.attention?', necesita atención':'')+'. '+(view==='pet'?'':view));}
function result(ok,kind){feedback=kind?'':ok?'OK':'NO';until=Date.now()+1000;if(kind)animate(kind,kind==='meal'||kind==='snack'?2000:1300,{ok});beep(ok?'ok':'bad');view='pet';sel=-1;}
function confirmOption(){const a=['meal','snack'];if(view==='food')result(C.action(s,a[opt]),a[opt]);else if(view==='light'){if(s.light!==(opt===0))C.action(s,'light');result(true)}}
function gameGuess(d){if(feedback)return;const correct=d===dir;wins+=correct;feedback=correct?'WIN':'MISS';beep(correct?'ok':'bad');setTimeout(()=>{if(view!=='game')return;round++;feedback='';if(round===5){result(C.action(s,wins>=3?'win':'loss'),wins>=3?'win':'loss');}else dir=Math.random()<.5?0:1;render();save()},700)}
function key(k){C.tick(s);beep();if(animation&&Date.now()-animation.start<animation.duration){if(k==='C')animation=null;render();return;}if(view==='setclock'){if(k==='A')clockHour=(clockHour+1)%24;else if(k==='B')clockMin=(clockMin+1)%60;else {const now=new Date(),target=new Date(now);target.setHours(clockHour,clockMin,now.getSeconds(),now.getMilliseconds());C.resume(s,Date.now(),target-now);view='clock';}}
else if(view==='clock'){if(k!=='A')view='pet';}
else if(view==='food'||view==='light'){if(k==='A')opt=1-opt;else if(k==='B')confirmOption();else {view='pet';sel=-1}}
else if(view==='health'){if(k==='C'){view='pet';sel=-1}else health=(health+1)%5;}
else if(view==='game'){if(k==='C'){view='pet';feedback='';sel=-1}else gameGuess(k==='A'?0:1);}
else if(s.stage==='dead'){if(k==='B'){view='clock';}}
else if(k==='A'){sel=(sel+1)%7;}
else if(k==='C'){sel=-1;}
else if(k==='B'){if(sel===-1)view='clock';else if(s.stage==='egg'){sel=-1;}else if(sel===0){view='food';opt=0}else if(sel===1){view='light';opt=s.light?0:1}else if(sel===2){if(s.asleep||s.attention==='discipline')result(false);else {view='game';round=wins=0;feedback='';dir=Math.random()<.5?0:1}}else if(sel===3)result(C.action(s,'medicine'),'medicine');else if(sel===4)result(C.action(s,'clean'),'clean');else if(sel===5){view='health';health=0}else if(sel===6)result(C.action(s,'discipline'),'discipline');}
render();save();}
function combo(){if(s.stage==='dead'){const p=s;animation=null;s=C.initial(Date.now(),p);for(const n of ['customShell','customFrame','customButtons'])s[n]=p[n];view='pet';sel=-1;feedback='';lastAttention=null;}else if(view==='clock'){let now=C.clock(s,Date.now());clockHour=now.getHours();clockMin=now.getMinutes();C.pause(s,Date.now());view='setclock';}else if(view==='pet'){s.sound=!s.sound;TamaEmulator.setSound(s.sound);feedback=s.sound?'SOUND':'MUTE';until=Date.now()+1100;applyShell();}render();save();}
const held=new Set();let timer=0,combined=false;function down(k){if(held.has(k)||(TamaEmulator.active&&!TamaEmulator.ready))return;held.add(k);document.querySelector('[data-key='+k+']').classList.add('pressed');if(TamaEmulator.active){TamaLCD.bypassIdle();TamaEmulator.button(k,true);if(s.vibrate&&navigator.vibrate)navigator.vibrate(15);return;}if(held.has('A')&&held.has('C')){clearTimeout(timer);combined=true;combo();}else if(k==='B')key(k);else {clearTimeout(timer);timer=setTimeout(()=>{if(!combined){key(k);combined=true}},280)}}
function up(k){document.querySelector('[data-key='+k+']')?.classList.remove('pressed');if(!held.has(k))return;held.delete(k);if(TamaEmulator.active){TamaLCD.bypassIdle();TamaEmulator.button(k,false);return;}if(k!=='B'&&!combined){clearTimeout(timer);key(k);combined=true;}if(!held.size)combined=false;}
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();down(k);try{b.setPointerCapture(e.pointerId)}catch{}});b.addEventListener('pointerup',e=>{e.preventDefault();up(k)});b.addEventListener('pointercancel',()=>up(k));b.addEventListener('lostpointercapture',()=>up(k));b.addEventListener('click',e=>{if(e.detail===0){if(TamaEmulator.active){TamaLCD.bypassIdle();TamaEmulator.button(k,true);setTimeout(()=>TamaEmulator.button(k,false),110)}else key(k)}});}
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;const k=e.key.toUpperCase();if(['A','B','C'].includes(k)&&!e.repeat){e.preventDefault();down(k)}});document.addEventListener('keyup',e=>{const k=e.key.toUpperCase();if(['A','B','C'].includes(k)){e.preventDefault();up(k)}});
window.addEventListener('blur',()=>{for(const k of [...held])up(k)});document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const k of [...held])up(k)});
function advance(){if(TamaEmulator.active)return;const before=s.stage,oldForm=s.form;C.tick(s);if(before!==s.stage&&view==='pet'&&s.stage!=='dead')animate(before==='egg'?'hatch':'evolve',2300,{oldForm});if(s.attention!==lastAttention&&s.attention){beep('attention');el('status').textContent='Tu mascota necesita atención.';}lastAttention=s.attention;render();save();}
// Preserve the simulation's save file and maintain the original engine's independent state.
function syncEngineUI(active=TamaEmulator.active){el('modeSim').setAttribute('aria-pressed',String(!active));el('modeRom').setAttribute('aria-pressed',String(active));el('engineBadge').textContent=active?'Emulación '+(TamaEmulator.model||'original')+' · firmware local':'Simulación no oficial · Gen1';}
TamaEmulator.configure({status:t=>{if(el('firmwareStatus').textContent!==t)el('firmwareStatus').textContent=t},frame:renderHardware,change:active=>{TamaLCD.resetIdle();clearTimeout(timer);combined=false;for(const k of held)document.querySelector('[data-key='+k+']')?.classList.remove('pressed');held.clear();syncEngineUI(active);render()},error:t=>{el('firmwareStatus').textContent=t;if(!el('settings').open)el('settings').showModal()},ready:()=>{el('modelSelect').value=TamaEmulator.hash;syncEngineUI();applyShell();save()}});
TamaEmulator.setSound(s.sound);
el('modeSim').onclick=()=>{TamaEmulator.setMode('simulation');el('firmwareStatus').textContent='Simulación activa. El estado de la ROM se conserva por separado.';};
el('modeRom').onclick=()=>{el('romDetails').open=true;if(TamaEmulator.hasRom){TamaEmulator.setMode('emulator')}else{el('firmwareStatus').textContent='Selecciona tu fichero ROM autorizado para activar la emulación.';el('romFile').focus()}};
el('loadRom').onclick=async()=>{const file=el('romFile').files?.[0];if(!file){el('firmwareStatus').textContent='Selecciona primero un archivo ROM.';return;}el('loadRom').disabled=true;try{await TamaEmulator.load(file,el('rememberRom').checked)}catch(e){el('firmwareStatus').textContent=e.message;}finally{el('loadRom').disabled=false}};
el('resetRom').onclick=()=>{if(confirm('¿Reiniciar la mascota del modo actual?')){if(TamaEmulator.active)TamaEmulator.reset();else{let p=s;s=C.initial(Date.now(),p);for(const n of ['customShell','customFrame','customButtons'])s[n]=p[n];view='pet';sel=-1;animation=null;feedback='';render();save()}}};
el('forgetRom').onclick=()=>{if(confirm('¿Quitar la ROM y su progreso emulado de este dispositivo? Tu mascota de simulación no se borrará.'))TamaEmulator.forget()};
syncEngineUI();TamaP2English.init(()=>renderHardware(TamaEmulator.frame));TamaLCD.init({bundled:false});MiniLCD.init({bundled:false});el('modelStart').onclick=async()=>{el('modelStart').disabled=true;try{await TamaEmulator.switchModel(el('modelSelect').value)}catch(e){el('firmwareStatus').textContent=e.message;el('romDetails').open=true;el('romFile').focus()}finally{el('modelStart').disabled=false}};window.addEventListener('tama-lcd-cleared',()=>renderHardware(TamaEmulator.frame));TamaEmulator.auto();
setInterval(advance,1000);setInterval(()=>{if(!document.hidden)render()},160);document.addEventListener('visibilitychange',()=>{if(!document.hidden)advance()});advance();
let promptEvent=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;el('install').hidden=false});
el('install').onclick=async()=>{if(promptEvent){await promptEvent.prompt();promptEvent=null;el('install').hidden=true}else el('instructions').showModal()};
window.addEventListener('appinstalled',()=>{el('install').hidden=true});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
