'use strict';
// Native off-line data chunks also work when launched directly from Finder.
const icons={
 water:'M2 7q2.5 2.6 5 0t5 0 5 0 5 0M2 12q2.5 2.6 5 0t5 0 5 0 5 0M2 17q2.5 2.6 5 0t5 0 5 0 5 0',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5 M2 17l10 5 10-5',
 book:'M12 5q-4-3-10-1v15q6-2 10 1 4-3 10-1V4q-6-2-10 1v15',
 language:'M2 5h12M8 2v3M4 8q2 5 7 8M12 5q-1 7-10 12M12 21l5-13 5 13M14 17h6',
 search:'M17 17l5 5M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2a16 16 0 0 0 0 20 16 16 0 0 0 0-20',
 panes:'M2 4h8v16H2z M14 4h8v16h-8z',swipe:'M2 5h20v14H2zM12 2v20M6 10l-2 2 2 2M18 10l2 2-2 2',
 down:'M6 9l6 6 6-6',link:'M9 8H7a4 4 0 0 0 0 8h2M15 8h2a4 4 0 0 1 0 8h-2M8 12h8',slide:'M9 7l-5 5 5 5M15 7l5 5-5 5',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',target:'M12 2v4M12 18v4M2 12h4M18 12h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',contract:'M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6',x:'M5 5l14 14M19 5L5 19'
};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
const $=id=>document.getElementById(id);
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const has={b:new Set(catalog.b),w:new Set(catalog.w),r:new Set(catalog.r)};
const store=new Map(), waiting=new Map(), callbacks=new Map(), tiles=new Map();
const colors=['#207ab8','#92589d','#00877c','#cf7a33'];
function unpack(buf){
 const n=new Uint32Array(buf,0,1)[0];
 const u=(c)=>new Uint8Array(buf,4+(20+c)*n,n), f=c=>new Float32Array(buf,4+4*n*c,n);
 const len=(buf.byteLength-4-24*n)/4, start=4+24*n;
 // The packed geometry stores zero-based 30 arcsec indices. Draw pixel centres.
 const dx=new Uint16Array(buf,start,len),dy=new Uint16Array(buf,start+2*len,len);
 const x=new Float32Array(len),y=new Float32Array(len);
 const count=u(0),offset=new Int32Array(n);
 for(let i=0,u=0,v=0;i<len;i++){
  u=(u+dx[i])&65535;v=(v+dy[i])&65535;
  x[i]=u+.5;y[i]=v+.5;
 }
 for(let i=1;i<n;i++)offset[i]=offset[i-1]+Math.max(1,count[i-1]);
 return {n,id:new Int32Array(buf,4,n),frac:f(1),std:f(2),flo:f(3),area:f(4),count,src:u(1),flags:u(2),dist:u(3),offset,x,y};
}
function atlas(k,z){
 const cb=callbacks.get(k);
 if(!cb)return;
 callbacks.delete(k);
 try{
  const bytes=Uint8Array.from(atob(z),c=>c.charCodeAt(0));
  const pipe=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  new Response(pipe).arrayBuffer().then(buf=>k==='reference'?unpackReference(buf):k==='mini'?new Uint16Array(buf):k.startsWith('r')?unpack(buf):new Uint8Array(buf)).then(cb.resolve,cb.reject);
 }catch(e){cb.reject(e)}
}
function fetchPart(k){
 if(k==='world'||k.startsWith('b'))return new Promise((resolve,reject)=>{
  const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error(k));im.src='data/'+k+'.jpg';
 });
 return new Promise((resolve,reject)=>{
  const s=document.createElement('script');callbacks.set(k,{resolve,reject});
  s.onerror=()=>{callbacks.delete(k);reject(Error(k));s.remove()};
  s.onload=()=>{s.remove();if(callbacks.delete(k))reject(Error(k))};
  const version=(k==='mini'||k==='reference'||/^r[0-9]+$/.test(k))?'?v=20261227-rematch':/^(depth|water|[dw][0-9]+)$/.test(k)?'?v=20261220-r42up3':'';
  s.src='data/'+k+'.js'+version;document.head.append(s);
 });
}
function cached(cache,k){
 const obj=cache.get(k);
 if(obj){cache.delete(k);cache.set(k,obj)}
 return obj;
}
function load(k){
 if(store.has(k))return Promise.resolve(cached(store,k));
 if(waiting.has(k))return waiting.get(k);
 const promise=fetchPart(k).then(v=>{
  store.set(k,v);
  if(store.size>130)for(let old of store.keys()){
    if(!['world','water','mini','reference'].includes(old)&&!visible.has(old)){store.delete(old);break}
  }
  return v;
 }).finally(()=>waiting.delete(k));
 waiting.set(k,promise);
 return promise;
}
const visible=new Set(),failed=new Set();
let scheduled=false;
function update(){
 if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;paint()})}
}
function request(k){
 visible.add(k);
 if(store.has(k))return cached(store,k);
 if(!waiting.has(k)&&!failed.has(k))load(k).then(update,()=>{
   failed.add(k);notify(T('Some map data could not load. Check the data folder and reload.','部分地图数据未加载，请检查 data 目录并刷新。'));update()
 });
 return null;
}
function waterTile(key,channel,step=1){
 const label=key+'-'+channel+'-'+step;
 const prev=cached(tiles,label);if(prev)return prev;
 const data=store.get(key),ov=key==='water';
 const w=ov?3600:1200/step,h=ov?1800:w;
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h),pixels=new Uint32Array(image.data.buffer);
 const color=parseInt(colors[channel].slice(1),16);
 const c=((color&255)<<16)+(color&65280)+(color>>16);
 if(ov){
  const start=channel*w*h;
  const palette=Array.from({length:145},(_,i)=>i?c+(Math.round(248*Math.pow(i/144,.43))<<24):0);
  for(let i=0;i<pixels.length;i++)pixels[i]=palette[data[start+i]];
 }else{
  const bit=channel===3?48:2<<channel,yes=channel===3?16:bit;
  if(step===1){
   for(let j=0;j<data.length;j++)if((data[j]&bit)===yes)pixels[j]=c|0xec000000;
  }else{
   const counts=new Uint8Array(w*h),palette=Array.from({length:step*step+1},(_,i)=>i?c+(Math.round(242*Math.pow(i/(step*step),.58))<<24):0);
   for(let j=0;j<data.length;j++)if((data[j]&bit)===yes)counts[Math.floor(j/1200/step)*w+Math.floor(j%1200/step)]++;
   for(let i=0;i<pixels.length;i++)pixels[i]=palette[counts[i]];
  }
 }
 ctx.putImageData(image,0,0);
 tiles.set(label,canvas);
 let size=0;
 for(let [k,v] of [...tiles].reverse()){
  size+=v.width*v.height;
  if(size>43000000){tiles.delete(k);v.width=0;v.height=0}
 }
 return canvas;
}

