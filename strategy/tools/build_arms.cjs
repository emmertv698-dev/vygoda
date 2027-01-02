// node bake.cjs <raw> <out.png> : знаки в один лист. Красный канал свет, зелёный второй цвет, альфа форма.
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();const D=process.argv[2],O=process.argv[3];
const L=fs.readdirSync(D).filter(f=>f.endsWith('.svg')&&!['stagp','ermine0'].includes(f.slice(0,-4))).map(f=>f.slice(0,-4)).sort();
const src=Object.fromEntries(L.map(k=>[k,'data:image/svg+xml;base64,'+fs.readFileSync(D+'/'+k+'.svg').toString('base64')]));
const out=await p.evaluate(async({L,src})=>{const Z=128,C=8,R=Math.ceil(L.length/C),cv=document.createElement('canvas');cv.width=C*Z;cv.height=R*Z;const g=cv.getContext('2d');const info={};
for(let n=0;n<L.length;n++){const im=new Image();await new Promise(r=>{im.onload=r;im.onerror=r;im.src=src[L[n]]});const B=900,t=document.createElement('canvas');t.width=t.height=B;const q=t.getContext('2d',{willReadFrequently:true});const w=im.naturalWidth||200,h=im.naturalHeight||200,s=Math.min(B/w,B/h);q.drawImage(im,0,0,w*s,h*s);const d=q.getImageData(0,0,B,B),a=d.data;let x0=B,y0=B,x1=0,y1=0;const H={};
for(let i=0;i<B*B;i++){const A=a[i*4+3];if(A>24){const x=i%B,y=i/B|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;const r=a[i*4],gg=a[i*4+1],bb=a[i*4+2],mx=Math.max(r,gg,bb),mn=Math.min(r,gg,bb);if(mx-mn>70&&mx>120){let hh=mx===r?(gg-bb)/(mx-mn):mx===gg?2+(bb-r)/(mx-mn):4+(r-gg)/(mx-mn);hh=Math.round((hh+6)%6*2)%12;H[hh]=(H[hh]||0)+1;}}}
const dom=+(Object.entries(H).sort((a,b)=>b[1]-a[1])[0]?.[0]??-1);
for(let i=0;i<B*B;i++){const A=a[i*4+3];if(!A)continue;const r=a[i*4],gg=a[i*4+1],bb=a[i*4+2],mx=Math.max(r,gg,bb),mn=Math.min(r,gg,bb);let v=Math.min(1,Math.max(0,(mx/255-.18)/.5)),sec=0;if(mx-mn>70&&mx>110){let hh=mx===r?(gg-bb)/(mx-mn):mx===gg?2+(bb-r)/(mx-mn):4+(r-gg)/(mx-mn);hh=Math.round((hh+6)%6*2)%12;const df=Math.min((hh-dom+12)%12,(dom-hh+12)%12);if(df>1)sec=1;}a[i*4]=v*255;a[i*4+1]=sec*255;a[i*4+2]=0;}
q.putImageData(d,0,0);const W=x1-x0+1,K=y1-y0+1,k=Math.min((Z-6)/W,(Z-6)/K);info[L[n]]=[+(W/K).toFixed(2)];
// пошаговое уменьшение, чтобы линии не рябили
let c=t,sx=x0,sy=y0,sw=W,sh=K;while(sw*.5>W*k){const e=document.createElement('canvas');e.width=Math.ceil(sw/2);e.height=Math.ceil(sh/2);const f=e.getContext('2d');f.imageSmoothingQuality='high';f.drawImage(c,sx,sy,sw,sh,0,0,e.width,e.height);c=e;sx=sy=0;sw=e.width;sh=e.height;}
g.imageSmoothingQuality='high';g.drawImage(c,sx,sy,sw,sh,(n%C)*Z+(Z-W*k)/2,(n/C|0)*Z+(Z-K*k)/2,W*k,K*k);}
return {url:cv.toDataURL('image/png'),L,info};},{L,src});
fs.writeFileSync(O,Buffer.from(out.url.split(',')[1],'base64'));fs.writeFileSync(O.replace('.png','.json'),JSON.stringify(out.L));console.log(out.L.length,out.L.join(' '));await b.close();})();
