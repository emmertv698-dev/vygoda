/* Межевой сыск — рисунки в духе вышивки из Байё (SVG-строки).
   Каждая фигура залита «настилом» (косые нити) и обведена «тамбуром» (пунктир). */
(function(){
const PAL = {ink:'#2c2a35', red:'#a4432c', mus:'#c4952c', sage:'#77874f', woad:'#3d5872',
  linen:'#e9dcc0', skin:'#efe2c6', dk:'#4f5e36', sky:'#8aa2b5', brown:'#7a5a3a', grey:'#8c8778', white:'#f6efdf'};
const made = {};
let defsEl = null;
function defs(){ if(!defsEl) defsEl = document.getElementById('gdefs'); return defsEl; }
/* узор настила для цвета */
function F(c, ang){
  ang = ang || 62;
  const id = 'lw' + c.replace('#','') + ang;
  if(!made[id]){
    made[id] = 1;
    defs().insertAdjacentHTML('beforeend',
      `<pattern id="${id}" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})">`+
      `<rect width="3.2" height="3.2" fill="${c}"/><line x1="0.8" y1="0" x2="0.8" y2="3.2" stroke="#fff" stroke-opacity=".16" stroke-width="1"/>`+
      `<line x1="2.4" y1="0" x2="2.4" y2="3.2" stroke="#000" stroke-opacity=".08" stroke-width=".8"/></pattern>`);
  }
  return `url(#${id})`;
}
const ST = 'class="st"';

/* ---------- человек ---------- */
function figure(o){
  o = Object.assign({x:0,y:0,s:1,tunic:PAL.woad,hem:PAL.mus,legs:PAL.red,hair:'#5a3d22',skin:PAL.skin,pose:'stand',flip:false}, o);
  const t = o.tunic, sk = o.skin;
  let g = `<g transform="translate(${o.x} ${o.y}) scale(${o.flip?-o.s:o.s} ${o.s})">`;
  if(o.robe){ // ряса до пят
    g += `<path ${ST} d="M-13 -88 Q0 -93 13 -88 L20 -2 Q0 2 -20 -2Z" fill="${F(t)}"/>`;
  } else {
    // ноги с обмотками
    g += `<path ${ST} d="M-9 -42 L-3 -42 L-3 -5 L-10 -5Z" fill="${F(o.legs)}"/><path ${ST} d="M3 -42 L9 -42 L10 -5 L3 -5Z" fill="${F(o.legs)}"/>`;
    g += `<path d="M-9 -36 L-3 -30 M-9 -28 L-3 -22 M-9 -20 L-3 -14 M3 -36 L9 -30 M3 -28 L9 -22 M3 -20 L9 -14" stroke="${PAL.ink}" stroke-width="1" opacity=".7"/>`;
    g += `<path ${ST} d="M-12 -5 L-2 -5 L-2 -1 L-14 -1Z M2 -5 L12 -5 L14 -1 L2 -1Z" fill="${PAL.ink}"/>`;
    // туника
    g += `<path ${ST} d="M-13 -88 Q0 -93 13 -88 L18 -40 Q0 -36 -18 -40Z" fill="${F(t)}"/>`;
    g += `<path ${ST} d="M-18 -40 Q0 -36 18 -40 L17.3 -46 Q0 -42 -17.3 -46Z" fill="${F(o.hem)}"/>`;
  }
  g += `<path d="M-14 -64 Q0 -61 14 -64" stroke="${PAL.ink}" stroke-width="1.6" fill="none"/>`;
  if(o.cloak) g += `<path ${ST} d="M-13 -89 Q-2 -92 6 -90 L-4 -84 L-19 -50 L-22 -54Z" fill="${F(o.cloak)}"/>`;
  if(o.mail) g += `<path d="M-12 -84 L12 -84 M-13 -78 L13 -78 M-14 -72 L14 -72 M-15 -58 L15 -58 M-16 -52 L16 -52" stroke="${PAL.ink}" stroke-width=".9" stroke-dasharray="1.5 1.5"/>`;
  // руки по позе
  const arm = (x1,y1,x2,y2,x3,y3) => `<path d="M${x1} ${y1} Q${x2} ${y2} ${x3} ${y3}" stroke="${PAL.ink}" stroke-width="8.5" fill="none" stroke-linecap="round"/>`+
     `<path d="M${x1} ${y1} Q${x2} ${y2} ${x3} ${y3}" stroke="${t}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`+
     `<circle ${ST} cx="${x3}" cy="${y3}" r="3" fill="${sk}"/>`;
  const P = {
    stand:[[-12,-85,-17,-72,-17,-56],[12,-85,17,-72,17,-56]],
    point:[[-12,-85,-17,-72,-17,-56],[12,-85,24,-88,34,-94]],
    hold: [[-12,-85,-16,-74,-7,-68],[12,-85,16,-74,7,-68]],
    pull: [[-12,-85,4,-78,20,-74],[12,-85,22,-82,28,-78]],
    raise:[[-12,-85,-20,-96,-22,-110],[12,-85,20,-96,22,-110]],
    plea: [[-12,-85,-22,-78,-26,-90],[12,-85,22,-78,26,-90]],
    stake:[[-12,-85,-2,-72,4,-62],[12,-85,14,-70,8,-60]]
  }[o.pose] || [];
  P.forEach(a => g += arm(...a));
  // голова
  g += `<path ${ST} d="M-3 -94 L3 -94 L3 -89 L-3 -89Z" fill="${sk}"/>`;
  g += `<ellipse ${ST} cx="0" cy="-103" rx="8.5" ry="10" fill="${sk}"/>`;
  if(o.helmet){ g += `<path ${ST} d="M-9.5 -105 Q0 -124 9.5 -105Z" fill="${F(PAL.grey)}"/><path d="M0 -106 L0 -97" stroke="${PAL.ink}" stroke-width="2"/>`; }
  else if(o.hood){ g += `<path ${ST} d="M-11 -96 Q-12 -118 0 -118 Q12 -118 11 -96 Q8 -112 0 -112 Q-8 -112 -11 -96Z" fill="${F(o.hood)}"/>`; }
  else if(o.veil){ g += `<path ${ST} d="M-11 -88 Q-13 -118 0 -118 Q13 -118 11 -88 Q9 -110 0 -111 Q-9 -110 -11 -88Z" fill="${F(o.veil)}"/>`; }
  else if(o.tonsure){ g += `<path ${ST} d="M-9 -101 Q-10 -110 -6 -112 L-4 -108 L4 -108 L6 -112 Q10 -110 9 -101 Q7 -106 0 -106 Q-7 -106 -9 -101Z" fill="${F(o.hair)}"/>`; }
  else if(o.shaved){ g += `<path ${ST} d="M-8.6 -106 Q-8 -114 0 -114 Q8 -114 8.6 -106 Q4 -109 0 -109 Q-4 -109 -8.6 -106Z" fill="${F(o.hair)}"/>`; }
  else { g += `<path ${ST} d="M-9 -100 Q-11 -117 0 -116 Q11 -117 9 -100 Q8 -110 0 -110 Q-8 -110 -9 -100Z" fill="${F(o.hair)}"/>`;
    if(o.long) g += `<path ${ST} d="M-9 -101 Q-12 -92 -10 -86 L-7 -88 Q-8 -95 -7 -100Z M9 -101 Q12 -92 10 -86 L7 -88 Q8 -95 7 -100Z" fill="${F(o.hair)}"/>`; }
  if(o.crown) g += `<path ${ST} d="M-9 -110 L-9 -120 L-5 -114 L0 -122 L5 -114 L9 -120 L9 -110Z" fill="${F(PAL.mus)}"/>`;
  // лицо: крупные глаза Байё
  g += `<circle cx="-3.4" cy="-104" r="1.3" fill="${PAL.ink}"/><circle cx="3.4" cy="-104" r="1.3" fill="${PAL.ink}"/>`;
  g += `<path d="M-6 -107.5 L-1.6 -107 M1.6 -107 L6 -107.5 M0 -103 L-.8 -99 L.8 -99" stroke="${PAL.ink}" stroke-width=".9" fill="none"/>`;
  if(o.beard==='mous') g += `<path d="M-5 -96.5 Q0 -99 5 -96.5 L6 -94 Q0 -97 -6 -94Z" fill="${o.hair}" stroke="${PAL.ink}" stroke-width=".7"/>`;
  else if(o.beard) g += `<path ${ST} d="M-8 -101 Q-8 -88 0 -86 Q8 -88 8 -101 Q4 -95 0 -95 Q-4 -95 -8 -101Z" fill="${F(o.beard===true?o.hair:o.beard)}"/>`;
  else g += `<path d="M-2.4 -96.6 L2.4 -96.6" stroke="${PAL.ink}" stroke-width=".9"/>`;
  // предметы
  if(o.staff) g += `<path d="M20 -100 L20 0" stroke="${PAL.ink}" stroke-width="4.5"/><path d="M20 -100 L20 0" stroke="${PAL.brown}" stroke-width="2.4"/>`;
  if(o.torch) g += `<path d="M24 -96 L30 -112" stroke="${PAL.ink}" stroke-width="3.5"/><path ${ST} d="M30 -112 Q24 -122 31 -132 Q38 -122 32 -112Z" fill="${F(PAL.mus)}"/><path d="M30 -116 Q28 -122 31 -127 Q33 -121 31 -116Z" fill="${PAL.red}"/>`;
  if(o.scroll) g += `<path ${ST} d="M-10 -73 L10 -73 L10 -63 L-10 -63Z" fill="${F(PAL.white)}"/>`;
  if(o.sword) g += `<path d="M-16 -60 L-26 -14" stroke="${PAL.ink}" stroke-width="3"/><path d="M-20 -56 L-12 -60" stroke="${PAL.ink}" stroke-width="3"/>`;
  if(o.cup) g += `<path ${ST} d="M27 -98 L37 -98 L35 -86 L29 -86Z" fill="${F(PAL.brown)}"/>`;
  g += `</g>`;
  return g;
}

/* ---------- дерево Байё: стебель с завитками и листовыми лопастями ---------- */
function tree(x,y,s,o){
  o = o || {};
  const leaf = o.leaf || PAL.sage, leaf2 = o.leaf2 || PAL.dk;
  let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
  if(o.willow){
    g += `<path ${ST} d="M-4 0 Q-3 -20 -6 -34 L6 -34 Q3 -20 4 0Z" fill="${F(PAL.brown)}"/>`;
    for(let i=-4;i<=4;i++){ g += `<path d="M${i*3} -36 Q${i*7} -48 ${i*9} -22" stroke="${PAL.ink}" stroke-width="3.6" fill="none"/><path d="M${i*3} -36 Q${i*7} -48 ${i*9} -22" stroke="${i%2?leaf:leaf2}" stroke-width="2" fill="none"/>`; }
    if(o.old) g += `<ellipse cx="0" cy="-16" rx="2.4" ry="4" fill="${PAL.ink}"/>`;
  } else {
    const w = o.old ? 6 : 3.5;
    g += `<path ${ST} d="M-${w} 0 Q-${w*.6} -24 -${w*.5} -40 L${w*.5} -40 Q${w*.6} -24 ${w} 0Z" fill="${F(PAL.brown)}"/>`;
    // завитки
    g += `<path d="M0 -26 C-12 -30 -22 -42 -14 -52 C-8 -58 -2 -50 -8 -46" stroke="${PAL.ink}" stroke-width="3.8" fill="none"/><path d="M0 -26 C-12 -30 -22 -42 -14 -52 C-8 -58 -2 -50 -8 -46" stroke="${PAL.brown}" stroke-width="2" fill="none"/>`;
    g += `<path d="M0 -30 C12 -34 22 -46 14 -56 C8 -62 2 -54 8 -50" stroke="${PAL.ink}" stroke-width="3.8" fill="none"/><path d="M0 -30 C12 -34 22 -46 14 -56 C8 -62 2 -54 8 -50" stroke="${PAL.brown}" stroke-width="2" fill="none"/>`;
    // лопасти
    const lobes = [[-20,-56,9,6,-30],[20,-60,9,6,30],[0,-68,8,12,0],[-12,-70,7,9,-25],[12,-72,7,9,25],[-24,-44,7,5,-50],[24,-48,7,5,50]];
    lobes.forEach((l,i)=>{ g += `<ellipse ${ST} cx="${l[0]}" cy="${l[1]}" rx="${l[2]}" ry="${l[3]}" transform="rotate(${l[4]} ${l[0]} ${l[1]})" fill="${F(i%2?leaf2:leaf)}"/>`; });
    if(o.old){
      g += `<ellipse cx="1" cy="-16" rx="2.4" ry="4.2" fill="${PAL.ink}"/>`;
      g += `<path d="M-3 -38 L-16 -78 M-12 -66 L-20 -70" stroke="${PAL.ink}" stroke-width="3" fill="none"/><path d="M-3 -38 L-16 -78 M-12 -66 L-20 -70" stroke="${PAL.grey}" stroke-width="1.4" fill="none"/>`;
      g += `<path d="M-2 -8 L3 -12 M-2 -12 L3 -8" stroke="${PAL.white}" stroke-width="1.4"/>`;
    }
  }
  return g + `</g>`;
}

function stone(x,y,s,c){ return `<g transform="translate(${x} ${y}) scale(${s||1})"><path ${ST} d="M-9 0 L-8 -14 Q-2 -20 5 -17 L9 -10 L9 0Z" fill="${F(c||PAL.grey)}"/></g>`; }
function crossStone(x,y,s){ return `<g transform="translate(${x} ${y}) scale(${s||1})"><path ${ST} d="M-3 0 L-3 -16 L-9 -16 L-9 -22 L-3 -22 L-3 -30 L3 -30 L3 -22 L9 -22 L9 -16 L3 -16 L3 0Z" fill="${F(PAL.grey)}"/><path ${ST} d="M-7 0 L7 0 L6 3 L-6 3Z" fill="${F(PAL.grey)}"/></g>`; }
function chapel(x,y,s){
  return `<g transform="translate(${x} ${y}) scale(${s||1})">`+
   `<path ${ST} d="M-30 0 L-30 -28 L14 -28 L14 0Z" fill="${F(PAL.mus)}"/>`+
   `<path ${ST} d="M14 0 L14 -24 Q30 -24 30 -10 L30 0Z" fill="${F(PAL.mus)}"/>`+
   `<path ${ST} d="M-34 -28 L-8 -46 L18 -28Z" fill="${F(PAL.red)}"/><path ${ST} d="M14 -24 Q24 -36 32 -12 L30 -10 Q30 -24 14 -24Z" fill="${F(PAL.red)}"/>`+
   `<path ${ST} d="M-24 0 L-24 -14 Q-20 -20 -16 -14 L-16 0Z" fill="${PAL.ink}"/><path ${ST} d="M-6 -12 Q-3 -20 0 -12Z M20 -12 Q23 -20 26 -12Z" fill="${PAL.ink}"/>`+
   `<path d="M-8 -46 L-8 -58 M-13 -53 L-3 -53" stroke="${PAL.ink}" stroke-width="3"/></g>`;
}
function manor(x,y,s){
  let g = `<g transform="translate(${x} ${y}) scale(${s||1})">`;
  g += `<path ${ST} d="M-40 0 L-40 -30 L40 -30 L40 0Z" fill="${F(PAL.sky)}"/>`;
  g += `<path ${ST} d="M-46 -30 L-30 -52 L30 -52 L46 -30Z" fill="${F(PAL.red)}"/>`;
  for(let r=0;r<2;r++) for(let i=0;i<8;i++) g += `<path d="M${-36+i*10+r*5} ${-36-r*8} q5 -6 10 0" stroke="${PAL.ink}" stroke-width=".9" fill="none" opacity=".7"/>`;
  g += `<path ${ST} d="M-6 0 L-6 -18 Q0 -26 6 -18 L6 0Z" fill="${PAL.ink}"/>`;
  [-28,-18,18,28].forEach(cx => g += `<path ${ST} d="M${cx-3} -12 Q${cx} -20 ${cx+3} -12Z" fill="${PAL.ink}"/>`);
  return g + `</g>`;
}
function hut(x,y,s){ return `<g transform="translate(${x} ${y}) scale(${s||1})"><path ${ST} d="M-16 0 L-16 -16 L16 -16 L16 0Z" fill="${F(PAL.brown)}"/><path ${ST} d="M-20 -16 L0 -32 L20 -16Z" fill="${F(PAL.mus)}"/><path ${ST} d="M-4 0 L-4 -10 L4 -10 L4 0Z" fill="${PAL.ink}"/></g>`; }
function cart(x,y,s,load){
  let g = `<g transform="translate(${x} ${y}) scale(${s||1})"><path ${ST} d="M-28 -14 L24 -14 L22 -26 L-26 -26Z" fill="${F(PAL.brown)}"/>`;
  if(load) g += stone(0,-26,1.2);
  g += `<path d="M24 -20 L44 -26" stroke="${PAL.ink}" stroke-width="3"/>`;
  [-14,10].forEach(cx => g += `<circle ${ST} cx="${cx}" cy="-8" r="8" fill="${F(PAL.mus)}"/><path d="M${cx-8} -8 L${cx+8} -8 M${cx} -16 L${cx} 0" stroke="${PAL.ink}" stroke-width="1"/>`);
  return g + `</g>`;
}
function sheep(x,y,s,mark){ return `<g transform="translate(${x} ${y}) scale(${s||1})"><path ${ST} d="M-12 -6 Q-14 -16 -4 -17 Q4 -21 10 -15 Q15 -12 12 -6Z" fill="${F(PAL.white)}"/><ellipse ${ST} cx="14" cy="-14" rx="4" ry="3" fill="${F(PAL.ink)}"/><path d="M-8 -6 L-8 0 M-2 -6 L-2 0 M4 -6 L4 0 M9 -6 L9 0" stroke="${PAL.ink}" stroke-width="2"/>${mark?`<ellipse cx="-2" cy="-12" rx="4" ry="2.5" fill="${PAL.woad}"/>`:''}</g>`; }
function stake(x,y,s,c){ return `<g transform="translate(${x} ${y}) scale(${s||1})"><path d="M0 2 L0 -18" stroke="${PAL.ink}" stroke-width="3.6"/><path d="M0 2 L0 -18" stroke="${c||PAL.white}" stroke-width="1.8"/><path d="M-3 -18 L3 -18 L0 -22Z" fill="${PAL.red}" stroke="${PAL.ink}" stroke-width=".8"/></g>`; }
function bed(x,y,s){ return `<g transform="translate(${x} ${y}) scale(${s||1})"><path ${ST} d="M-40 0 L-40 -18 L40 -18 L40 0Z" fill="${F(PAL.brown)}"/><path ${ST} d="M-36 -18 L-36 -26 L36 -26 L36 -18Z" fill="${F(PAL.woad)}"/><path ${ST} d="M-44 0 L-44 -34 L-38 -34 L-38 0Z M38 0 L38 -26 L44 -26 L44 0Z" fill="${F(PAL.brown)}"/></g>`; }
function coins(x,y,n){ let g=''; for(let i=0;i<n;i++) g += `<ellipse ${ST} cx="${x+i*7}" cy="${y-i*1.5}" rx="6" ry="3.5" fill="${F(PAL.mus)}"/>`; return g; }
function moon(x,y,r){ return `<circle ${ST} cx="${x}" cy="${y}" r="${r}" fill="${F(PAL.white)}"/><circle cx="${x+r*.45}" cy="${y-r*.2}" r="${r*.85}" fill="${PAL.linen}"/>`; }
function star(x,y,r){ return `<path d="M${x} ${y-r} L${x+r*.3} ${y-r*.3} L${x+r} ${y} L${x+r*.3} ${y+r*.3} L${x} ${y+r} L${x-r*.3} ${y+r*.3} L${x-r} ${y} L${x-r*.3} ${y-r*.3}Z" fill="${PAL.mus}" stroke="${PAL.ink}" stroke-width=".8"/>`; }
function throne(x,y,s){ return `<g transform="translate(${x} ${y}) scale(${s||1})"><path ${ST} d="M-18 0 L-18 -50 L-12 -58 L-12 -40 L12 -40 L12 -58 L18 -50 L18 0Z" fill="${F(PAL.mus)}"/><path ${ST} d="M-16 -36 L16 -36 L16 -30 L-16 -30Z" fill="${F(PAL.red)}"/></g>`; }
function arch(x,y,w,h){ return `<path ${ST} d="M${x} ${y} L${x} ${y-h+w/2} A${w/2} ${w/2} 0 0 1 ${x+w} ${y-h+w/2} L${x+w} ${y}" fill="none" stroke-width="3"/><path d="M${x+4} ${y} L${x+4} ${y-h+w/2} A${w/2-4} ${w/2-4} 0 0 1 ${x+w-4} ${y-h+w/2} L${x+w-4} ${y}" fill="none" stroke="${PAL.red}" stroke-width="3"/>`; }

/* ---------- бордюр гобелена ---------- */
const birds = ['M0 0 q6 -10 14 -6 q6 -6 10 2 q-4 0 -6 4 l4 8 l-6 -4 l-8 4 l2 -6 q-8 0 -10 -2z',
               'M0 4 q8 -12 20 -4 l6 -6 l0 10 q-10 8 -20 4 l-4 6 l0 -6z',
               'M2 8 q4 -14 14 -10 q8 2 10 10 q-6 -4 -10 0 l-4 6 l-4 -6 q-4 0 -6 0z'];
function border(w, h, seed){
  const cols = [PAL.red, PAL.woad, PAL.sage, PAL.mus];
  let g = `<rect x="0" y="0" width="${w}" height="${h}" fill="${PAL.linen}"/>`;
  g += `<path d="M0 3 H${w} M0 ${h-3} H${w}" stroke="${PAL.ink}" stroke-width="2.2" stroke-dasharray="5 1.4"/>`;
  const step = 76; let i = seed||0;
  for(let x=0; x<w+step; x+=step, i++){
    g += `<path d="M${x} ${h-4} L${x+16} 4" stroke="${cols[i%4]}" stroke-width="5"/><path d="M${x} ${h-4} L${x+16} 4" stroke="${PAL.ink}" stroke-width="1" stroke-dasharray="3 2" opacity=".5"/>`;
    g += `<g transform="translate(${x+32} ${h/2-6}) scale(${h/48})"><path d="${birds[i%3]}" fill="${F(cols[(i+1)%4])}" ${ST}/></g>`;
  }
  return g;
}
/* надпись как на гобелене: слова чередуют цвета */
function inscription(text, x, y, size, anchor){
  const cols = [PAL.ink, PAL.red, PAL.woad, PAL.ink, PAL.sage];
  const ws = text.toUpperCase().split(' ');
  return `<text x="${x}" y="${y}" font-family="Forum, 'Times New Roman', serif" font-size="${size}" letter-spacing="${size*.12}" text-anchor="${anchor||'middle'}">` +
    ws.map((w,i) => `<tspan fill="${cols[i%cols.length]}">${w}${i<ws.length-1?' ':''}</tspan>`).join('') + `</text>`;
}
/* стежки травы для фона */
function grass(w,h,n,seed){
  let r = seed||7; const rnd = () => (r = (r*16807)%2147483647)/2147483647;
  let g = '';
  for(let i=0;i<n;i++){ const x=rnd()*w, y=rnd()*h, c = rnd()<.5?PAL.sage:PAL.dk;
    g += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l2 -6 l2 6" stroke="${c}" stroke-width="1.3" fill="none" opacity=".7"/>`;
    if(rnd()<.08) g += `<circle cx="${x.toFixed(0)}" cy="${(y-3).toFixed(0)}" r="1.8" fill="${rnd()<.5?PAL.red:PAL.mus}"/>`; }
  return g;
}

window.ART = {PAL, F, figure, tree, stone, crossStone, chapel, manor, hut, cart, sheep, stake, bed, coins, moon, star, throne, arch, border, inscription, grass};
})();