// Both panels share these exact depth thresholds. A missing footprint bit is
// handled separately, even when the sparse record for a wet cell is absent.
has.d=new Set(catalog.d);
const depthColors=['#bce9ec','#79d5de','#3db5d4','#208fc3','#1366a9','#204389','#1d255e'];
const depthRGB=depthColors.map(s=>{
 const c=parseInt(s.slice(1),16);return ((c&255)<<16)+(c&65280)+(c>>16)
});
function depthClass(m){
 return m<.1?0:m<.5?1:m<1?2:m<2?3:m<5?4:m<10?5:6
}
const popcount=new Uint8Array(256);
for(let i=1;i<256;i++)popcount[i]=(i&1)+popcount[i>>1];
function depthAt(t,index){
 if(!t||!(t[index>>3]&(1<<(index&7))))return [0,0,0];
 let r=0;for(let j=0;j<(index>>3);j++)r+=popcount[t[j]];
 r+=popcount[t[index>>3]&((1<<(index&7))-1)];
 return Array.from(new Float32Array(t.buffer,180000+r*12,3));
}
function depthTile(key,channel){
 const label=key+'-'+channel;
 const prev=cached(tiles,label);if(prev)return prev;
 const data=store.get(key),overview=key==='depth';
 const w=overview?3600:1200,h=overview?1800:1200;
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const context=canvas.getContext('2d'),image=context.createImageData(w,h);
 const pixels=new Uint32Array(image.data.buffer);
 if(overview){
  const start=channel*w*h;
  const palette=Array.from({length:224},(_,i)=>i%32?depthRGB[i>>5]|(Math.round(248*(i%32)/31)<<24):0);
  for(let i=0;i<pixels.length;i++)pixels[i]=palette[data[start+i]];
 }else{
  const values=new Float32Array(data.buffer,180000);
  let r=channel;
  for(let i=0;i<180000;i++){
   let bits=data[i];if(!bits)continue;
   for(let j=i*8;bits;bits>>=1,j++)if(bits&1){
    const v=values[r];r+=3;
    if(v>0)pixels[j]=depthRGB[depthClass(v)]|0xf7000000
   }
  }
 }
 context.putImageData(image,0,0);
 tiles.set(label,canvas);
 let size=0;
 for(let [k,v] of [...tiles].reverse()){
  size+=v.width*v.height;
  if(size>43000000){tiles.delete(k);v.width=0;v.height=0}
 }
 return canvas;
}
