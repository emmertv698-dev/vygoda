/* Межевой сыск — логика дела I. */
(function(){
'use strict';
const C = window.CASE1, A = window.ART, PAL = A.PAL;
const $ = s => document.querySelector(s);
const stage = $('#stage');
let scale = 1;
function fit(){ scale = Math.min(innerWidth/1280, innerHeight/720); stage.style.transform = `translate(-50%,-50%) scale(${scale})`; }
addEventListener('resize', fit); fit();
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const dist = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
const STEP = 0.75;            // метров в шаге
const DIFFS = {
  easy:   {name:'Ученик', real:600, labels:true,  roseFixed:true,  roseCheck:true,  marks:true},
  normal: {name:'Писарь', real:480, labels:false, roseFixed:false, roseCheck:true,  marks:true},
  hard:   {name:'Мастер', real:360, labels:false, roseFixed:false, roseCheck:false, marks:false}
};
const RUMB = ['С','СВ','В','ЮВ','Ю','ЮЗ','З','СЗ'];
let S = null;

/* ===================== звук ===================== */
const AU = {ctx:null, on:true, started:false};
function ac(){ if(!AU.ctx){ try{ AU.ctx = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } return AU.ctx; }
function tone(f,dur,type,vol,delay){ const a=ac(); if(!a||!AU.on) return; const o=a.createOscillator(), g=a.createGain(); o.type=type||'sine'; o.frequency.value=f;
  const t=a.currentTime+(delay||0); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol||.2,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t+dur+.05); }
function noise(dur,vol,freq,q){ const a=ac(); if(!a||!AU.on) return; const n=Math.floor(a.sampleRate*dur), b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n); const s=a.createBufferSource(); s.buffer=b; const f=a.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=q||1;
  const g=a.createGain(); g.gain.value=vol; s.connect(f).connect(g).connect(a.destination); s.start(); }
const sfx = {
  quill(){ noise(.1,.22,4200,2); setTimeout(()=>noise(.16,.18,3600,2),100); },
  page(){ noise(.22,.16,1800,.7); },
  stake(){ tone(85,.3,'sine',.5); noise(.1,.35,380,.8); },
  rope(){ noise(.35,.1,900,.5); },
  coin(){ tone(1900,.18,'triangle',.12); tone(2500,.25,'triangle',.08,.07); },
  seal(){ tone(60,.45,'sine',.6); noise(.2,.5,250,.7); },
  bell(){ [660,990,1650].forEach((f,i)=>tone(f,2-i*.5,'sine',.13/(i+1))); },
  step(){ noise(.08,.18,180,1); setTimeout(()=>noise(.08,.16,170,1),300); }
};
function flute(f){ const a=ac(); if(!a||!AU.on) return; const o=a.createOscillator(), g=a.createGain(), v=a.createOscillator(), vg=a.createGain();
  o.type='triangle'; o.frequency.value=f; v.frequency.value=5.2; vg.gain.value=f*.006; v.connect(vg).connect(o.frequency);
  const t=a.currentTime; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.045,t+.09); g.gain.linearRampToValueAtTime(.03,t+.5); g.gain.linearRampToValueAtTime(0,t+.95);
  o.connect(g).connect(a.destination); o.start(t); v.start(t); o.stop(t+1); v.stop(t+1); }
function startMusic(){
  const a = ac(); if(!a || AU.started) return; AU.started = true;
  const g = a.createGain(); g.gain.value = .035; g.connect(a.destination); AU.drone = g;
  [73.42,110,146.83].forEach(f=>{ const o=a.createOscillator(); o.type='sawtooth'; o.frequency.value=f; const lp=a.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=420; o.connect(lp).connect(g); o.start(); });
  const sc = [293.66,329.63,349.23,392,440,493.88,523.25,587.33]; let i = 4;   // ре дорийский
  setInterval(()=>{ if(!AU.on || Math.random()<.4) return; i = clamp(i+Math.round(Math.random()*4-2),0,7); flute(sc[i]); }, 820);
}
$('#mus').onclick = () => { AU.on = !AU.on; if(AU.drone) AU.drone.gain.value = AU.on ? .035 : 0; $('#mus').classList.toggle('dim', !AU.on); };

/* ===================== общее ===================== */
function show(id){ document.querySelectorAll('.sc').forEach(s => s.classList.toggle('on', s.id===id)); }
let toastT;
function toast(t){ const el=$('#toast'); el.innerHTML=t; el.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('on'),2800); }
function rich(t){ return t.replace(/\{(\w+)\|([^}]+)\}/g, (m,id,tx) => `<span class="w${S && S.words.has(id)?' got':''}" data-w="${id}">${tx}</span>`); }
function bindWords(root){ root.querySelectorAll('.w').forEach(el => el.onclick = e => { e.stopPropagation(); takeWord(el.dataset.w, el); }); }
function takeWord(id, el){
  if(S.words.has(id)){ toast('Это слово уже в суме'); return; }
  S.words.add(id); document.querySelectorAll(`.w[data-w="${id}"]`).forEach(x => x.classList.add('got'));
  sfx.quill(); if(el) flyWord(id, el); else toast(`В суму: «${C.words[id].t}»`); updHud();
}
function flyWord(id, el){
  const r = el.getBoundingClientRect(); const tgt = [...document.querySelectorAll('.hWords')].find(x => x.offsetParent) ;
  const chip = document.createElement('div'); chip.className='fly'; chip.textContent = C.words[id].t;
  chip.style.left = r.left+'px'; chip.style.top = r.top+'px'; chip.style.fontSize = (17*scale)+'px';
  document.body.appendChild(chip);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    const t = tgt ? tgt.getBoundingClientRect() : {left:innerWidth-80, top:20};
    chip.style.left = t.left+'px'; chip.style.top = t.top+'px'; chip.style.opacity = '.2'; chip.style.transform='scale(.6)';
  }));
  setTimeout(()=>chip.remove(), 800);
}
function updHud(){
  document.querySelectorAll('.hCoins').forEach(e => e.textContent = `Кошель: ${S.coins} ш. (лекарю нужно ${C.medicine})`);
  document.querySelectorAll('.hWords').forEach(e => e.textContent = `Сума: ${S.words.size} сл.`);
  const w = weight(); const wn = $('#wNum'); if(wn){ wn.textContent = w; $('#wbar i').style.width = Math.min(100, w/8*100)+'%'; }
}
function weight(){ let w = 0; S.clues.forEach(c => w += C.clues[c].w); return w; }
function addClue(id){ if(S.clues.has(id)) return; S.clues.add(id); toast(`Улика: ${C.clues[id].t} <b>+${C.clues[id].w}</b>`); sfx.quill(); updHud(); }

/* ---- диалог ---- */
let dlgNext = null;
function say(who, text, choices){
  return new Promise(res => {
    const d = $('#dlg'); d.classList.remove('on'); void d.offsetWidth; d.classList.add('on'); d.classList.toggle('narr', !who);
    $('#dlgWho').textContent = who || ''; const tx = $('#dlgTxt'); tx.innerHTML = rich(text); bindWords(tx);
    const ch = $('#dlgCh'); ch.innerHTML = '';
    const close = () => { d.classList.remove('on'); dlgNext = null; ch.innerHTML = ''; };
    if(choices && choices.length){
      $('#dlgNext').style.display = 'none'; dlgNext = null;
      choices.forEach((c,i) => { const b = document.createElement('button'); b.className='ch'; b.innerHTML = c;
        b.onclick = e => { e.stopPropagation(); close(); res(i); }; ch.appendChild(b); });
    } else { $('#dlgNext').style.display = ''; dlgNext = () => { close(); res(-1); }; }
  });
}
$('#dlg').onclick = e => { if(e.target.closest('.w,.ch')) return; if(dlgNext) dlgNext(); };
addEventListener('keydown', e => {
  if((e.key===' '||e.key==='Enter') && dlgNext){ e.preventDefault(); dlgNext(); }
  if(e.key==='Escape'){ ['#ovDoc','#ovBank'].forEach(s => $(s).classList.remove('on')); $('#picker').style.display='none'; }
});
async function busy(fn){ if(S.busy) return; S.busy = true; try{ await fn(); } finally { S.busy = false; } }

/* ===================== бордюры и титул ===================== */
$('#bTop').innerHTML = A.border(1280, 40, 0);
$('#bBot').innerHTML = A.border(1280, 40, 2);
$('#logoSvg').innerHTML =
  A.tree(70,140,1.1,{old:true}) + A.tree(930,140,1.1) +
  A.figure({x:150,y:140,s:1.05,tunic:PAL.woad,hem:PAL.mus,legs:PAL.red,hair:'#6a4a2a',pose:'stake',staff:false}) + A.stake(186,140,1.3) +
  A.figure({x:850,y:140,s:1.05,tunic:PAL.red,hem:PAL.woad,legs:PAL.woad,hair:'#3a2a1e',shaved:true,pose:'point',flip:true}) +
  `<path d="M186 122 Q500 150 812 122" stroke="${PAL.mus}" stroke-width="4" fill="none"/><path d="M186 122 Q500 150 812 122" stroke="${PAL.ink}" stroke-width="1" stroke-dasharray="3 3" fill="none"/>` +
  A.inscription('Межевой сыск', 500, 92, 76);
document.querySelectorAll('.diffs .btn').forEach(b => b.onclick = () => start(b.dataset.d));

