'use strict';
// The two releases share geometry, native reach IDs and the levee mask.
let metric='standard';
const paired=()=>mode==='flood'||(mode==='compare'&&metric!=='change');
const deltaColors=['#1475a5','#a2b3b9','#d35328'];
const changeLabels=()=>[T('Lower','降低'),T('Unchanged','不变'),T('Higher','提高')];
const logCuts=[6990,10000,13979,16990,20000];
function overviewBin(code){
 let i=0;
 while(i<logCuts.length&&code>=logCuts[i])i++;
 return i;
}
function unpackReference(buf){
 // Only reaches with changed values, source or flags need an explicit r42 entry.
 const [n,total]=new Uint32Array(buf,0,2);
 if(n!==catalog.comparison.referenceRows||total!==catalog.leveed||buf.byteLength!==8+n*26)throw Error('Version mismatch');
 const before=new Float64Array(buf,8,n),after=new Float64Array(buf,8+8*n,n);
 const ids=new Uint32Array(buf,8+16*n,n),ix=new Uint32Array(buf,8+20*n,n);
 const src=new Uint8Array(buf,8+24*n,n),flags=new Uint8Array(buf,8+25*n,n);
 const byId=new Map(),overview=new Int32Array(total).fill(-1);
 for(let j=0;j<n;j++){byId.set(ids[j],j);overview[ix[j]]=j}
 return {before,after,src,flags,byId,overview};
}
function setMetric(which){
 if(metric===which)return;
 metric=which;refreshView()
}
function comparisonControls(){
 const comparing=mode==='compare',change=metric==='change';
 $('compareTab').setAttribute('aria-pressed',comparing);
 document.body.classList.toggle('comparing',comparing);
 document.body.classList.toggle('changeMap',comparing&&change);
 $('compareTools').hidden=$('versionSummary').hidden=!comparing;
 $('versions').hidden=!comparing||change;
 if(!comparing)return;
 $('release').textContent=T('r42 vs 27 Dec 2026','r42 与 12 月 27 日版');
 $('heading').textContent=T('Compare levee standards','防洪标准对比');
 $('guide').textContent=change?T('Select a reach to see the change in return period from r42.','点击河段查看新版相对 r42 的重现期变化。'):
  layout==='split'?T('Pan either map to move both. Select a reach to compare its values and sources.','两图同步缩放。点击任一侧的河段，查看两版标准与来源。'):
  T('Drag the divider to reveal each version. Select a reach for both values.','拖动分界线切换两版，点击河段查看标准与来源。');
 for(const [id,m] of [['compareStd','standard'],['compareSource','source'],['compareChange','change']])$(id).setAttribute('aria-pressed',metric===m);
 const key=change?changeLabels():metric==='source'?sourceLabels():listKeys(0);
 const palette=change?deltaColors:metric==='source'?pal[2]:pal[0];
 const unit=metric==='standard'?T('Years','年'):change?T('New − r42','新版 − r42'):'';
 $('compareLegend').innerHTML=(unit?'<strong>'+unit+'</strong>':'')+key.map((v,i)=>'<span><b style="background:'+palette[i]+'"></b>'+esc(v)+'</span>').join('');
 const meta=catalog.comparison;
 const series=[meta.lower,meta.same,meta.higher];
 $('changeTotals').innerHTML=changeLabels().map((n,i)=>'<div><span><i style="background:'+deltaColors[i]+'"></i>'+n+'</span><strong>'+format(series[i])+'</strong><small>'+(series[i]/catalog.leveed*100).toFixed(2)+'%</small></div>').join('');
 const reported=s=>catalog.leveed-s.B-s.fallback_2yr;
 const from=reported(meta.sources),to=reported(catalog.sources);
 $('coverage').innerHTML=[['r42',from],[T('Updated','新版'),to]].map(([name,n])=>'<div><span>'+name+'</span><div><b style="width:'+n/catalog.leveed*100+'%"></b></div><strong>'+format(n)+' · '+(n/catalog.leveed*100).toFixed(2)+'%</strong></div>').join('');
 $('compareNote').textContent=T(
  'Of '+format(catalog.leveed)+' leveed reaches, '+format(meta.newReported)+' gained a reported standard and '+format(meta.lostReported)+' reverted to an estimate or fallback. Reported standards include regional proxies and plans.',
  '全球 '+format(catalog.leveed)+' 条有堤河段中，'+format(meta.newReported)+' 条转用文献标准，'+format(meta.lostReported)+' 条改用推算或缺失回退。文献标准包括区域代理和规划值。');
}
function sourceText(code,flags,rid,latest){
 const source=latest&&catalog.eaReaches.includes(rid)?T('EA AIMS','英国环境署'):[T('No levee','无堤'),T('Inferred','推算'),T('Urban','城市文献'),'FAO','GRDC','FLOPROS',T('Fallback (2 yr)','缺失回退（2 年）')][code];
 return code>=2&&code<=5?source+(flags&1?T(' · plan',' · 规划'):T(' · built',' · 现状')):source;
}
function proxyNote(flag){
 return flag&8?(flag&16?T('Regional proxy averaged across different standards.','区域代理，按多个标准取算术均值。'):T('Regional proxy. Local protection may vary.','区域代理，河段实际防护可能有差异。')):
 flag&16?T('Mean of multiple eligible standards.','采用多个适用标准的算术均值。'):'';
}
function compareCard(t,i,lo,la,offset){
 const ref=store.get('reference'),rid=t.id[i],src=t.src[i];
 if(!ref){failure();return}
 const j=ref.byId.get(rid),same=j===undefined;
 const old=same?t.std[i]:ref.before[j],current=same?t.std[i]:ref.after[j];
 const oldSrc=same?src:ref.src[j],oldFlags=same?t.flags[i]&7:ref.flags[j];
 const delta=current-old;
 const unit=T(' yr',' 年'),years=n=>format(n,3)+unit;
 const sign=delta>0?'+':delta<0?'−':'';
 const change=delta===0?T('Unchanged','不变'):sign+(Math.abs(delta)<.001?'&lt;0.001':format(Math.abs(delta),3))+unit;
 const color=deltaColors[1+Math.sign(delta)];
 const rows=src?[
  [T('r42 standard','r42 标准'),years(old)],[T('r42 source','r42 来源'),sourceText(oldSrc,oldFlags,rid,false)],
  [T('Updated standard','新版标准'),years(current)],[T('Updated source','新版来源'),sourceText(src,t.flags[i],rid,true)],
  [T('New − r42','新版 − r42'),'<span style="color:'+(delta?color:'#475e67')+'">'+change+'</span>']
 ]:[['levext',T('0 · No levee','0 · 无堤')]];
 const notes=[];
 if(src){
  if(oldSrc!==src&&!delta)notes.push(T('The source changed but the return period stayed the same.','标准年限相同，来源有变化。'));
  if((oldFlags&2)||(t.flags[i]&2)){
   const which=(oldFlags&2)&&(t.flags[i]&2)?T('Both versions','两版'):(oldFlags&2)?'r42':T('Updated','新版');
   notes.push(which+T(' · Mainstem proxy.',' · 主干代理。'));
  }
  if(t.flags[i]&8||t.flags[i]&16)notes.push(proxyNote(t.flags[i]));
  if(tideRecords[rid])notes.push(T('See Levee parameters for the individual flood and tidal criteria.','可在堤防参数页查看分灾种标准。'));
  if(rid===3229585)notes.push(T('Urban proxy from the River Wey plan. Its applicability to this Thames reach needs review.','本段采用 Wey 河项目的城市规划代理，对泰晤士河的适用性待核。'));
 }else notes.push(T('Neither release assigns a levee standard here.','两版均未赋予堤防标准。'));
 const [x,y]=screen(lo,la);
 popup(x+offset,y,T('Reach ','河段 ')+rid,pos(lo,la),rows,notes.join(' '));
}
$('compareTab').onclick=()=>setMode('compare');
$('compareStd').onclick=()=>setMetric('standard');
$('compareSource').onclick=()=>setMetric('source');
$('compareChange').onclick=()=>setMetric('change');