function newState(d){
  return {diff:d, D:DIFFS[d], words:new Set(), clues:new Set(), asked:new Set(), seated:'ulf', met:new Set(), table:new Set(['book']),
    read:new Set(), coins:C.startCoins, bribe:null, drunk:0, oath:false, sheep:0, night:null, stakes:[], rose:0, roseLocked:false,
    time:C.field.time[0], closed:null, attempts:0, sealed:new Set(), fill:{}, verdict:null, busy:false, seen:new Set(),
    spots:C.spots.map(s => Object.assign({}, s)), events:{}, hugoMead:false};
}
function start(d){
  S = newState(d); document.body.className = d; ac(); startMusic(); updHud(); intro();
}

/* ===================== интро: гобелен едет влево ===================== */
const INTRO = [
  {cap:'Здесь некто везёт камень ночью',
   t:'Комптон, Беркшир. Лето 1086 года. Ночью по полю скрипит телега. Кто-то везёт межевой камень.'},
  {cap:'Здесь король Вильгельм велит описать всю Англию',
   t:'Двадцать лет назад нормандский герцог Вильгельм взял английскую корону. Теперь он велит описать каждую гайду земли, каждый плуг и каждую свинью. Споры о межах решают королевские писари.'},
  {cap:'Здесь писарь покидает сестру и едет в Комптон',
   t:'Вы — один из этих писарей. Дома, в Уоллингфорде, осталась сестра Эдит: у неё лихорадка. Лекарь просит 4 шиллинга, а в кошеле у вас всего один.'}
];
function drawIntro(){
  let g = A.grass(3840, 60, 260, 3).replace(/<path d="M(\d+) (\d+)/g, (m,x,y)=>`<path d="M${x} ${+y+410}`);
  // сцена 1: ночь
  g += `<rect x="0" y="0" width="1280" height="470" fill="${PAL.woad}" opacity=".10"/>`;
  g += A.inscription(INTRO[0].cap, 640, 52, 34);
  g += A.moon(1080,120,30) + A.star(200,110,7)+A.star(320,80,5)+A.star(900,90,6)+A.star(980,170,4)+A.star(540,120,4);
  g += A.tree(110,430,1.6,{old:true}) + A.tree(1180,430,1.4);
  g += A.cart(640,430,1.7,true);
  g += A.figure({x:830,y:430,s:1.9,tunic:PAL.woad,hem:PAL.mus,legs:PAL.ink,hood:PAL.ink,pose:'pull'});
  g += A.figure({x:930,y:430,s:1.9,tunic:PAL.woad,hem:PAL.red,legs:PAL.ink,hood:PAL.ink,pose:'stand',torch:true});
  g += A.figure({x:430,y:430,s:1.9,tunic:PAL.brown,hem:PAL.mus,legs:PAL.ink,hood:PAL.ink,pose:'hold',flip:true});
  // сцена 2: король
  g += `<g transform="translate(1280 0)">` + A.inscription(INTRO[1].cap, 640, 52, 30);
  g += A.arch(330,430,190,300) + A.arch(545,430,190,300) + A.arch(760,430,190,300);
  g += A.throne(640,430,2.2) + A.figure({x:640,y:400,s:1.9,tunic:PAL.red,hem:PAL.mus,legs:PAL.woad,hair:'#6a4a2a',beard:true,crown:true,pose:'point',cloak:PAL.woad});
  g += A.figure({x:380,y:430,s:1.7,tunic:PAL.sage,hem:PAL.mus,legs:PAL.red,tonsure:true,hair:'#6a4a2a',pose:'hold',scroll:true,robe:true});
  g += A.figure({x:900,y:430,s:1.7,tunic:PAL.grey,hem:PAL.woad,legs:PAL.woad,helmet:true,mail:true,pose:'stand',sword:true,flip:true});
  g += A.figure({x:1060,y:430,s:1.6,tunic:PAL.mus,hem:PAL.red,legs:PAL.sage,hair:'#3a2a1e',shaved:true,pose:'hold',scroll:true,flip:true});
  g += A.tree(140,430,1.3) + `</g>`;
  // сцена 3: сестра и дорога
  g += `<g transform="translate(2560 0)">` + A.inscription(INTRO[2].cap, 640, 52, 28);
  g += A.arch(80,430,320,330) + A.bed(240,430,1.6);
  g += A.figure({x:200,y:388,s:1.2,tunic:PAL.white,hem:PAL.red,legs:PAL.white,veil:PAL.red,pose:'stand'}).replace('<g transform="translate(200 388) scale(1.2 1.2)">','<g transform="translate(304 386) rotate(-90) scale(1.2 1.2)">');
  g += A.tree(520,430,1.4) + A.figure({x:700,y:430,s:1.9,tunic:PAL.woad,hem:PAL.mus,legs:PAL.red,hair:'#6a4a2a',pose:'stand',staff:true});
  g += `<path d="M740 425 Q900 400 1100 420" stroke="${PAL.mus}" stroke-width="5" stroke-dasharray="10 6" fill="none"/>`;
  g += A.chapel(1080,430,1.6) + A.hut(1210,430,1.6) + `</g>`;
  $('#introStrip').innerHTML = g;
}
async function intro(){
  show('scIntro'); drawIntro(); let i = 0;
  const showI = () => { $('#introStrip').style.transform = `translateX(${-1280*i}px)`; $('#introText').textContent = INTRO[i].t; sfx.page(); };
  showI();
  await new Promise(res => {
    $('#introNext').onclick = () => { if(i < INTRO.length-1){ i++; showI(); } else res(); };
    $('#introSkip').onclick = res;
  });
  deskStart();
}

/* ===================== стол писаря ===================== */
function deskSvg(mode){
  let g = '';
  const cap = mode==='verdict' ? 'Здесь писарь выносит приговор' : (S.seated==='ulf' ? 'Здесь Ульф просит правды' : 'Здесь Гуго кладёт бумагу шерифа');
  g += A.inscription(cap, 640, 40, 28);
  for(let i=0;i<4;i++) g += A.arch(250+i*195, 400, 180, 320);
  g += `<path class="st" d="M40 60 L190 60 L190 330 Q115 350 40 330Z" fill="${A.F(PAL.red)}"/><path class="st" d="M1090 60 L1240 60 L1240 330 Q1165 350 1090 330Z" fill="${A.F(PAL.woad)}"/>` + A.tree(115,300,1.2) + A.tree(1165,300,1.2,{leaf:PAL.mus});
  const look = id => Object.assign({}, C.people[id].look);
  if(mode==='verdict'){
    g += A.figure(Object.assign(look('ulf'),{x:430,y:470,s:2.4,pose:'plea',long:true}));
    g += A.figure(Object.assign(look('hugo'),{x:850,y:470,s:2.4,pose:'stand',flip:true}));
  } else {
    const other = S.seated==='ulf' ? 'hugo' : 'ulf';
    if(S.met.has(other)) g += A.figure(Object.assign(look(other),{x: other==='hugo'?1050:230, y:400, s:1.6, pose:'stand', flip: other==='hugo', long: other==='ulf'}));
    g += A.figure(Object.assign(look(S.seated),{x:640,y:478,s:2.6,pose: S.seated==='ulf'?'plea':'point',long:S.seated==='ulf',flip:S.seated==='hugo'}));
  }
  // стол
  g += `<path class="st" d="M0 398 L1280 398 L1280 640 L0 640Z" fill="${A.F(PAL.brown,8)}"/>`;
  g += `<path d="M0 398 L1280 398" stroke="${PAL.mus}" stroke-width="6"/><path d="M0 470 H1280 M0 545 H1280" stroke="${PAL.ink}" stroke-width="1" stroke-dasharray="6 3" opacity=".4"/>`;
  // предметы
  g += `<g class="item${S.read.has('book')?'':' new'}" data-it="book"><path class="st" d="M70 432 L230 424 L236 520 L74 528Z" fill="${A.F(PAL.red)}"/><path class="st" d="M150 428 L154 524" fill="none"/><rect x="140" y="465" width="24" height="14" fill="${PAL.mus}" stroke="${PAL.ink}"/><text x="152" y="550" text-anchor="middle" font-family="Forum,serif" font-size="17" fill="${PAL.linen}">книга комиссаров</text></g>`;
  if(S.table.has('charter')) g += `<g class="item${S.read.has('charter')?'':' new'}" data-it="charter"><path class="st" d="M330 420 L500 414 L506 528 L334 532Z" fill="${A.F(PAL.white)}"/>${[0,1,2,3,4,5].map(i=>`<path d="M348 ${440+i*13} H${470-i%2*20}" stroke="${PAL.ink}" stroke-width="1.4" opacity=".55"/>`).join('')}<circle class="st" cx="480" cy="512" r="12" fill="${A.F(PAL.sage)}"/><text x="418" y="556" text-anchor="middle" font-family="Forum,serif" font-size="17" fill="${PAL.linen}">грамота Ульфа</text></g>`;
  if(S.table.has('paper')) g += `<g class="item${S.read.has('paper')?'':' new'}" data-it="paper"><path class="st" d="M760 424 L900 420 L904 516 L762 520Z" fill="${A.F(PAL.white)}"/>${[0,1,2,3].map(i=>`<path d="M776 ${444+i*14} H${880-i%2*24}" stroke="${PAL.ink}" stroke-width="1.4" opacity=".55"/>`).join('')}<circle class="st" cx="884" cy="502" r="12" fill="${A.F(PAL.red)}"/><text x="832" y="546" text-anchor="middle" font-family="Forum,serif" font-size="17" fill="${PAL.linen}">бумага Гуго</text></g>`;
  g += `<g class="item" data-it="purse"><path class="st" d="M996 528 Q982 486 1010 470 Q1004 458 1012 452 L1036 452 Q1044 458 1038 470 Q1066 486 1052 528Z" fill="${A.F(PAL.brown)}"/><path d="M1006 470 Q1024 478 1042 470" stroke="${PAL.mus}" stroke-width="3" fill="none"/>${A.coins(1000,546,Math.min(4,S.coins))}<text x="1024" y="572" text-anchor="middle" font-family="Forum,serif" font-size="17" fill="${PAL.linen}">кошель</text></g>`;
  g += `<path class="st" d="M600 506 Q610 470 640 462 L644 470 Q616 478 610 508Z" fill="${A.F(PAL.mus)}"/><path d="M630 470 L700 420" stroke="${PAL.ink}" stroke-width="2"/><path d="M700 420 Q690 432 676 434 Q684 424 700 420" fill="${PAL.white}" stroke="${PAL.ink}"/>`;
  g += `<g><path class="st" d="M1170 500 L1170 420 L1190 420 L1190 500Z" fill="${A.F(PAL.white)}"/><path class="st" d="M1150 500 L1210 500 L1204 512 L1156 512Z" fill="${A.F(PAL.grey)}"/><path class="flame" d="M1180 416 Q1170 400 1180 380 Q1190 400 1180 416Z" fill="${PAL.mus}" stroke="${PAL.red}" stroke-width="1.5"/><circle cx="1180" cy="400" r="60" fill="${PAL.mus}" opacity=".08"/></g>`;
  $('#deskSvg').innerHTML = g;
  $('#deskSvg').querySelectorAll('.item').forEach(it => it.onclick = () => { if(S.busy) return; const k = it.dataset.it;
    if(k==='purse') toast(`В кошеле ${S.coins} ш. Лекарю для Эдит нужно ${C.medicine}.`); else openDoc(k); });
  $('#bCall').textContent = S.seated==='ulf' ? 'Позвать Гуго' : 'Позвать Ульфа';
}
async function deskStart(){
  show('scDesk'); S.phase = 'desk'; S.met.add('ulf'); deskSvg('audience'); updHud();
  await busy(async () => {
    sfx.step(); await wait(400);
    await say(C.people.ulf.name, C.greet.ulf);
    S.table.add('charter'); sfx.page(); deskSvg('audience');
    await say('', 'Щёлкайте по важным словам в бумагах и в речах — они лягут в суму. Из этих слов вы потом сложите приговор. Книга комиссаров поможет поймать лжеца.');
  });
}
$('#bAsk').onclick = () => busy(async () => {
  if(S.phase==='verdict') return;
  for(;;){
    const qs = C.questions.filter(q => q.who===S.seated && !S.asked.has(q.id));
    if(!qs.length){ await say(C.people[S.seated].name, 'Я всё сказал, писарь.'); return; }
    const i = await say('', `Что спросить у ${S.seated==='ulf'?'Ульфа':'Гуго'}?`, qs.map(q => q.q).concat(['<i>Хватит вопросов</i>']));
    if(i < 0 || i >= qs.length) return;
    S.asked.add(qs[i].id); await say(C.people[S.seated].name, qs[i].a);
  }
});
$('#bCall').onclick = () => busy(async () => {
  if(S.phase==='verdict') return;
  S.seated = S.seated==='ulf' ? 'hugo' : 'ulf'; sfx.step(); deskSvg('audience');
  if(!S.met.has(S.seated)){
    S.met.add(S.seated); deskSvg('audience'); await wait(300);
    await say(C.people[S.seated].name, C.greet[S.seated]);
    if(S.seated==='hugo'){ S.table.add('paper'); sfx.page(); deskSvg('audience'); }
  }
});
$('#bBank').onclick = openBank; $('#bBank2').onclick = openBank;
$('#bGo').onclick = () => busy(async () => {
  if(S.phase==='verdict'){ openScroll(); return; }
  if(!S.read.has('charter')){ toast('Сначала прочтите грамоту Ульфа — по ней мерить межу.'); return; }
  const i = await say('', 'Выехать на межу? Солнце уже клонится к западу. К столу вы вернётесь только с приговором.', ['Выехать на межу','Ещё побыть за столом']);
  if(i===0) fieldStart();
});

/* ---- бумаги ---- */
function openDoc(k){
  const d = C.docs[k]; S.read.add(k); sfx.page();
  const p = $('#docP');
  p.innerHTML = `<button class="btn x" id="docX">✕ Отложить</button><h2>${d.title}</h2>` +
    `<p class="muted">${k==='book'?'Справочник королевских комиссаров, Беркшир':'Пергамент, переложено на простой язык'}</p>` +
    d.lines.map(l => `<p>${rich(l)}</p>`).join('') +
    (d.seal ? `<p style="text-align:right">печать <span class="seal" style="background:${d.seal}"></span></p>` : '') +
    `<div class="tip">Щёлкните по слову, которое пригодится в приговоре: имени, числу, знаку, месту.</div>`;
  bindWords(p); $('#docX').onclick = () => { $('#ovDoc').classList.remove('on'); if(S.phase!=='field') deskSvg(S.phase==='verdict'?'verdict':'audience'); };
  $('#ovDoc').classList.add('on');
}
function openBank(){
  const p = $('#bankP');
  let h = `<button class="btn x" id="bankX">✕ Закрыть</button><h2>Сума слов</h2><p class="muted">Слова, что вы подобрали в бумагах, речах и на меже. Из них складывается приговор.</p>`;
  for(const k in C.kinds){
    const ws = [...S.words].filter(id => C.words[id].k===k);
    h += `<div class="kind">${C.kinds[k]}</div><div class="chips">${ws.length ? ws.map(id=>`<span class="chip">${C.words[id].t}</span>`).join('') : '<span class="chip none">пока ничего</span>'}</div>`;
  }
  h += `<div class="kind">Улики</div><div style="font-size:18px">${S.clues.size ? [...S.clues].map(c=>`${C.clues[c].t} <b>+${C.clues[c].w}</b>`).join('<br>') : '<i>пока нет</i>'}</div>`;
  p.innerHTML = h; $('#bankX').onclick = () => $('#ovBank').classList.remove('on'); $('#ovBank').classList.add('on');
}

/* ===================== межа ===================== */
const F = C.field, TH = F.rot*Math.PI/180, K = 8.4, CX = 465, CY = 330, WX = 1.5, WZ = 0;
const cosT = Math.cos(TH), sinT = Math.sin(TH);
function W2S(p){ const dx=(p[0]-WX)*K, dz=(p[1]-WZ)*K; return [CX + dx*cosT - dz*sinT, CY + dx*sinT + dz*cosT]; }
function S2W(q){ const x=q[0]-CX, y=q[1]-CY; return [WX + (x*cosT + y*sinT)/K, WZ + (-x*sinT + y*cosT)/K]; }
const pstr = arr => arr.map(p => W2S(p).map(v=>v.toFixed(1)).join(',')).join(' ');
function smooth(cp, n){ const out=[]; for(let i=0;i<cp.length-1;i++){ const p0=cp[i-1]||cp[i],p1=cp[i],p2=cp[i+1],p3=cp[i+2]||cp[i+1];
  for(let k=0;k<n;k++){ const t=k/n,t2=t*t,t3=t2*t; out.push([0,1].map(j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3))); } }
  out.push(cp[cp.length-1]); return out; }
const BROOK = smooth(F.brook, 8), ROAD = smooth(F.road, 8);
const SHADOW = [Math.cos(.32), Math.sin(.32)];   // вечерние тени ложатся на восток-юго-восток
function spot(id){ return S.spots.find(s => s.id===id); }
function hhmm(m){ return `${Math.floor(m/60)}:${String(Math.floor(m%60)).padStart(2,'0')}`; }

function mapBase(){
  let g = `<rect width="930" height="640" fill="${PAL.linen}" opacity=".35"/>` + A.grass(930, 640, 520, 11);
  // полосы общинного поля (без точных межей)
  const blocks = [[-24,-6,-4,26,0],[-4,-6,30,10,90],[-4,10,30,28,0],[30,-6,44,14,90]];
  blocks.forEach((b,bi) => {
    const pts = [[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
    g += `<polygon points="${pstr(pts)}" fill="${PAL.mus}" opacity=".10"/>`;
    const n = 26; for(let i=1;i<n;i++){ const t=i/n; let a,b2;
      if(b[4]===0){ a=[b[0]+(b[2]-b[0])*t,b[1]]; b2=[b[0]+(b[2]-b[0])*t,b[3]]; } else { a=[b[0],b[1]+(b[3]-b[1])*t]; b2=[b[2],b[1]+(b[3]-b[1])*t]; }
      const A2=W2S(a), B2=W2S(b2); g += `<path d="M${A2[0].toFixed(1)} ${A2[1].toFixed(1)} L${B2[0].toFixed(1)} ${B2[1].toFixed(1)}" stroke="${PAL.brown}" stroke-width="1.1" stroke-dasharray="5 3" opacity="${bi%2?.32:.24}"/>`; }
  });
  // дорога, ручей
  g += `<polyline points="${pstr(ROAD)}" fill="none" stroke="${PAL.ink}" stroke-width="19" stroke-linecap="round" opacity=".55"/><polyline points="${pstr(ROAD)}" fill="none" stroke="${PAL.mus}" stroke-width="15" stroke-linecap="round" opacity=".6"/>`;
  g += `<polyline points="${pstr(ROAD)}" fill="none" stroke="${PAL.brown}" stroke-width="1.2" stroke-dasharray="3 9" />`;
  g += `<polyline points="${pstr(BROOK)}" fill="none" stroke="${PAL.ink}" stroke-width="25" stroke-linecap="round"/><polyline points="${pstr(BROOK)}" fill="none" stroke="${A.F(PAL.woad,20)}" stroke-width="21" stroke-linecap="round"/>`;
  g += `<polyline points="${pstr(BROOK)}" fill="none" stroke="${PAL.sky}" stroke-width="2" stroke-dasharray="9 7"/>`;
  // мост
  const b = W2S(F.bridge), bb = TH*180/Math.PI + 90;
  g += `<g transform="translate(${b[0]} ${b[1]}) rotate(${bb})"><rect class="st" x="-24" y="-9" width="48" height="18" fill="${A.F(PAL.brown)}"/><path d="M-16 -9 V9 M-6 -9 V9 M4 -9 V9 M14 -9 V9" stroke="${PAL.ink}" stroke-width="1"/></g>`;
  // колея от камня Гуго на восток
  for(const off of [-.7,.7]){ const a=W2S([C.field.stoneNow[0]+1,C.field.stoneNow[1]+off]), c=W2S([15.2,C.field.stoneNow[1]+off]);
    g += `<path d="M${a[0]} ${a[1]} L${c[0]} ${c[1]}" stroke="${PAL.brown}" stroke-width="2.4" stroke-dasharray="4 3" opacity=".75"/>`; }
  return g;
}
function shadowOf(p, len, wid){ const s=W2S(p), e=W2S([p[0]+SHADOW[0]*len, p[1]+SHADOW[1]*len]);
  const ang = Math.atan2(e[1]-s[1], e[0]-s[0])*180/Math.PI, L = Math.hypot(e[0]-s[0], e[1]-s[1]);
  return `<ellipse cx="${(s[0]+e[0])/2}" cy="${(s[1]+e[1])/2}" rx="${L/2}" ry="${wid}" transform="rotate(${ang} ${(s[0]+e[0])/2} ${(s[1]+e[1])/2})" fill="${PAL.ink}" opacity=".16"/>`; }
function mapObjects(){
  const items = [];
  const vis = S.spots.filter(s => !s.hidden && (!s.from || S.time >= s.from));
  items.push({y:W2S([-40,24])[1], g: A.hut(W2S([-40,24])[0], W2S([-40,24])[1], 1.1) + A.hut(W2S([-46,16])[0], W2S([-46,16])[1], 1)});
  [[-30,18],[44,4],[-20,-20],[40,-30],[6,30]].forEach(p => { const s=W2S(p); items.push({y:s[1], g: shadowOf(p,9,7) + A.tree(s[0], s[1], .62)}); });
  vis.forEach(sp => {
    const s = W2S(sp.p); let g = '';
    switch(sp.kind){
      case 'oak':   g = shadowOf(sp.p,10,9) + A.tree(s[0], s[1], .85, {old:true}); break;
      case 'oak2':  g = shadowOf(sp.p,8,7) + A.tree(s[0], s[1], .7); break;
      case 'willow':g = shadowOf(sp.p,7,6) + A.tree(s[0], s[1], .95, {willow:true, old:true}); break;
      case 'willow2':g = shadowOf(sp.p,6,5) + A.tree(s[0], s[1], .8, {willow:true}); break;
      case 'stone': g = shadowOf(sp.p,2.6,4) + A.stone(s[0], s[1], 1.1) + `<path d="M${s[0]-14} ${s[1]+3} q14 6 28 0" stroke="${PAL.brown}" stroke-width="3" fill="none"/>`; break;
      case 'pit':   g = `<ellipse cx="${s[0]}" cy="${s[1]}" rx="11" ry="6" fill="${PAL.ink}" opacity=".55"/><ellipse cx="${s[0]}" cy="${s[1]-1}" rx="8" ry="3.6" fill="${A.F(PAL.sage)}" opacity=".7"/>`; break;
      case 'cross': g = shadowOf(sp.p,4,3) + A.crossStone(s[0], s[1], 1); break;
      case 'chapel':g = shadowOf(sp.p,12,14) + A.chapel(s[0], s[1], 1.2); break;
      case 'manor': g = shadowOf(sp.p,12,16) + A.manor(s[0], s[1], 1.05) + A.cart(s[0]+64, s[1]+4, .7); break;
      case 'sheep': g = A.sheep(s[0], s[1], 1.2, true); break;
      case 'npc':   g = npcFig(sp, s); break;
    }
    items.push({y:s[1], g});
  });
  if(S.sheep===2){ const sh=spot('shepherd'); const s=W2S([sh.p[0]+2.5, sh.p[1]+1]); items.push({y:s[1], g:A.sheep(s[0],s[1],1.1,true)}); }
  items.sort((a,b) => a.y-b.y);
  let g = items.map(i => i.g).join('');
  // подписи и метки «?»
  vis.forEach(sp => {
    const s = W2S(sp.p); const seen = S.seen.has(sp.id);
    if(sp.kind==='none') return;
    if(S.D.labels || seen) g += `<text x="${s[0]}" y="${s[1]+18}" text-anchor="middle" font-family="Forum,serif" font-size="14" fill="${PAL.ink}" stroke="${PAL.linen}" stroke-width="3" paint-order="stroke">${sp.label}</text>`;
    if(S.D.marks && !seen) g += `<g><circle cx="${s[0]+14}" cy="${s[1]-44}" r="9" fill="${PAL.mus}" stroke="${PAL.ink}" stroke-width="1.5"/><text x="${s[0]+14}" y="${s[1]-39}" text-anchor="middle" font-size="13" font-weight="700" fill="${PAL.ink}">?</text></g>`;
  });
  return g;
}
function npcFig(sp, s){
  const L = {
    shep:   {tunic:PAL.brown,hem:PAL.sage,legs:PAL.sage,hair:'#d8d0c0',beard:'#d8d0c0',hood:PAL.sage,pose:'stand',staff:true},
    priest: {tunic:PAL.ink,hem:PAL.red,legs:PAL.ink,hair:'#d8d0c0',beard:'#d8d0c0',tonsure:true,robe:true,pose:'hold'},
    hugo:   Object.assign({}, C.people.hugo.look, {pose:'point',flip:true})
  }[sp.npc];
  const mark = (sp.npc==='shep' && S.sheep===2) ? `<text x="${s[0]}" y="${s[1]-64}" text-anchor="middle" font-size="22" fill="${PAL.red}" font-weight="700">!</text>` : '';
  return `<ellipse cx="${s[0]}" cy="${s[1]}" rx="12" ry="4" fill="${PAL.ink}" opacity=".2"/>` + A.figure(Object.assign({x:s[0], y:s[1], s:.52}, L)) + mark;
}
function ropeLayer(){
  const st = S.stakes; let g = '';
  if(st.length > 1 || (S.closed && st.length)){
    const pts = st.map(s => s.p); if(S.closed) pts.push(st[0].p);
    g += `<polyline points="${pstr(pts)}" fill="none" stroke="${PAL.ink}" stroke-width="5" stroke-linejoin="round"/><polyline points="${pstr(pts)}" fill="none" stroke="${PAL.mus}" stroke-width="3" stroke-linejoin="round"/>`;
    for(let i=1;i<pts.length;i++) g += knots(pts[i-1], pts[i]);
    for(let i=1;i<st.length;i++){ const a=W2S(st[i-1].p), b=W2S(st[i].p); g += label((a[0]+b[0])/2, (a[1]+b[1])/2 - 8, `${st[i].dir} · ${st[i].n}`); }
  }
  st.forEach((s,i) => { const q = W2S(s.p); g += A.stake(q[0], q[1], 1.15, i===0?PAL.red:PAL.white); });
  if(st.length && !S.closed){ const q = W2S(st[st.length-1].p); g += `<circle cx="${q[0]}" cy="${q[1]-6}" r="20" fill="none" stroke="${PAL.red}" stroke-width="2" stroke-dasharray="4 4" class="pulse"><animate attributeName="r" values="16;24;16" dur="1.6s" repeatCount="indefinite"/></circle>`; }
  return g;
}
function knots(a, b){ const n = Math.floor(dist(a,b)/STEP/10 + 1e-6); let g = '';
  for(let k=1;k<=n;k++){ const t = k*10*STEP/dist(a,b); if(t>1.0001) break; const q = W2S([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]); g += `<circle cx="${q[0]}" cy="${q[1]}" r="3.6" fill="${PAL.red}" stroke="${PAL.ink}" stroke-width="1"/>`; }
  return g; }
function label(x,y,t){ return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Forum,serif" font-size="15" fill="${PAL.ink}" stroke="${PAL.linen}" stroke-width="4" paint-order="stroke">${t}</text>`; }
function roseSvg(){
  const lk = S.roseLocked;
  let g = `<g id="rose" transform="translate(84 92) rotate(${S.rose})" style="cursor:${lk?'default':'grab'}">`;
  g += `<circle r="58" fill="${PAL.linen}" fill-opacity=".9" stroke="${lk?PAL.mus:PAL.ink}" stroke-width="${lk?4:2}"/>`;
  for(let i=0;i<8;i++){ const L = i%2?34:50, c = i===0?PAL.red:(i%2?PAL.sage:PAL.woad);
    g += `<path d="M0 0 L${-5} ${-L*.35} L0 ${-L} L5 ${-L*.35}Z" transform="rotate(${i*45})" fill="${c}" stroke="${PAL.ink}" stroke-width="1"/>`; }
  const lbl = [['С',0],['В',90],['Ю',180],['З',270]];
  lbl.forEach(([t,a]) => { const r=46, x=Math.sin(a*Math.PI/180)*r, y=-Math.cos(a*Math.PI/180)*r;
    g += `<text x="${x}" y="${y+5}" text-anchor="middle" font-family="Forum,serif" font-size="15" fill="${PAL.ink}" stroke="${PAL.linen}" stroke-width="3" paint-order="stroke" transform="rotate(${-S.rose} ${x} ${y})">${t}</text>`; });
  g += `<path d="M58 -6 L58 6 M53 0 L63 0" stroke="${PAL.red}" stroke-width="2.4" transform="rotate(0)"/>`;
  g += `</g>`;
  if(!lk) g += `<text x="84" y="170" text-anchor="middle" font-size="13" font-style="italic" fill="${PAL.ink}">поверните розу</text>`;
  return g;
}
function nightLayer(){
  const t = S.time; let o = 0; if(t > 1130) o = Math.min(.58, (t-1130)/70*.58);
  let g = `<rect width="930" height="640" fill="#1c2440" opacity="${o.toFixed(3)}" pointer-events="none"/>`;
  if(S.events.torches){ const s = W2S(C.field.stoneNow);
    g += `<circle cx="${s[0]}" cy="${s[1]}" r="90" fill="url(#torchGlow)" pointer-events="none"/>`;
    g += A.figure({x:s[0]-26,y:s[1]+6,s:.55,tunic:PAL.woad,hem:PAL.mus,legs:PAL.ink,shaved:true,hair:'#3a2a1e',pose:'pull'}) + A.figure({x:s[0]+24,y:s[1]+8,s:.55,tunic:PAL.woad,hem:PAL.red,legs:PAL.ink,shaved:true,hair:'#3a2a1e',pose:'stand',torch:true}) + A.cart(s[0]+70,s[1]+10,.6); }
  return g;
}
function drawMap(){
  const m = $('#map');
  m.innerHTML = `<defs><radialGradient id="torchGlow"><stop offset="0" stop-color="#ffcf6a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient></defs>` +
    `<g id="mBase">${mapBase()}</g><g id="mObj">${mapObjects()}</g><g id="mRope">${ropeLayer()}</g><g id="mPrev"></g><g id="mNight">${nightLayer()}</g><g id="mRose">${roseSvg()}</g>`;
  m.classList.toggle('drunk', S.drunk > 0);
}
function redraw(part){
  if(part==='rope'){ $('#mRope').innerHTML = ropeLayer(); return; }
  $('#mObj').innerHTML = mapObjects(); $('#mRope').innerHTML = ropeLayer(); $('#mNight').innerHTML = nightLayer(); $('#mRose').innerHTML = roseSvg();
  $('#map').classList.toggle('drunk', S.drunk > 0);
}
function sidePanel(){
  const li = F.legs.map((l,i) => { const done = S.stakes.length-1 > i || (S.closed && i===F.legs.length-1);
    const cur = !S.closed && S.stakes.length && S.stakes.length-1 === i; return `<li class="${done?'done':''} ${cur?'cur':''}">${l.t}</li>`; }).join('');
  $('#legs').innerHTML = (S.stakes.length ? '' : `<li class="cur">Найдите старый дуб из грамоты и вбейте у него первую вешку</li>`) + li;
  const rb = $('#roseBox');
  if(S.roseLocked) rb.innerHTML = `<span style="font-size:15px">Роза ветров закреплена.${S.D.roseCheck?'':' <i>Верно ли — узнаете по меже.</i>'}</span>`;
  else rb.innerHTML = `<div style="font-size:15px;margin-bottom:6px">Компаса нет. Поверните розу так, чтобы «В» смотрела на восток: алтарь часовни и вечерние тени подскажут.</div><button class="btn" id="bRose">Закрепить розу</button>`;
  const br = $('#bRose'); if(br) br.onclick = lockRose;
  updHud(); sunDial();
}
function sunDial(){
  const [t0,t1] = F.time, f = clamp((S.time-t0)/(t1-t0),0,1);
  const ang = Math.PI*(.15+.85*f), x = 48 - Math.cos(ang)*40, y = 48 - Math.sin(ang)*38;
  $('#sun').innerHTML = `<path d="M6 48 H90" stroke="${PAL.ink}" stroke-width="2"/><path d="M8 48 A40 38 0 0 1 88 48" fill="none" stroke="${PAL.ink}" stroke-width="1" stroke-dasharray="3 3"/>` +
    `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="${f>.85?PAL.red:PAL.mus}" stroke="${PAL.ink}" stroke-width="1.5"/>`;
  const hour = S.time < 1080 ? 'до вечерни' : 'до повечерия';
  $('#tLbl').textContent = `${hhmm(S.time)} · ${hour}`;
  $('#tLeft').textContent = `до темноты ≈ ${Math.max(0, Math.round((t1-S.time)/10)*10)} мин`;
}
function info(html){ const f = $('#finfo'); f.innerHTML = html; bindWords(f); }

async function fieldStart(){
  show('scField'); S.phase = 'field';
  if(S.D.roseFixed){ S.rose = F.rot; S.roseLocked = true; }
  else S.rose = 0;
  drawMap(); sidePanel();
  info('Щёлкайте по деревьям, камням и людям, чтобы осмотреть. Тяните верёвку от последней вешки.');
  await busy(async () => {
    await say('', 'Межа Ульфа. В руках — мерная верёвка с узлом через каждые десять шагов и вязанка вешек.');
    if(!S.roseLocked) await say('', 'Чертёж повёрнут как попало: север здесь не вверху. Компаса в Англии нет. Поверните розу ветров в левом верхнем углу: алтарная апсида часовни смотрит на восток, а вечерние тени ложатся тоже на восток.');
    await say('', 'Потом найдите старый дуб из грамоты, вбейте у него вешку и тяните верёвку от вешки: на сторону света, на нужное число шагов. Ошибётесь — выдернете вешку, но это стоит времени.');
  });
  lastT = performance.now();
}
async function lockRose(){ await busy(async () => {
  let d = ((S.rose - F.rot) % 360 + 540) % 360 - 180;
  if(!S.D.roseCheck){ S.roseLocked = true; sfx.stake(); }
  else if(Math.abs(d) <= 12){ S.rose = F.rot; S.roseLocked = true; sfx.seal(); toast('Верно: алтарь и тени сходятся. Роза закреплена.'); }
  else { S.time += 5; await say('', d > 0 ? 'Не сходится: алтарь часовни смотрит левее вашего «В». Поверните розу против солнца.' : 'Не сходится: тени ложатся правее вашего «В». Поверните розу по солнцу.'); }
  redraw(); sidePanel();
}); }

/* ---- мышь на чертеже ---- */
let drag = null, lastT = 0;
function svgPt(e){ const m = $('#map'); const p = m.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(m.getScreenCTM().inverse()); return [q.x, q.y]; }
$('#map').addEventListener('pointerdown', e => {
  if(!S || S.busy || S.phase!=='field') return;
  const q = svgPt(e); $('#map').setPointerCapture(e.pointerId);
  if(!S.roseLocked && Math.hypot(q[0]-84, q[1]-92) < 64){ drag = {kind:'rose'}; return; }
  if(S.stakes.length && !S.closed){ const last = W2S(S.stakes[S.stakes.length-1].p);
    if(Math.hypot(q[0]-last[0], q[1]-(last[1]-6)) < 26){ drag = {kind:'rope'}; sfx.rope(); return; } }
  drag = {kind:'click', q};
});
$('#map').addEventListener('pointermove', e => {
  if(!drag) return; const q = svgPt(e);
  if(drag.kind==='rose'){ S.rose = Math.atan2(q[0]-84, -(q[1]-92))*180/Math.PI; $('#mRose').innerHTML = roseSvg(); }
  if(drag.kind==='rope'){ const r = ropeTarget(S2W(q)); drag.r = r; $('#mPrev').innerHTML = r ? previewRope(r) : ''; }
});
$('#map').addEventListener('pointerup', e => {
  const d = drag; drag = null; if(!d) return; $('#mPrev').innerHTML = '';
  if(d.kind==='rope' && d.r) commitRope(d.r);
  if(d.kind==='click'){ const q = svgPt(e); if(Math.hypot(q[0]-d.q[0], q[1]-d.q[1]) < 8) clickMap(S2W(q)); }
});
function ropeTarget(w){
  const last = S.stakes[S.stakes.length-1].p, v = [w[0]-last[0], w[1]-last[1]], len = Math.hypot(v[0], v[1]);
  // замкнуть межу на первую вешку
  if(S.stakes.length >= 4 && dist(w, S.stakes[0].p) < 2.2) return {close:true, p:S.stakes[0].p, n:Math.round(dist(last,S.stakes[0].p)/STEP)};
  const n = Math.round(len/STEP); if(n < 1) return null;
  const delta = S.rose - F.rot;                       // насколько ошибочна роза
  const b = Math.atan2(v[0], -v[1])*180/Math.PI;      // истинный пеленг
  const s = Math.round((b - delta)/45)*45;            // румб глазами писаря
  const tb = (s + delta)*Math.PI/180;
  const nn = Math.min(n, 70);
  return {n:nn, dir:RUMB[((s/45)%8+8)%8], p:[last[0] + Math.sin(tb)*nn*STEP, last[1] - Math.cos(tb)*nn*STEP]};
}
function previewRope(r){
  const last = S.stakes[S.stakes.length-1].p, a = W2S(last), b = W2S(r.p);
  return `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${PAL.ink}" stroke-width="5" opacity=".5"/><path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${PAL.mus}" stroke-width="3" stroke-dasharray="6 3"/>` +
    knots(last, r.p) + A.stake(b[0], b[1], 1.15) + label(b[0]+30, b[1]-24, r.close ? 'замкнуть межу' : `${r.dir} · ${r.n} ш.`);
}
async function commitRope(r){ await busy(async () => {
  if(!S.roseLocked){ await say('', 'Сначала закрепите розу ветров: без сторон света верёвку не потянешь.'); return; }
  let p = r.p, n = r.n;
  if(S.drunk > 0 && !r.close){ const j = (Math.random()*2-1)*2.2, a = (Math.random()*2-1)*.14, last = S.stakes[S.stakes.length-1].p;
    const v = [p[0]-last[0], p[1]-last[1]], ca = Math.cos(a), sa = Math.sin(a), f = (n+j)/n;
    p = [last[0] + (v[0]*ca - v[1]*sa)*f, last[1] + (v[0]*sa + v[1]*ca)*f]; n = Math.round(n+j); toast('Мёд путает счёт: верёвка легла кривовато…'); }
  sfx.stake(); S.time += 3 + n*.12;
  if(r.close){ S.closed = evaluate(); redraw(); sidePanel(); await closedTalk(); return; }
  const prev = S.stakes[S.stakes.length-1];
  S.stakes.push({p, n, dir:r.dir}); redraw('rope'); sidePanel();
  // ямка под вешкой
  const pit = spot('pit');
  if(dist(p, pit.p) < 1.6){
    if(pit.hidden){ pit.hidden = false; S.seen.add('pit'); addClue('pit'); }
    if(dist(prev.p, spot('oakOld').p) < 1.6 && r.dir==='В' && n===40){
      addClue('measure');
      await say('', 'Вешка в сорока шагах от старого дуба легла прямо на ямку, заложенную свежим дёрном. Камень стоял здесь. До камня Гуго отсюда — {n10|десять шагов}.');
    }
    redraw();
  }
  if(dist(prev.p, pit.p) < 1.6 && dist(p, C.field.stoneNow) < 1.6 && n===10 && !S.words.has('n10')){
    await say('', 'От ямки до камня Гуго ровно {n10|десять шагов}.');
  }
  await events();
}); }
function evaluate(){
  const errs = F.corners.map(c => Math.min(...S.stakes.map(s => dist(s.p, c)))/STEP);
  const avg = errs.reduce((a,b)=>a+b,0)/errs.length;
  const stars = avg <= 2 ? 3 : avg <= 4.5 ? 2 : avg <= 9 ? 1 : 0;
  return {avg, stars, errs};
}
function area(poly){ let a=0; for(let i=0;i<poly.length;i++){ const p=poly[i], q=poly[(i+1)%poly.length]; a += p[0]*q[1]-q[0]*p[1]; } return Math.abs(a/2); }
async function closedTalk(){
  const c = S.closed, st = '★'.repeat(c.stars) + '☆'.repeat(3-c.stars);
  const full = area(F.corners), cut = 7.5*22.5;      // Гуго сдвинул восточную сторону на 10 шагов
  const msg = c.stars >= 2
    ? `Межа замкнута. ${st} Углы легли в среднем в ${c.avg.toFixed(1).replace('.',',')} шага от верных. По грамоте поле Ульфа — около ${Math.round(full/(STEP*STEP))} квадратных шагов, а камень Гуго отрезает от него ${Math.round(cut/full*100)}%.`
    : `Межа замкнута. ${st} Углы разошлись с грамотой в среднем на ${c.avg.toFixed(1).replace('.',',')} шага. ${S.D.roseCheck ? 'Проверьте, от того ли дуба вы начали и верно ли считали шаги.' : 'Может, и восток вы нашли не там?'} Вешки можно выдернуть и перемерить.`;
  await say('', msg);
}
$('#bUndo').onclick = () => busy(async () => {
  if(S.phase!=='field') return;
  if(S.closed){ S.closed = null; } else if(S.stakes.length){ S.stakes.pop(); } else return;
  S.time += 5; sfx.page(); redraw(); sidePanel(); toast('Вешка выдернута (−5 мин)');
});

async function clickMap(w){ await busy(async () => {
  const vis = S.spots.filter(s => (!s.from || S.time >= s.from) && !(s.hidden && s.id!=='pit'));
  let best = null, bd = 1e9;
  vis.forEach(s => { const d = dist(w, s.p) - s.r; if(d < bd){ bd = d; best = s; } });
  if(S.sheep===2 && dist(w, spot('shepherd').p) < 4){ best = spot('shepherd'); bd = 0; }
  if(!best || bd > .6) return;
  if(best.id==='pit' && best.hidden){ best.hidden = false; addClue('pit'); }
  const first = !S.seen.has(best.id); S.seen.add(best.id); if(first) S.time += 2;
  if(best.kind==='npc'){ await talk(best.npc); }
  else if(best.kind==='sheep'){ if(S.sheep===1){ S.sheep = 2; best.hidden = true; sfx.step(); S.time += 10;
      await say('', 'Овца с синей меткой. Она смотрит на вас, блеет — и послушно идёт следом через мост.'); } }
  else {
    info(`<b>${best.label[0].toUpperCase()+best.label.slice(1)}.</b> ${best.t}`);
    if(best.word && !S.words.has(best.word)) takeWord(best.word);
    if(best.clue) addClue(best.clue);
    if(best.stake && !S.stakes.length){
      const i = await say('', `${best.t} Вбить здесь первую вешку?`, ['Вбить первую вешку здесь','Пока нет']);
      if(i===0){ S.stakes.push({p:best.p.slice(), n:0, dir:''}); sfx.stake(); S.startAt = best.id; }
    }
  }
  redraw(); sidePanel(); await events();
}); }

/* ---- люди на меже ---- */
async function talk(who){
  if(who==='shep'){
    if(S.sheep===0){
      const i = await say('Вульфстан, пастух', 'Писарь? Межу мерить приехал… А у меня беда: овца с синей меткой ушла за ручей, на тот берег, за мост. Старый я бегать. Приведёшь — расскажу, что видел.', ['Поищу вашу овцу','Некогда']);
      if(i===0){ S.sheep = 1; spot('sheep').hidden = false; }
    } else if(S.sheep===1) await say('Вульфстан, пастух', 'Не нашёл ещё? За мостом она, на том берегу, у кустов.');
    else if(S.sheep===2){
      S.sheep = 3; S.time += 5;
      await say('Вульфстан, пастух', 'Вот она, голубушка моя! Слушай же, писарь. Неделю назад, ночью, не спалось мне. Видел: двое парней Гуго волокли камень на телеге, шагов на {n10|десять} к дубу. {sons|Сыновья Гуго}, точно они.');
      addClue('witness');
    } else await say('Вульфстан, пастух', 'Бог тебе в помощь, писарь. Овца моя цела — и ладно.');
  }
  if(who==='priest'){
    if(S.priest){ await say('Отец Эльфвине', 'Запись я тебе показал. Помни клятву, сын мой.'); return; }
    if(S.drunk > 0){ await say('Отец Эльфвине', 'От тебя несёт мёдом, сын мой. Приходи трезвым: приходскую книгу пьяным не показывают.'); return; }
    const i = await say('Отец Эльфвине', 'Приходская книга? Есть в ней запись о меже Ульфа. Но покажу лишь тому, кто поклянётся на мощах святого Кутберта судить по правде.', ['Поклясться на мощах','Не клясться']);
    if(i===0){ S.oath = true; S.priest = true; S.time += 8; sfx.bell();
      await say('Отец Эльфвине', 'Запись лета 1058-го: «От старого дуба до межевого камня — {n40|сорок шагов}». Рукою отца моего, священника Эльфрика.'); addClue('book'); }
  }
  if(who==='hugo'){
    const ch = ['Выпить с Гуго мёду из фляги','Спросить о ночной телеге','Уйти'];
    const i = await say('Гуго', 'Чего тебе, писарь? Мерь, мерь. Камень стоит, где стоял.', ch);
    if(i===0){
      if(S.hugoMead){ await say('Гуго', 'Хватит с тебя, писарь. Шатаешься уже.'); return; }
      S.hugoMead = true; S.drunk = 40; S.time += 6;
      await say('Гуго', 'Вот это по-нашему! …Камень, камень. Да что камень! Парни мои ночью его — тьфу! Ничего я не говорил. Слышишь? Ничего.');
      await say('', 'Он проболтался: {sons|сыновья Гуго}. Но мёд крепкий — счёт шагов теперь поплывёт, а священник пьяного не примет.');
      addClue('hugo');
    } else if(i===1) await say('Гуго', 'Телега? Мало ли телег в Комптоне. Иди мерь, писарь, пока светло.');
  }
}
async function events(){
  if(S.phase!=='field') return;
  const E = S.events;
  if(!E.vesper && S.time >= 1080){ E.vesper = true; sfx.bell(); toast('Звонят к вечерне. Отец Эльфвине вернулся в часовню.'); redraw(); }
  if(!E.hugoIn && S.time >= 1050){ E.hugoIn = true; toast('К камню вышел Гуго.'); redraw(); }
  if(!E.bribe && weight() >= 3 && S.time >= 1050){
    E.bribe = true;
    const i = await say('Гуго', 'Слушай, писарь. Ты, я вижу, малый толковый. Пять шиллингов — и камень стоит, где стоит. У тебя ведь сестра хворает, а?', ['Взять серебро','Отказаться']);
    if(i===0){ S.bribe = true; S.coins += C.bribe; sfx.coin(); toast(`+${C.bribe} ш. Серебро тяжёлое.`); }
    else { S.bribe = false; await say('Гуго', 'Пожалеешь, писарь.'); }
    updHud();
  }
  if(!E.night && S.time >= 1150){
    E.night = true;
    if(S.bribe){ await say('', 'Темнеет. У камня тихо: этой ночью сыновьям Гуго незачем выходить.'); }
    else {
      E.torches = true; redraw();
      const i = await say('', 'Темнеет. У камня Гуго — огни факелов. Двое с лопатами и телегой подкапывают камень.', ['Затаиться и смотреть (−15 мин)','Окликнуть их','Не вмешиваться']);
      if(i===0){ S.night = 'watch'; S.time += 15; await say('', 'Вы лежите в траве. Факел освещает лица: это {sons|сыновья Гуго}. Они хотят утащить камень ещё дальше, пока писарь не намерил.'); addClue('caught'); }
      else if(i===1){ S.night = 'shout'; await say('', 'Вы кричите — парни бросают лопату и убегают к манору. Лиц вы не разглядели.'); addClue('shovel'); }
      else S.night = 'none';
      E.torches = false; redraw();
    }
  }
  if(!E.dusk && S.time >= 1180){ E.dusk = true; toast('Почти стемнело. Скоро повечерие.'); }
  if(S.time >= F.time[1] && S.phase==='field'){ await say('', 'Солнце село. Звонят к повечерию. Мерить больше нельзя — пора к столу.'); verdictStart(); }
}
$('#bBack').onclick = () => busy(async () => {
  if(S.phase!=='field') return;
  const i = await say('', S.closed ? 'Вернуться к столу и вынести приговор?' : 'Межа не замкнута. Всё равно вернуться к столу?', ['К столу','Ещё побыть на меже']);
  if(i===0) verdictStart();
});
function tick(t){
  const dt = Math.min(.25, (t-lastT)/1000); lastT = t;
  if(S && S.phase==='field' && !S.busy && !drag){
    const before = S.time; S.time += dt*(F.time[1]-F.time[0])/S.D.real;
    if(S.drunk > 0){ S.drunk = Math.max(0, S.drunk - (S.time-before)); if(S.drunk===0){ $('#map').classList.remove('drunk'); toast('Хмель выветрился.'); } }
    if(Math.floor(S.time) !== Math.floor(before)){ sunDial(); $('#mNight').innerHTML = nightLayer(); busy(events); }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(t => { lastT = t; tick(t); });

/* ===================== приговор ===================== */
function verdictStart(){
  S.phase = 'verdict'; show('scDesk'); deskSvg('verdict');
  $('#bAsk').style.display = 'none'; $('#bCall').style.display = 'none'; $('#bGo').textContent = 'Свиток приговора ▸';
  openScroll();
}
function blankText(b, val){ if(!val) return '______'; const w = C.words[val]; return b.f ? (w[b.f] || w.t) : w.t; }
function openScroll(){
  const p = $('#scrollP');
  let h = `<button class="btn x" id="scrX">Свернуть</button><h2>Приговор по делу о меже Ульфа</h2>` +
    `<p class="muted">Заполните пропуски словами из сумы. Часть свитка скрепляется печатью, только когда в ней все слова верны.</p>`;
  C.scroll.forEach(gr => {
    const sealed = S.sealed.has(gr.id); let bi = 0;
    h += `<div class="grp${sealed?' sealed':''}" data-g="${gr.id}"><h4>${gr.title}</h4>` + gr.parts.map(pt => {
      if(typeof pt === 'string') return pt; const key = gr.id+':'+(bi++); const v = S.fill[key];
      return `<button class="blank${v?'':' empty'}" data-key="${key}" data-k="${pt.k}">${blankText(pt, v)}</button>`; }).join('') +
      (sealed ? `<div class="stamp">ВЕРНО<br>✠</div>` : '') + `</div>`;
  });
  h += `<div class="kind" style="margin-top:6px">Решение</div>` + C.verdicts.map(v => `<label class="vopt${S.verdict===v.id?' sel':''}" data-v="${v.id}"><input type="radio" name="vd" ${S.verdict===v.id?'checked':''}> ${v.t}<small>${v.s}</small></label>`).join('');
  h += `<p style="margin-top:14px"><button class="btn" id="scCheck">Проверить свиток</button> <button class="btn main" id="scGo">Огласить приговор</button><span id="smsg"></span></p>`;
  h += `<div class="tip">Не хватает слов? Сверните свиток: бумаги на столе и сума всё ещё под рукой.</div>`;
  p.innerHTML = h; $('#ovScroll').classList.add('on');
  $('#scrX').onclick = () => { $('#ovScroll').classList.remove('on'); $('#picker').style.display = 'none'; };
  p.querySelectorAll('.blank').forEach(b => b.onclick = e => { if(b.closest('.sealed')) return; e.stopPropagation(); pick(b); });
  p.querySelectorAll('.vopt').forEach(l => l.onclick = () => { S.verdict = l.dataset.v; p.querySelectorAll('.vopt').forEach(x => x.classList.toggle('sel', x===l)); });
  $('#scCheck').onclick = checkScroll; $('#scGo').onclick = proclaim;
}
function pick(btn){
  const k = btn.dataset.k, pk = $('#picker');
  const ws = [...S.words].filter(id => C.words[id].k===k);
  pk.innerHTML = `<div class="kind" style="margin-top:0">${C.kinds[k]}</div><div class="chips">` +
    (ws.length ? ws.map(id => `<button class="chip" data-id="${id}">${C.words[id].t}</button>`).join('') : '<span class="chip none">в суме нет таких слов</span>') +
    `<button class="chip" data-id="" style="opacity:.6">очистить</button></div>`;
  const br = btn.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  pk.style.left = Math.min(820, (br.left-sr.left)/scale) + 'px'; pk.style.top = ((br.bottom-sr.top)/scale + 6) + 'px'; pk.style.display = 'block';
  pk.querySelectorAll('button.chip').forEach(c => c.onclick = e => { e.stopPropagation(); const id = c.dataset.id;
    if(id) S.fill[btn.dataset.key] = id; else delete S.fill[btn.dataset.key]; pk.style.display = 'none'; sfx.quill(); openScroll(); });
}
$('#ovScroll').addEventListener('click', e => { if(!e.target.closest('#picker')) $('#picker').style.display = 'none'; });
function groupState(gr){ let bi = 0, wrong = 0, empty = 0;
  gr.parts.forEach(pt => { if(typeof pt === 'string') return; const v = S.fill[gr.id+':'+(bi++)]; if(!v) empty++; else if(v !== pt.a) wrong++; });
  return {wrong, empty}; }
async function checkScroll(){
  S.attempts++; const msgs = []; let newSeal = false;
  for(const gr of C.scroll){
    if(S.sealed.has(gr.id)) continue; const st = groupState(gr);
    if(st.empty) msgs.push(`«${gr.title}»: есть пустые места.`);
    else if(st.wrong === 0){ S.sealed.add(gr.id); newSeal = true; if(gr.id==='paper') S.clues.add('forged'); }
    else if(st.wrong === 1) msgs.push(`«${gr.title}»: неверно одно слово.`);
    else msgs.push(`«${gr.title}»: не сходится.`);
  }
  if(newSeal) sfx.seal(); else sfx.page();
  openScroll(); $('#smsg').textContent = msgs.join(' ') || 'Все части скреплены печатью!';
}
async function proclaim(){
  if(!S.verdict){ $('#smsg').textContent = 'Выберите решение.'; return; }
  if(S.sealed.size < C.scroll.length){
    $('#ovScroll').classList.remove('on');
    const i = await say('', 'Не все части свитка скреплены печатью. Такой приговор могут оспорить у шерифа. Всё равно огласить?', ['Огласить','Ещё поработать над свитком']);
    if(i!==0){ openScroll(); return; }
  }
  $('#ovScroll').classList.remove('on'); sfx.seal(); finish();
}

/* ===================== итог: ваш кусок гобелена ===================== */
function finish(){
  S.phase = 'end';
  const right = S.verdict === 'restore', sealedAll = S.sealed.size === C.scroll.length, w = weight();
  const upheld = right && sealedAll && w >= 4, irrefutable = upheld && w >= 6;
  const stars = S.closed ? S.closed.stars : 0;
  if(right){ S.coins += upheld ? C.fee : 1; S.coins += 1; }
  const medicine = S.coins >= C.medicine;
  let rank, epi;
  if(right && S.bribe){ rank = 'Двойная игра'; epi = 'Вы взяли серебро Гуго — и всё равно рассудили по правде. Гуго побелел. Такое в манорах не прощают: теперь у сэра Робера есть к вам счёт.'; }
  else if(right && irrefutable && stars === 3){ rank = 'Мастер-межевик'; epi = 'Межа вымерена до шага, доводы неопровержимы. Камень вернут на ямку в сорока шагах от дуба. Ульф плачет и целует вам руку, Гуго уходит молча.'; }
  else if(upheld){ rank = 'Правда устояла'; epi = 'Камень вернут на место, указанное в грамоте короля Эдуарда. Гуго грозится пойти к шерифу, но с такими доводами ему там нечего делать.'; }
  else if(right){ rank = 'Угадал, но не доказал'; epi = 'Решение верное, да доводы тонки. Гуго дойдёт до шерифа, и, может, камень снова поедет к дубу.'; }
  else if(S.verdict === 'split'){ rank = 'Соломоново решение'; epi = 'Вы поделили полосу пополам. В Комптоне тихо, но Ульф лишился половины своего поля, а Гуго получил то, что украл.'; }
  else if(S.bribe){ rank = 'Продажный писарь'; epi = 'Камень остался, где его поставили сыновья Гуго. Серебро звенит в кошеле. Ульф смотрит вам вслед, пока вы не скрываетесь за холмом.'; }
  else if(sealedAll){ rank = 'Знал и промолчал'; epi = 'Свиток доказывает подлог — а приговор оставил камень Гуго. Комиссары прочтут это и спросят, почему.'; }
  else { rank = 'Обманутый писарь'; epi = 'Бумага шерифа показалась вам надёжной. Камень остался у дуба, а Гуго смеётся в усы.'; }
  const oathBroken = S.oath && !right;
  const thread = S.sealed.has('paper');

  // панели гобелена
  const P = [];
  P.push({cap:'Здесь Ульф и Гуго спорят о камне', g: A.figure(Object.assign({}, C.people.ulf.look, {x:60,y:230,s:1.25,pose:'plea',long:true})) + A.stone(105,230,1.6) + A.figure(Object.assign({}, C.people.hugo.look, {x:150,y:230,s:1.25,pose:'point',flip:true}))});
  P.push({cap: S.closed ? `Здесь писарь мерит поле ${'★'.repeat(stars)}` : 'Здесь писарь не домерил межу', g: A.tree(30,230,.8,{old:true}) + A.figure({x:100,y:230,s:1.25,tunic:PAL.woad,hem:PAL.mus,legs:PAL.red,hair:'#6a4a2a',pose:'pull'}) + `<path d="M130 136 Q160 200 186 222" stroke="${PAL.mus}" stroke-width="3" fill="none"/>` + A.stake(186,230,1.4)});
  if(S.night==='watch') P.push({cap:'Здесь сыновья Гуго пойманы ночью', g: A.moon(170,90,14) + A.figure({x:60,y:230,s:1.2,tunic:PAL.woad,hem:PAL.mus,legs:PAL.ink,shaved:true,hair:'#3a2a1e',pose:'pull'}) + A.stone(105,230,1.4) + A.figure({x:150,y:230,s:1.2,tunic:PAL.woad,hem:PAL.red,legs:PAL.ink,shaved:true,hair:'#3a2a1e',pose:'stand',torch:true,flip:true})});
  else if(S.bribe) P.push({cap:'Здесь писарь берёт серебро', g: A.figure({x:70,y:230,s:1.25,tunic:PAL.woad,hem:PAL.mus,legs:PAL.red,hair:'#6a4a2a',pose:'hold'}) + A.coins(96,170,3) + A.figure(Object.assign({}, C.people.hugo.look, {x:150,y:230,s:1.25,pose:'hold',flip:true}))});
  else if(S.sheep===3) P.push({cap:'Здесь пастух обретает овцу', g: A.figure({x:70,y:230,s:1.25,tunic:PAL.brown,hem:PAL.sage,legs:PAL.sage,hair:'#d8d0c0',beard:'#d8d0c0',hood:PAL.sage,staff:true}) + A.sheep(140,230,1.8,true)});
  else if(S.hugoMead) P.push({cap:'Здесь писарь пьёт с Гуго', g: A.figure({x:70,y:230,s:1.25,tunic:PAL.woad,hem:PAL.mus,legs:PAL.red,hair:'#6a4a2a',pose:'hold',cup:true}) + A.figure(Object.assign({}, C.people.hugo.look, {x:150,y:230,s:1.25,pose:'hold',flip:true}))});
  else P.push({cap:'Здесь ночь опускается на Комптон', g: A.moon(110,100,20) + A.tree(60,230,.9) + A.tree(160,230,.9,{willow:true})});
  P.push({cap: right ? 'Здесь камень возвращён' : S.verdict==='split' ? 'Здесь полосу делят надвое' : 'Здесь Гуго торжествует',
    g: right ? A.figure({x:70,y:230,s:1.2,tunic:PAL.sage,hem:PAL.mus,legs:PAL.red,hair:'#d8b25a',beard:'mous',long:true,pose:'pull'}) + A.stone(118,230,1.8) + A.tree(168,230,.6,{old:true})
      : A.figure(Object.assign({}, C.people.hugo.look, {x:100,y:230,s:1.3,pose:'raise'})) + A.stone(150,230,1.5)});
  P.push({cap: medicine ? 'Здесь Эдит пьёт лекарство' : 'Здесь Эдит ждёт лекаря', g: A.bed(105,230,1.1) + A.figure({x:60,y:205,s:.8,tunic:PAL.white,hem:PAL.red,legs:PAL.white,veil:PAL.red}).replace('translate(60 205) scale(0.8 0.8)','translate(150 200) rotate(-90) scale(0.8 0.8)') + (medicine ? A.figure({x:170,y:230,s:1.1,tunic:PAL.mus,hem:PAL.woad,legs:PAL.sage,hair:'#888',beard:true,pose:'hold',cup:true,flip:true}) : '')});
  if(thread) P.push({cap:'Здесь вепрь глядит из тени', g: `<rect x="10" y="60" width="200" height="175" fill="${PAL.ink}" opacity=".12"/>` + A.figure({x:105,y:230,s:1.35,tunic:PAL.grey,hem:PAL.red,legs:PAL.ink,helmet:true,mail:true,cloak:PAL.ink,sword:true,pose:'stand'}) + `<text x="168" y="120" font-size="34">🐗</text>`});
  const pw = 1280 / P.length;
  let g = '';
  P.forEach((pn,i) => {
    g += `<g transform="translate(${i*pw} 0)"><rect width="${pw}" height="300" fill="${i%2?'#ebdfc4':'#e6d8b8'}"/>` +
      `<g transform="translate(${(pw-220)/2} 20)">${pn.g}</g>` + `<foreignObject x="6" y="8" width="${pw-12}" height="60"><div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Forum,serif;font-size:15px;letter-spacing:.08em;text-transform:uppercase;text-align:center;color:${PAL.red};line-height:1.15">${pn.cap}</div></foreignObject>` +
      (i ? `<path d="M0 30 V290" stroke="${PAL.ink}" stroke-width="2" stroke-dasharray="5 2"/>` : '') + `</g>`;
  });
  g += `<path d="M0 296 H1280" stroke="${PAL.ink}" stroke-width="2" stroke-dasharray="5 2"/>`;
  $('#endStrip').innerHTML = g;

  const sq = id => S.sealed.has(id) ? '🟩' : '🟥';
  const share = `Межевой сыск · Дело I «Сдвинутый камень» (${S.D.name})\n⚖ ${rank}\n📏 Межа ${S.closed ? '★'.repeat(stars)+'☆'.repeat(3-stars) : 'не замкнута'}${S.closed ? ' · ошибка ' + S.closed.avg.toFixed(1).replace('.',',') + ' шага' : ''}\n🧵 Камень ${sq('stone')} Бумага ${sq('paper')} · проверок: ${S.attempts}\n${thread ? '🐗 нить заговора найдена\n' : ''}🕯 Эдит: ${medicine ? 'лекарство куплено' : 'лекарства нет'}${S.bribe ? '\n🪙 взял серебро' : ''}`;
  $('#endInfo').innerHTML = `<div><h2>${rank}</h2><p>${epi}</p>` +
    `<p>Вес доказательств: <b>${w}</b>${upheld ? (irrefutable ? ' — неопровержимо.' : ' — приговор устоит.') : ' — маловато.'} В кошеле: <b>${S.coins} ш.</b> ${medicine ? 'Лекарь получит своё: Эдит поправится.' : `До лекарства не хватает ${C.medicine - S.coins} ш.`}${oathBroken ? ' <b>Вы нарушили клятву на мощах.</b>' : ''}</p>` +
    `<p>${thread ? '<b>Нить заговора.</b> Перстень с вепрем на бумаге «шерифа» — знак сэра Робера де Борна. Зачем рыцарю подделывать грамоты в чужом маноре? Ответ — в деле II, «Луг аббатства».' : '<i>На бумаге Гуго осталась тайна, которую вы не раскрыли. Присмотритесь к печати в следующий раз.</i>'}</p></div>` +
    `<div><b>Поделиться:</b><textarea id="share" readonly>${share}</textarea><p style="display:flex;gap:16px"><button class="btn main" id="bCopy">Скопировать</button><button class="btn" id="bAgain">Сыграть снова</button></p></div>`;
  $('#bCopy').onclick = () => { const ta = $('#share');
    (navigator.clipboard ? navigator.clipboard.writeText(share) : Promise.reject()).then(() => toast('Скопировано'), () => { ta.select(); try{ document.execCommand('copy'); toast('Скопировано'); }catch(e){ toast('Выделите текст и скопируйте вручную'); } }); };
  $('#bAgain').onclick = () => location.reload();
  show('scEnd'); sfx.bell();
}

/* для автотеста */
window.__mezha = {get S(){ return S; }, W2S, S2W, start};
})();
