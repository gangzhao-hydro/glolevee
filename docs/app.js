'use strict';
let zh=false,mode='params',layout='split',layer=0,left=0,right=2,ratio=.50,labels=true;
let W=0,H=0,dpi=1,view,scaleY,lon=114,lat=30.25,span=7.2,place=1,scope=0,noticeTimer;
let pin=null,hover=null,seq=0;
// Author-selected planning proxy on reaches intersecting Tokyo Metropolis (MLIT N03).
// Values come from the same parameter tiles as the rest of the network.
const tokyoReaches=new Set([5746142,5747941,5747942,5747943,5749741,5749743,5751542,5751543,5751544,5753343,5753344,5755142,5755143,5755144,5756942,5756943,5758742]);
// Existing tidal-system proxy applied to the verified Greater London mainstem only.
const thamesReaches=new Set([3233185,3234985,3236785,3238584,3238585,3240384,3242184,3243985]);
const huangpuTidal=new Set([5425788,5425787,5427587,5427586]);
const wuhanYangtze=new Set([5296195,5296194,5297993,5299793]);
const wuhanHan=new Set([5288994,5288993,5292594]);
const kisoReaches=new Set([5704746,5701149]);
const reviewViews={wuhan:[114.25,30.57,1.22],shanghai:[121.47,31.2,1.16],kiso:[136.69,35.09,1.3],tokyo:[139.62,35.68,1.84],london:[-.055,51.48,1.28]};
const ctx=$('map').getContext('2d',{alpha:false});
const T=(en,cn)=>zh?cn:en;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const format=(v,n=2)=>v.toLocaleString('en-US',{maximumFractionDigits:n});
const axis=(v,d)=>Math.abs(v).toFixed(3)+'°'+(d?(v>=0?'N':'S'):(v>=0?'E':'W'));
const pos=(x,y)=>axis(y,true)+'  '+axis(x,false);
const presets=[
 ['World','全球',0,12,360],['Yangtze','长江中游',114,30.25,7.2],
 ['Mississippi','密西西比河',-90.85,33.65,6.7],['Ganges','恒河',89.9,24,7],
 ['Rhine','莱茵河',6.2,51.3,6.4],['Mekong','湄公河',105.1,11.35,5.8],['Indus','印度河',71.3,30.55,8],['Po','波河',10.2,45.1,6.7]
];
const cnNames={Dengzhou:'邓州',"Lu'an":'六安',Qingdao:'青岛',Zhengzhou:'郑州',Jinan:'济南',Anyang:'安阳',Linfen:'临汾',Tianmen:'天门',Xinyang:'信阳',Anlu:'安陆',Jingdezhen:'景德镇',Changde:'常德',Yiyang:'益阳',Miluo:'汨罗',Jiangbian:'江边',Suizhou:'随州',Dangyang:'当阳',Qianjiang:'潜江',Xiantao:'仙桃',Huangpi:'黄陂',Caidian:'蔡甸',Shishou:'石首',Chibi:'赤壁',Lixian:'澧县',Ezhou:'鄂州',Jianli:'监利',Honghu:'洪湖',Luohe:'漯河',Macheng:'麻城',Huanggang:'黄冈',Shiyan:'十堰',Tianjiaan:'田家庵',Zhijiang:'枝江',Wuhan:'武汉',Shanghai:'上海',Beijing:'北京',Nanjing:'南京',Jiujiang:'九江',Changsha:'长沙',Hefei:'合肥',Chongqing:'重庆',Chengdu:'成都',Guangzhou:'广州',Hangzhou:'杭州',Shenzhen:'深圳',Nanchang:'南昌',Jingzhou:'荆州',Yichang:'宜昌',Yueyang:'岳阳',Jingmen:'荆门',Huangshi:'黄石',Xiaogan:'孝感',Xianning:'咸宁',Anqing:'安庆',Xiangyang:'襄阳',Suzhou:'苏州',Tokyo:'东京',Osaka:'大阪',Seoul:'首尔',Memphis:'孟菲斯','New Orleans':'新奥尔良',Dhaka:'达卡',Rotterdam:'鹿特丹',Amsterdam:'阿姆斯特丹',Cairo:'开罗',Kolkata:'加尔各答',Bangkok:'曼谷',Paris:'巴黎',London:'伦敦',Jakarta:'雅加达',Hanoi:'河内',Milan:'米兰',Berlin:'柏林'};
const cityName=(s,x,y)=>zh?(s==='Suzhou'&&y>33?'宿州':cnNames[s]||s):s;
const scenarios=()=>[T('No levees','无堤防'),'FLOPROS','GloLevee'];
const sourceLabels=()=>[T('Reported','文献'),T('Inferred','推算'),T('Fallback (2-year bound)','缺失回退（2 年下限）')];
const layers=()=>[T('Protection standard','防洪标准'),T('Unprotected fraction','未保护比例'),T('Standard source','标准来源'),T('Protected side','潜在保护侧')];
const desc=()=>[T('levstd · Merged return period in years','levstd · 融合防洪标准（年）'),T('levfrc · Unprotected river-side fraction','levfrc · 河流侧未保护比例'),T('Evidence for the merged standard','融合防洪标准的赋值依据'),T('Static terrain partition, independent of water depth','静态地形分区，与水深无关')][layer];
const pal=[['#559cca','#2a81a9','#147b74','#ddb13e','#d67339','#a53248'],['#204b91','#357fb1','#50b8b3','#eab956','#ce653b','#963939'],['#067d6e','#4483c0','#c66832'],['#cf7a33']];
const srcColors=pal[2];
const cuts=[[5,10,25,50,100],[.05,.1,.25,.5,.75]];
function bucket(type,source,frac,std){
 if(type===2)return source===6?2:source===1?1:0;
 const value=type===1?frac:std;let i=0;
 while(i<5&&value+1e-7>=cuts[type][i])i++;
 return i;
}
function listKeys(index=layer){
 return [['<5','5–<10','10–<25','25–<50','50–<100','≥100'],['<5%','5–<10%','10–<25%','25–<50%','50–<75%','≥75%'],sourceLabels(),[T('Potentially protected land','潜在受保护区')]][index];
}
function setSelect(id,opts,v){
 const s=$(id);
 s.innerHTML=opts.map((a,i)=>'<option value="'+i+'">'+esc(a)+'</option>').join('');
 s.value=v;
}
function name(id,s){$(id).title=s;$(id).setAttribute('aria-label',s)}
function notify(s){clearTimeout(noticeTimer);$('notice').textContent=s;$('notice').hidden=false;noticeTimer=setTimeout(()=>$('notice').hidden=true,3300)}
function hidePop(){seq++;pin=null;$('popup').hidden=true;$('tip').hidden=true;update()}
function choose(n){
 place=n;const p=presets[n];lon=p[2];lat=p[3];span=p[4];hidePop();highlight();update()
}
function highlight(){
 $('region').value=String(place);
 [...$('places').children].forEach((b,i)=>b.setAttribute('aria-pressed',place===i));
}
function setMode(m){
 if(m===mode)return;
 const selected=m!=='flood'&&pin?.t?pin:null;
 mode=m;
 if(selected&&layer===3)layer=0;
 refreshView(selected);
}
function refreshView(selected=pin){
 hidePop();
 ui();
 if(!selected?.t||mode==='flood')return;
 const token=seq;
 const draw=()=>{
  if(seq!==token)return;
  view=plan();
  reachCard(selected.t,selected.i);
 };
 if(mode==='compare'&&!store.has('reference'))load('reference').then(draw,failure);
 else draw();
}
function setLayout(t){
 if(layout===t)return;
 if(span<270)span=Math.min(360,span*(t==='split'?.5:2));
 layout=t;ratio=.5;refreshView()
}
function summary(){
 const values=catalog.regions[scope];
 const change=(values[right]/values[left]-1)*100;
 const mult=scope<=2?1e6:1e3;
 const units=scope<=2?T('M km²','百万 km²'):T('k km²','千 km²');
 const label=scenarios();
 $('bars').innerHTML=values.map((v,i)=>'<div class="row"><span>'+label[i]+'</span><div class="track"><b style="background:'+colors[i]+';width:'+v/Math.max(...values)*100+'%"></b></div><strong>'+(v/mult).toFixed(2)+' <small>'+units+'</small></strong></div>').join('');
 $('change').innerHTML='<strong>'+(change<0?'−':'+')+Math.abs(change).toFixed(2)+'%</strong><p>'+T('Change in flooded area for '+label[right]+' relative to '+label[left].toLowerCase().replace('flopros','FLOPROS').replace('glolevee','GloLevee')+'.',label[right]+' 相对'+label[left]+'的淹没面积变化。')+'</p>';
 $('scopeNote').textContent=T('Depth and area use r42 UP3, before the 27 December standards update. Totals include permanent water and stay fixed as you pan or zoom.','水深和面积采用更新前的 r42 UP3 结果，未使用 12 月 27 日新版标准。统计保留永久水体，平移和缩放不改变总量。');
 $('sourceKey').innerHTML=sourceLabels().map((v,i)=>{
  const f=[catalog.leveed-catalog.sources.B-catalog.sources.fallback_2yr,catalog.sources.B,catalog.sources.fallback_2yr][i];
  document.querySelectorAll('.parts div')[i].style.cssText='width:'+100*f/catalog.leveed+'%;background:'+srcColors[i];
  return '<span><b style="background:'+srcColors[i]+'"></b>'+v+' '+format(f)+' ('+(100*f/catalog.leveed).toFixed(2)+'%)</span>';
 }).join('')
}
function ui(){
 const flood=mode==='flood',split=layout==='split';
 document.documentElement.lang=zh?'zh-CN':'en';
 document.querySelectorAll('[data-en]').forEach(e=>e.textContent=zh?e.dataset.zh:e.dataset.en);
 document.body.classList.toggle('param',mode==='params');
 document.body.classList.toggle('swiping',paired()&&!split);
 $('floodTab').setAttribute('aria-pressed',flood);$('paramsTab').setAttribute('aria-pressed',mode==='params');
 document.body.classList.toggle('depth',flood);
 $('depthKey').hidden=!flood;
 $('swatches').innerHTML=depthColors.map(c=>'<b style="background:'+c+'"></b>').join('');
 $('ticks').innerHTML=['0','0.1','0.5','1','2','5','≥10'].map((v,i)=>'<span style="left:'+(i===6?93:i*100/7)+'%">'+v+'</span>').join('');
 $('release').textContent=flood?T('r42 · UP3 · 20 Dec','r42 · UP3 · 12 月 20 日'):T('Updated 27 Dec 2026','2026 年 12 月 27 日更新');
 $('heading').textContent=flood?T('100-year flood depth','百年一遇淹没水深'):T('Levee parameters','河段堤防参数');
 $('guide').textContent=layer===3?T('Select a cell to see which side of the levee it falls on.','点击像元查看静态分区。'):T('Select a river reach to inspect its parameters and sources.','点击河段查看参数和来源。');
 $('search').placeholder=T('Search city or reach ID','搜索城市或河段 ID');
 if(flood)$('guide').textContent=split?T('Both maps use the same depth scale. Select a point to compare water depths.','两图采用同一水深色标，点击地图可比较三个情景的水深和左右差值。'):T('Drag the divider to compare water depths. Select a point for values in metres.','左右拖动分界线，点击地图读取同一像元的水深和差值，单位为米。');
 comparisonControls();
 $('guide').dataset.defaultText=$('guide').textContent;
 const titles={search:$('search').placeholder,split:T('Side by side','并排对照'),swipe:T('Swipe','卷帘对照'),plus:T('Zoom in','放大'),minus:T('Zoom out','缩小'),home:T('Reset view','重置视图'),fullscreen:T('Toggle full map','切换全屏'),divider:split?T('Synchronized maps','两图联动'):T('Drag to compare','拖动对比'),map:$('heading').textContent,a:T('Left scenario','左侧情景'),b:T('Right scenario','右侧情景'),scope:T('Reporting area','统计范围'),closeHelp:T('Close','关闭'),closePop:T('Close','关闭')};
 for(const [k,v] of Object.entries(titles))name(k,v);
 $('split').setAttribute('aria-pressed',split);$('swipe').setAttribute('aria-pressed',!split);
 $('divider').tabIndex=split?-1:0;
 $('divider').setAttribute('role',split?'img':'slider');
 if(!split){$('divider').setAttribute('aria-valuemin',5);$('divider').setAttribute('aria-valuemax',95)}else for(let a of ['min','max','now'])$('divider').removeAttribute('aria-value'+a);
 $('paramTools').hidden=mode!=='params';$('compare').hidden=!flood;$('network').hidden=mode!=='params';
 setSelect('region',[...presets.map(p=>p[+zh])],place);
 const tmp=new Option(T('Map views','选择区域'),'-1');tmp.disabled=true;$('region').append(tmp);$('region').value=String(place);
 name('region',T('Map views','地图区域'));name('variable',T('Parameter','参数图层'));setSelect('variable',layers(),layer);
 $('places').innerHTML=presets.map((a,i)=>'<button>'+(i?'':icon('globe'))+a[+zh]+'</button>').join('');
 [...$('places').children].forEach((b,i)=>b.onclick=()=>choose(i));highlight();
 $('layers').innerHTML=layers().map((v,i)=>'<button aria-pressed="'+(layer===i)+'">'+v+'</button>').join('');
 [...$('layers').children].forEach((b,i)=>b.onclick=()=>{const sx=$('layers').scrollLeft;layer=i;hidePop();ui();$('layers').scrollLeft=sx});
 $('layerDescription').textContent=desc();
 $('legend').hidden=mode!=='params';
 setSelect('a',scenarios(),left);setSelect('b',scenarios(),right);
 $('left').querySelector('b').style.background=colors[left];$('right').querySelector('b').style.background=colors[right];
 setSelect('scope',[T('Global','全球'),T('Leveed catchments','有堤单元'),T('Potentially protected side','潜在受保护侧'),T('China','中国'),T('United States','美国'),T('India','印度')],scope);
 $('loading').textContent=T('Loading map…','正在加载地图…');
 summary();update();
}
function plan(){
 const split=paired()&&layout==='split';
 const w=split?W/2:W;
 span=Math.min(360,Math.max(.26,span));
 const px=span===360?Math.min(w/span,H/153):w/span,cos=Math.max(.24,Math.cos(lat*Math.PI/180));
 scaleY=px/(cos+(1-cos)*Math.min(1,span/135));
 let n=H/scaleY;
 lat=n>=180?0:Math.min(90-n/2,Math.max(-90+n/2,lat));
 if(span===360)lat=12;
 lon=Math.max(-180+span/2,Math.min(180-span/2,lon));
 return {w,split,x:lon-w/px/2,y:lat+n/2,px,py:scaleY,height:n,world:span===360};
}
function screen(x,y){return [(x-view.x)*view.px,(view.y-y)*view.py]}
function point(x,y){return [view.x+(view.split&&x>=view.w?x-view.w:x)/view.px,view.y-y/view.py]}
function bounds(extra=0){
 const result=[];
 for(let j=Math.max(0,Math.floor((90-view.y-extra)/10));j<=Math.min(17,Math.floor((90-view.y+view.height+extra)/10));j++)
 for(let i=Math.max(0,Math.floor((view.x+180-extra)/10));i<=Math.min(35,Math.floor((view.x+span+180+extra)/10));i++){
  const [x,y]=screen(i*10-180,90-j*10);
  result.push({k:j*36+i,x,y})
 }
 return result;
}
function base(near,list){
 ctx.fillStyle='#cee3e8';ctx.fillRect(0,0,view.w,H);
 const [x,y]=screen(-180,90);
 if(near){
  for(let {k,x,y} of list)if(has.b.has(k)){
   const im=request('b'+k);
   if(im)ctx.drawImage(im,x,y,10*view.px+.3,10*view.py+.3)
  }
 }else{
  const im=request('world');if(im)ctx.drawImage(im,x,y,360*view.px,180*view.py)
 }
}
function admin(){
 ctx.lineWidth=span>95?.7:1;ctx.setLineDash(span>95?[]:[4,3]);ctx.strokeStyle='#3a504c80';ctx.beginPath();
 for(const [box,pts] of borders){
  if(box[2]<view.x||box[0]>view.x+view.w/view.px||box[1]>view.y||box[3]<view.y-view.height)continue;
  const inc=span>90?8:span>40?4:2;
  for(let i=0;i<pts.length;i+=inc){
   const x=(pts[i]-view.x)*view.px,y=(view.y-pts[i+1])*view.py;
   if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.lineTo((pts.at(-2)-view.x)*view.px,(view.y-pts.at(-1))*view.py)
 }
 ctx.stroke();ctx.setLineDash([]);
}
function renderDepth(ch,near,list){
 if(!near){
  if(request('depth')){
   const [x,y]=screen(-180,90);
   ctx.drawImage(depthTile('depth',ch),x,y,360*view.px,180*view.py)
  }
  return
 }
 ctx.imageSmoothingEnabled=view.px<145;
 for(let {k,x,y} of list){
  if(!has.d.has(k)||!request('d'+k))continue;
  const snap=a=>Math.round(a*dpi)/dpi;
  ctx.drawImage(depthTile('d'+k,ch),snap(x),snap(y),snap(x+10*view.px)-snap(x),snap(y+10*view.py)-snap(y))
 }
 ctx.imageSmoothingEnabled=true
}
function water(ch,near,list){
 if(!near){
  if(request('water')){
   const [x,y]=screen(-180,90);
   ctx.drawImage(waterTile('water',ch),x,y,360*view.px,180*view.py)
  }
  return;
 }
 const step=view.px<30?4:view.px<56?2:1;
 ctx.imageSmoothingEnabled=view.px<145;
 for(let {k,x,y} of list){
  if(!has.w.has(k)||!request('w'+k))continue;
  const snap=a=>Math.round(a*dpi)/dpi;
  ctx.drawImage(waterTile('w'+k,ch,step),snap(x),snap(y),snap(x+10*view.px)-snap(x),snap(y+10*view.py)-snap(y))
 }
 ctx.imageSmoothingEnabled=true
}
function walk(tile,i,op){
 const j=tile.offset[i],n=tile.count[i];
 for(let l=j;l<j+n;l++){
  const x=((tile.x[l]/120-180)-view.x)*view.px,y=(view.y-90+tile.y[l]/120)*view.py;
  op(x,y,l===j||Math.abs(tile.x[l]-tile.x[l-1])>21600)
 }
}
function drawLine(t,i,path){
 walk(t,i,(x,y,start)=>{if(start)path.moveTo(x,y);else path.lineTo(x,y);if(t.count[i]===1)path.lineTo(x+.15,y)})
}
function network(near,panel){
 const comparing=mode==='compare',old=comparing&&!panel,change=comparing&&metric==='change';
 const ref=comparing?request('reference'):null;
 if(comparing&&!ref)return;
 const type=comparing?(metric==='source'?2:0):layer;
 const palette=change?deltaColors:pal[type],batches=palette.map(()=>[new Path2D(),new Path2D(),new Path2D()]),plain=new Path2D();
 const width=Math.min(4,Math.max(1.5,view.px*.016));
 ctx.lineJoin='round';ctx.lineCap='round';
 if(!near){
  const a=request('mini');if(!a)return;
  const r=Math.max(1.35,view.px*.115);
  // Draw changes on top of the unchanged network at overview scales.
  const changed=[];
  for(let j=0;j<a.length;j+=5){
   const x=((a[j]+.5)/120-180-view.x)*view.px,y=(view.y-90+(a[j+1]+.5)/120)*view.py;
   if(x<-3||x>view.w+3||y<-3||y>H+3)continue;
   const v=old?ref.overview[j/5]:-1;
   const b=change?(v<0?1:1+Math.sign(ref.after[v]-ref.before[v])):
    v>=0?bucket(type,ref.src[v],0,Math.fround(ref.before[v])):
    type===0?overviewBin(a[j+3]):bucket(type,a[j+4],a[j+2]/10000,0);
   if(change&&b!==1){changed.push(x,y,b);continue}
   ctx.fillStyle=palette[b];ctx.fillRect(x-r/2,y-r/2,r,r)
  }
  for(let j=0;j<changed.length;j+=3){
   ctx.fillStyle=palette[changed[j+2]];
   ctx.fillRect(changed[j]-r/2,changed[j+1]-r/2,r,r)
  }
  return
 }
 for(let {k} of bounds(1)){
  if(!has.r.has(k))continue;
  const tile=request('r'+k);if(!tile)continue;
  for(let i=0;i<tile.n;i++){
   if(!tile.count[i])continue;
   const src=tile.src[i],area=tile.area[i];
   if(!src&&(comparing||view.px<85&&area<Math.max(250,150000/view.px)))continue;
   const j=tile.offset[i],x=tile.x[j]/120-180-view.x,y=view.y-90+tile.y[j]/120;
   if(x<-1||x>span+1||y<-1||y>view.height+1)continue;
   const v=old&&src?ref.byId.get(tile.id[i]):undefined;
   const b=change?(v===undefined?1:1+Math.sign(ref.after[v]-ref.before[v])):
    v===undefined?bucket(type,src,tile.frac[i],tile.std[i]):bucket(type,ref.src[v],tile.frac[i],Math.fround(ref.before[v]));
   const path=!src?plain:batches[b][area>=50000?2:area>=3000?1:0];
   drawLine(tile,i,path)
  }
 }
 ctx.strokeStyle='#8faab7';ctx.lineWidth=Math.max(.7,width*.45);ctx.stroke(plain);
 for(let level=0;level<3;level++){
  ctx.lineWidth=width*(.8+.32*level);
  for(const i of change?[1,0,2]:palette.keys()){
   ctx.lineWidth=width*(.8+.32*level)*(change&&i===1?.6:1);
   ctx.strokeStyle=palette[i];ctx.stroke(batches[i][level])
  }
 }
}
function placeNames(){
 if(!labels)return;
 const blocks=[],small=W<760,paired=view.split;
 const overlay=mode==='params'?[$('legend').offsetWidth+28,$('legend').offsetHeight+24]:[small?137:170,small?52:69];
 const label=(x,y,text,size,country=false)=>{
  if(!text||x<10||x>view.w-15||y<15||y>H-15)return;
  ctx.font=(country?'570 ':size>13?'640 ':'500 ')+size+'px -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif';
  const length=ctx.measureText(text).width;
  const tx=country?x-length/2:(x+length+19>view.w?x-length-7:x+7);
  const a=Math.min(x,tx)-6,b=Math.max(x,tx+length)+6;
  if(y<overlay[1]&&(a<overlay[0]||(!paired&&mode!=='params'&&b>view.w-overlay[0])))return;
  if((y>H-210&&b>view.w-64)||(y>H-51&&a<140))return;
  if(mode!=='params'&&Math.abs(y-H/2)<27&&(paired?(a<19||b>view.w-19):(a<ratio*W+20&&b>ratio*W-20)))return;
  if(tx<2||tx+length>view.w-4||blocks.some(r=>r[0]<b&&r[1]>a&&Math.abs(y-r[2])<(small?32:42)))return;
  blocks.push([a,b,y]);
  ctx.lineJoin='round';ctx.strokeStyle='#fffffff2';ctx.lineWidth=3.4;
  ctx.fillStyle=country?'#354e59b5':'#213d4a';ctx.textBaseline='middle';
  ctx.strokeText(text,tx,y);ctx.fillText(text,tx,y);
  if(!country){ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,size>13?3.1:2.5,0,Math.PI*2);ctx.stroke();ctx.fill()}
 };
 if(span>17){
  for(const [name,x,y,rank,cn] of orderedCountries){
   if(!priority.includes(name)&&rank>(span>120?1:span>60?3:5))continue;
   label(...screen(x,y),zh?cn:(name==='United States of America'?'UNITED STATES':name.toUpperCase()),span>100?11.5:13,true)
  }
 }
 if(span<60){
  const limit=span>28?2800000:Math.max(72000,21800000/Math.pow(view.px,1.02));
  for(const [name,,x,y,pop] of cities){
   if(pop<limit)break;
   const [cx,cy]=screen(x,y);
   if(cx<1||cy<1||cx>view.w||cy>H)continue;
   label(cx,cy,cityName(name,x,y),pop>4500000?(small?13:16):pop>1200000?14:12.5)
  }
 }
}
const priority=['China','United States of America','Russia','Brazil','Australia','India','Canada','Indonesia'];
const orderedCountries=[...countries].sort((a,b)=>(a[3]-(priority.includes(a[0])?6:0))-(b[3]-(priority.includes(b[0])?6:0)));
function drawPin(){
 if(!pin)return;
 const [x,y]=screen(pin.x,pin.y);
 if(pin.t&&mode!=='flood'&&pin.t.count[pin.i]){
  const path=new Path2D();drawLine(pin.t,pin.i,path);ctx.lineWidth=8;ctx.strokeStyle='white';ctx.stroke(path);ctx.lineWidth=5;ctx.strokeStyle='#102d48';ctx.stroke(path)
 }
 ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.strokeStyle='white';ctx.lineWidth=3;ctx.fillStyle='#153b4c';ctx.fill();ctx.stroke()
}
function paint(){
 if(!W||!H)return;
 visible.clear();view=plan();
 const split=view.split,flood=mode==='flood',cut=ratio*W;
 const guide=$('guide');
 const tokyo=span<=4 && view.x<140.01 && view.x+span>139.2 && view.y>35.44 && view.y-view.height<35.93;
 const london=span<=4 && view.x<.30 && view.x+span>-.42 && view.y>51.39 && view.y-view.height<51.56;
 let hint=guide.dataset.defaultText;
 if(mode==='params'&&(layer===0||layer===2)&&span<=2.3&&Math.abs(lon-114.25)<.5&&Math.abs(lat-30.57)<.35)hint=T('Wuhan · Yangtze ~200 years, Han ~100 years. Select a reach for details.','武汉 · 长江主城段约 200 年，汉江近汇口段约 100 年。点击河段查看详情。');
 else if(mode==='params'&&(layer===0||layer===2)&&span<=2.3&&Math.abs(lon-121.47)<.45&&Math.abs(lat-31.2)<.3)hint=T('Shanghai · Four Huangpu reaches use the 1,000-year tidal proxy.','上海 · 黄浦江中下游 4 条河段采用 1,000 年防潮代理。');
 else if(mode==='params'&&(layer===0||layer===2)&&span<=2.3&&Math.abs(lon-136.69)<.32&&Math.abs(lat-35.09)<.25)hint=T('Kiso · Two main-stem reaches use a 200-year planning target.','木曾川 · 两条干流河段采用 200 年规划目标。');
 else if(mode==='params'&&london&&(layer===0||layer===2))hint=T('London · Eight Thames reaches use a 1,000-year tidal defence proxy.','伦敦泰晤士河 8 条干流河段采用 1,000 年防潮代理值。');
 else if(mode==='params'&&tokyo&&(layer===0||layer===2))hint=T('Tokyo · The planning proxy changed from 20 to 200 years on 17 reaches. Select a reach for details.','东京都有 17 条河段的规划代理值从 20 年改为 200 年。点击河段查看详情。');
 if(hint&&guide.textContent!==hint)guide.textContent=hint;
 const list=bounds(),near=view.px>17&&list.length<=44,lines=near&&view.px>24&&list.length<=32;
 const isRaster=flood||(mode==='params'&&layer===3),fullDepth=near&&list.length<=12;
 ctx.setTransform(dpi,0,0,dpi,0,0);
 const panels=paired()?2:1;
 for(let p=0;p<panels;p++){
  const start=!p?0:split?view.w:cut,end=p===0&&paired()?(split?view.w:cut):W;
  ctx.save();ctx.beginPath();ctx.rect(start,0,end-start,H);ctx.clip();
  if(p&&split)ctx.translate(view.w,0);
  base(near,list);
  if(flood)renderDepth(p?right:left,fullDepth,list);
  else if(isRaster)water(3,near,list);
  else network(lines,p);
  admin();placeNames();drawPin();

  ctx.restore()
 }
 if(!split&&paired())$('divider').setAttribute('aria-valuenow',Math.round(ratio*100));
 $('stage').style.setProperty('--split',(split?50:ratio*100)+'%');
 $('loading').hidden=![...visible].some(k=>waiting.has(k));
 $('plus').disabled=span<=.26;$('minus').disabled=span>=360;
 const km=111.195*Math.cos(lat*Math.PI/180)/view.px;
 const best=[.1,.2,.5,1,2,5,10,20,25,50,100,200,500,1000,2000,5000,10000].filter(v=>v<=km*Math.min(115,view.w*.38)).pop()||.1;
 $('scale').firstElementChild.style.width=best/km+'px';
 $('scale').lastElementChild.textContent=best<1?(best*1000+' m'):best+' km';
 const res=isRaster?(near&&view.px>=56?T('30″ grid','30″ 网格'):T('Overview · darker areas have more coverage','概览 · 颜色越深表示覆盖比例越高')):(lines?T('30″ representative river traces','30″ 代表性河线'):T('Leveed reaches · zoom in for river traces','有堤河段概览 · 放大查看河道线'));
 const detail=mode==='params'&&layer===3?T('Static partition','静态分区'):mode==='compare'?T('Leveed reaches · 6′','有堤河段 · 6′'):T('6′ parameters','6′ 参数');
 const html=flood?'<span>'+(fullDepth?T('30″ grid · all positive depths','30″ 网格 · 全部正水深'):T('Mean depth of wet cells · 6′ overview','6′ 概览 · 有水像元平均水深'))+'</span>':'<strong>'+detail+'</strong><span class="sep">·</span><span>'+res+'</span>';
 if($('context').innerHTML!==html)$('context').innerHTML=html;
 if(mode==='params'){
  const lg='<strong>'+[T('Return period (years)','重现期（年）'),T('Unprotected fraction','未保护比例'),T('Standard source','标准来源'),T('Static partition','静态分区')][layer]+'</strong><div class="keyList">'+listKeys().map((v,i)=>'<span><b style="background:'+pal[layer][i]+'"></b>'+v+'</span>').join('')+(layer<3&&lines?'<span><b style="background:#8faab7"></b>'+T('No levee predicted','预测无堤')+'</span>':'')+'</div>';
  if($('legend').innerHTML!==lg)$('legend').innerHTML=lg;
 }
 $('coord').textContent=pos(...(hover||[lon,lat]));
}

function popup(x,y,title,caption,rows,foot){
 $('details').innerHTML='<h3>'+title+'</h3><p>'+caption+'</p><dl>'+rows.map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+(foot?'<p>'+foot+'</p>':'');
 const box=$('popup');box.hidden=false;
 const w=box.offsetWidth,h=box.offsetHeight;
 box.style.left=Math.max(10,Math.min(W-w-10,x+w+26<W?x+16:x-w-16))+'px';
 box.style.top=Math.max(10,Math.min(H-h-10,y-h/2))+'px';box.scrollTop=0;update()
}
function reachCard(t,i,offset=0){
 const j=t.offset[i]+(t.count[i]>>1),lo=t.x[j]/120-180,la=90-t.y[j]/120;
 const src=t.src[i],flag=t.flags[i];
 pin={x:lo,y:la,t,i};
 if(mode==='compare'){compareCard(t,i,lo,la,offset);return}
 const tokyo=tokyoReaches.has(t.id[i]);
 const rid=t.id[i],thames=thamesReaches.has(rid),huangpu=huangpuTidal.has(rid),kiso=kisoReaches.has(rid),yangtze=wuhanYangtze.has(rid),han=wuhanHan.has(rid);
 let srcName=[T('Not applicable','无标准'),T('Inferred','推算'),T('Urban study','城市文献'),'FAO','GRDC',T('FLOPROS search','FLOPROS 复搜'),sourceLabels()[2]][src];
 if(catalog.eaReaches.includes(rid))srcName=T('EA AIMS','英国环境署');
 if(tokyo)srcName=T('Urban planning proxy','城市规划代理');
 if(thames||huangpu)srcName=T('Tidal defence proxy','城市防潮体系代理');
 if(kiso)srcName=T('Kiso planning proxy','木曾川规划代理');
 if(yangtze||han)srcName=T('Urban defence system','城市防洪体系代理');
 const disName=['—','Land use','OBS','DSM','RIDGE',T('Width regression','河宽回归')][t.dist[i]];
 const years=a=>Number.isFinite(a)?format(a,5)+T(' yr',' 年'):'—';
 const rows=[['levext',src?T('1 · Leveed','1 · 有堤'):T('0 · No levee','0 · 无堤')],['levfrc',format(t.frac[i],5)],['levstd',years(t.std[i])]];
 const tide=tideRecords[rid];
 if(tide){
  const [estimated,hazard,fluvial,tidal,combined,selection,fluvialStage,tidalStage,combinedStage]=tide;
  const criterion=(value,phase)=>value==null?'—':years(value)+(phase==='planning'?T(' · plan',' · 规划'):'');
  const kind={fluvial:T('River flood','河洪'),tidal:hazard==='surge'?T('Storm surge','风暴潮'):T('Tidal','防潮'),combined:T('Combined','综合'),equal:T('River = tide','河洪与防潮相同')}[selection];
  rows.push([rid===5364655?T('Flood / drainage','防洪排涝设计'):T('River flood design','河洪设计'),criterion(fluvial,fluvialStage)],
   [hazard==='surge'?T('Storm surge design','防风暴潮设计'):T('Tidal design','挡潮设计'),criterion(tidal,tidalStage)]);
  if(combined!=null)rows.push([T('Combined design','综合设计'),criterion(combined,combinedStage)]);
  rows.push([T('Selected criterion','采用标准'),kind],[T('Inferred (separate)','独立推算'),years(estimated)]);
 }
 if(src)rows.push([T('Standard source','标准来源'),srcName],[T('Distance source','堤距来源'),zh&&t.dist[i]===1?'土地利用':disName],['std_model',years(Math.max(2,t.std[i]))],['levstd-fropros',years(t.flo[i])]);
 rows.push([T('Upstream area','上游汇水面积'),format(t.area[i],1)+' km²']);
 const notes=[];
 if(catalog.unitTraces.includes(rid))notes.push(T('Channel reconstructed within this unit catchment from 30″ cells and upstream area. The downstream link is unverified.','根据本单元集水区内的 30″ 像元和上游汇水面积重建河线，跨单元下游连接尚未核实。'));
 if(!t.count[i])notes.push(T('No verified river trace. The marker shows the model reference point.','无已核验的河道线，标记表示模型代表点。'));
 else if(t.count[i]===1)notes.push(T('A single 30″ cell represents this reach.','该河段由单个 30″ 像元表示。'));
 if(src){
  if(rid===5364655)notes.push(T('Xiamen · Yundang Lake outlet. The West Dike gate uses a 200-year tidal criterion as the model proxy. The 50-year design applies to flood control and drainage.','厦门筼筜湖出口。西堤闸挡潮设计 200 年用作本轮代理，50 年为防洪排涝设计。'));
  else if(rid===5359110)notes.push(T('Tianjin · Haihe mouth. Only the terminal reach uses the 200-year tide gate proxy. The independent estimate is not a documented river design.','天津海河口。仅出口河段采用 200 年防潮闸设计代理。独立推算值不代表文献河洪标准。'));
  else if(thames)notes.push(T('Based on central London’s storm tide defences. River flood protection may differ.','取自伦敦中心区的风暴潮防护标准，实际河洪防护能力可能不同。'));
  else if(tokyo)notes.push(T('The authors assigned this value to 17 reaches in Tokyo.','作者选用的东京都规划代理值。'));
  else if(huangpu)notes.push(T('Middle and lower Huangpu. The tidal protection standard may differ from the river flood standard.','黄浦江中下游采用防潮标准，纯河洪标准可能不同。'));
  else if([3783900,3785700].includes(rid))notes.push(T('St Petersburg, Neva mouth. The 1,000-year storm surge barrier design is a system proxy. River flood protection may differ. The independent estimate is 347 years.','圣彼得堡涅瓦河口采用 1,000 年防风暴潮屏障设计值作为体系代理，不代表纯河洪标准。独立推算值约为 347 年。'));
  else if([1026408,1024608,1022808].includes(rid))notes.push(rid===1026408?T('Queensborough dikes on the lower Fraser. Historical design proxy for the tidal reach.','弗雷泽河下游感潮段，采用 Queensborough 堤防历史设计代理值。'):T('Richmond, Fraser South Arm. The planning proxy accounts for river floods and coastal high water.','列治文弗雷泽河南汊，规划代理值综合考虑河洪与沿海高潮位。'));
  else if([5411379,5413179,5414980].includes(rid))notes.push(T('Nantong urban Yangtze dike. The planning target covers river floods and tides.','南通城区长江主江堤防洪防潮规划标准，不推及海堤和洲堤。'));
  else if([5528324,5526524,5524724,5522924].includes(rid))notes.push(T('Seoul, Han River main stem. Design high-water planning proxy.','首尔汉江干流，采用设计洪水位对应的规划代理值。'));
  else if(rid===1040924)notes.push(T('Lower Alameda Creek. Approximate historical conveyance, not a current levee certification.','阿拉米达溪下游历史行洪能力近似值，当前堤防认证情况待核。'));
  else if(rid===3229585)notes.push(T('Urban proxy from the River Wey plan in Byfleet. Its applicability to this Thames reach needs review.','采用 Byfleet 的 Wey 河工程规划作为城市代理，对本泰晤士河段的适用性待核。'));
  else if([3537418,3539218].includes(rid))notes.push(T('Vienna Danube system proxy. Local protection can differ by bank and reach.','维也纳多瑙河体系代理，两岸及上下游实际防护能力可能不同。'));
  else if(kiso)notes.push(T('Kiso main stem. The planning target does not establish current protection.','木曾川干流规划目标，实际防护能力有待核实。'));
  else if(yangtze||han)notes.push((yangtze?T('Yangtze','长江'):T('Han River','汉江'))+T(' in Wuhan. Approximate system protection.','武汉段，采用防洪体系的近似防御能力。'));
  else if(flag&1)notes.push(T('Planning criterion.','规划标准。'));
  if(proxyNote(flag))notes.push(proxyNote(flag));
  if(tide&&tide.slice(2,5).filter(Number.isFinite).length>1)notes.push(T('levstd uses the highest applicable criterion.','levstd 取适用标准中的最大值。'));
  if([5292674,5294474].includes(rid))notes.push(T('The trained Shenzhen River channel has 50-year protection. The 200-year municipal target is a plan.','深圳河已治理段防洪能力为 50 年。200 年为规划目标。'));
  if(rid===5366452)notes.push(T('Shixun gate design at the Tongan outlet. The 200-year check is separate.','同安石浔水闸按设计值取用，另有 200 年校核值。'));
  if(rid===1958875)notes.push(T('Mystic River floodwall proposal for 2070. The gate and pump design is separate.','Mystic 河口采用 2070 年情景拟建防洪墙标准。闸泵另有设计要求。'));
  if(tide)notes.push(T('The r42 simulation excludes tidal forcing and gate operations.','r42 模拟未考虑潮汐边界或闸门操作。'));
  if(flag&2)notes.push(T('Mainstem proxy.','主干代理。'));
  if(src===6)notes.push(T('Two years assigned because inputs were missing.','输入缺失，标准回退为 2 年。'));
  if(t.std[i]<2)notes.push(T('The hydraulic conversion uses a two-year minimum.','水力换算采用 2 年下限。'));
  if(!Number.isFinite(t.flo[i]))notes.push(T('No matched FLOPROS value.','无有效 FLOPROS 匹配值。'));
 }else notes.push(T('The unprotected fraction is 1 by convention. No protection standard applies.','无堤河段未保护比例按约定取 1，防洪标准不适用。'));
 popup(...screen(lo,la),T('Reach ','河段 ')+t.id[i],pos(lo,la),rows,notes.join(' '));
}
async function byID(id){
 hidePop();const token=seq;
 const k=Math.floor(id/180000)+36*Math.floor(id%1800/100);
 if(mode==='compare')await load('reference');
 const t=has.r.has(k)?await load('r'+k):null;
 if(token!==seq)return;
 const i=t?t.id.indexOf(id):-1;
 if(i<0){notify(T('Reach ID not found in the CaMa network.','CaMa 河网中未找到该河段 ID。'));return}
 const j=t.offset[i]+(t.count[i]>>1);
 if(mode!=='compare')mode='params';if(layer===3)layer=0;
 lon=t.x[j]/120-180;lat=90-t.y[j]/120;span=1.4;place=-1;ui();view=plan();reachCard(t,i);
}
async function inspect(x,y){
 const [lo,la]=point(x,y);hidePop();const token=seq;
 if(lo<-180||lo>=180||la>90||la<=-90){notify(T('Outside the mapped area.','超出制图范围。'));return}
 const rx=Math.floor((lo+180)*120),ry=Math.floor((90-la)*120);
 const k=Math.floor(ry/1200)*36+Math.floor(rx/1200);
 if(mode==='flood'||(mode==='params'&&layer===3)){
  const t=has.w.has(k)?await load('w'+k):null;
  if(token!==seq)return;
  const flag=t?t[(ry%1200)*1200+(rx%1200)]:0;
  const px=(rx+.5)/120-180,py=90-(ry+.5)/120;pin={x:px,y:py};
  const zone=[T('No data','无数据'),T('Potentially protected','潜在受保护侧'),T('River side','河流侧'),T('Non-leveed unit','无堤单元')][flag>>4];
  if(mode==='flood'){
   if(!(flag&1)){popup(x,y,T('No common data','无共同有效数据'),pos(px,py),[[T('Static zone','静态分区'),zone]],T('Depth is unavailable here.','此处无可比较的水深。'));return}
   const raw=has.d.has(k)?await load('d'+k):null;
   if(token!==seq)return;
   const depths=depthAt(raw,(ry%1200)*1200+(rx%1200));
   const delta=depths[right]-depths[left];
   const metres=v=>v===0?'0 m':v<.001?'&lt;0.001 m':v.toFixed(3)+' m';
   const cells=scenarios().map((s,i)=>[s,metres(depths[i])]);
   const sign=delta>0?'+':delta<0?'−':'';
   const diff=Math.abs(delta)>0&&Math.abs(delta)<.001?sign+Math.abs(delta).toPrecision(2)+' m':sign+metres(Math.abs(delta));
   cells.push([T('Right − left','右图 − 左图'),diff],[T('Static zone','静态分区'),zone]);
   popup(x,y,T('100-year depth','百年一遇水深'),pos(px,py)+' · 30″',cells,T('The difference uses the original cell values before rounding.','差值由显示舍入前的原始像元水深计算。'));return
  }
  popup(x,y,T('30″ grid cell','30″ 像元'),pos(px,py),[[T('Static zone','静态分区'),zone]],T('This terrain partition is independent of flood depth.','该地形分区独立于淹没水深。'));
  return
 }
 if(view.px<=24||bounds().length>32){
  lon=lo;lat=la;span=Math.min(9,span/3);place=-1;highlight();update();return;
 }
 const offset=view.split&&x>=view.w?view.w:0;
 x-=offset;
 if(mode==='compare')await load('reference');
 if(token!==seq)return;
 const candidates=bounds(1).filter(o=>has.r.has(o.k)&&x>=o.x-view.px-22&&x<=o.x+11*view.px+22&&y>=o.y-view.py-22&&y<=o.y+11*view.py+22);
 const data=await Promise.all(candidates.map(o=>load('r'+o.k)));
 if(token!==seq)return;
 let best=17**2,chosen;
 for(const t of data){
  for(let i=0;i<t.n;i++){
   if(!t.count[i]||(!t.src[i]&&(mode==='compare'||view.px<85&&t.area[i]<Math.max(250,150000/view.px))))continue;
   const j=t.offset[i];
   if(Math.abs(t.x[j]/120-180-lo)>1.1||Math.abs(90-t.y[j]/120-la)>1.1)continue;
   let a,b;
   walk(t,i,(u,v,first)=>{
    if(first){a=u;b=v}
    const dx=u-a,dy=v-b;
    const s=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
    const score=(x-a-dx*s)**2+(y-b-dy*s)**2+(t.src[i]?0:3);
    if(score<best){best=score;chosen=[t,i]}
    a=u;b=v
   })
  }
 }
 if(chosen)reachCard(...chosen,offset);else notify(T('Select a visible river line or search for a reach ID.','请点击可见的河道线，或搜索河段 ID。'))
}
function failure(){notify(T('Unable to read that tile. Check the data folder.','读图失败，请检查数据目录。'))}
function moveTo(x,y,width){
 place=-1;lon=x;lat=y;span=width;hidePop();highlight();
}
function zoom(f,x=view.w/2,y=H/2){
 const p=point(x,y),old=view;
 if(old.split&&x>=old.w)x-=old.w;
 const next=Math.min(360,Math.max(.26,span*f));
 span=next;lon=p[0]-(x-old.w/2)*span/old.w;
 const ph=plan().height;
 lat=p[1]+(y/H-.5)*ph;
 hidePop();highlight();update()
}
function setScenario(side){
 const n=Number($(side).value);
 if(side==='a'){if(n===right)right=left;left=n}
 else {if(n===left)left=right;right=n}
 hidePop();ui();
}
function setRatio(n){ratio=Math.min(.95,Math.max(.05,n));update()}
const stage=$('stage'),map=$('map'),divider=$('divider');
const rel=e=>{const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
const touches=new Map();let drag=null,sliding=false;
function grab(){
 const p=[...touches.values()];
 drag={x:p[0][0],y:p[0][1],lon,lat,px:view.px,py:view.py,span,pinch:p.length>1?Math.max(10,Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])):0,moved:p.length>1}
}
map.onpointerdown=e=>{
 if(e.button!==0)return;
 touches.set(e.pointerId,rel(e));map.setPointerCapture(e.pointerId);grab();$('tip').hidden=true;
};
map.onpointermove=e=>{
 const [x,y]=rel(e);
 if(touches.has(e.pointerId)&&drag){
  touches.set(e.pointerId,[x,y]);
  if(drag.pinch&&touches.size>=2){
   const [a,b]=[...touches.values()];
   span=drag.span*drag.pinch/Math.max(8,Math.hypot(a[0]-b[0],a[1]-b[1]));
  }else{
   const dx=x-drag.x,dy=y-drag.y;
   if(!drag.moved&&Math.abs(dx)+Math.abs(dy)<4)return;
   lon=drag.lon-dx/drag.px;lat=drag.lat+dy/drag.py;place=-1;
  }
  drag.moved=true;hover=null;hidePop();highlight();update()
 }else if(e.pointerType!=='touch'){
  hover=point(x,y);$('coord').textContent=pos(...hover);
  if(view.split&&!pin){
   const tip=$('tip');tip.hidden=false;
   tip.style.setProperty('--x',(x%view.w)+'px');tip.style.setProperty('--y',y+'px')
  }
 }
};
map.onpointerleave=()=>{hover=null;$('tip').hidden=true;$('coord').textContent=pos(lon,lat)};
map.onpointerup=e=>{
 if(!touches.has(e.pointerId))return;
 touches.delete(e.pointerId);
 if(drag&&!drag.moved)inspect(...rel(e)).catch(failure);
 drag=null;
 if(touches.size){grab();drag.moved=true}
};
map.onpointercancel=()=>{touches.clear();drag=null};
map.addEventListener('wheel',e=>{
 e.preventDefault();const dy=Math.max(-155,Math.min(155,e.deltaY*(e.deltaMode?15:1)));
 zoom(Math.exp(dy*(e.ctrlKey?.02:.003)),...rel(e));
},{passive:false});
map.ondblclick=e=>zoom(.5,...rel(e));
map.onkeydown=e=>{
 const step=span*.10;
 if(e.key==='+'||e.key==='=')zoom(.6);
 else if(e.key==='-')zoom(1.65);
 else if(e.key==='Enter')inspect(view.w/2,H/2).catch(failure);
 else if(e.key.startsWith('Arrow')){
  moveTo(lon+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),lat+step*((e.key==='ArrowUp')-(e.key==='ArrowDown')),span);
 }else return;
 e.preventDefault()
};
divider.onpointerdown=e=>{if(layout==='swipe'){sliding=true;divider.setPointerCapture(e.pointerId);hover=null;hidePop()}};
divider.onpointermove=e=>{if(sliding)setRatio(rel(e)[0]/W)};
divider.onpointerup=divider.onpointercancel=()=>sliding=false;
divider.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setRatio(ratio+(e.key==='ArrowLeft'?-.035:.035))}};
function reset(){choose(place<0?1:place)}
function expand(){
 const active=$('frame').classList.toggle('expanded');
 $('fullscreen').innerHTML=icon(active?'contract':'expand');
 $('fullscreen').setAttribute('aria-pressed',active);hidePop();
}
$('region').onchange=e=>choose(Number(e.target.value));
$('variable').onchange=e=>{layer=Number(e.target.value);hidePop();ui()};
$('plus').onclick=()=>zoom(.6);$('minus').onclick=()=>zoom(1/.6);$('home').onclick=reset;
$('fullscreen').onclick=expand;$('closePop').onclick=hidePop;
$('a').onchange=()=>setScenario('a');$('b').onchange=()=>setScenario('b');
$('scope').onchange=e=>{scope=Number(e.target.value);summary()};
$('split').onclick=()=>setLayout('split');$('swipe').onclick=()=>setLayout('swipe');
$('floodTab').onclick=()=>setMode('flood');$('paramsTab').onclick=()=>setMode('params');
$('labels').onchange=e=>{labels=e.target.checked;update()};
$('lang').onclick=()=>{zh=!zh;refreshView()};
const search=$('search'),results=$('results');
let selected=-1;
function dismiss(){results.hidden=true;selected=-1}
function showResults(){
 const q=search.value.trim().toLowerCase();
 selected=-1;results.replaceChildren();
 const add=(a,b,fn)=>{
  const item=document.createElement('button');item.innerHTML='<span>'+esc(a)+'</span><small>'+esc(b)+'</small>';
  item.onclick=()=>{search.value='';search.blur();dismiss();fn()};results.append(item);
 };
 if(/^#?\d{1,8}$/.test(q)){
  const id=Number(q.replace('#',''));add(T('Reach ','河段 ')+id,T('6′ network','6′ 河网'),()=>byID(id).catch(failure));
 }else if(/^[-+]?\d+(\.\d+)?\s*[,， ]\s*[-+]?\d+(\.\d+)?$/.test(q)){
  const [x,y]=q.split(/\s*[,， ]\s*/).map(Number);if(Math.abs(x)<=180&&Math.abs(y)<=90)add(pos(x,y),T('Coordinates','经纬度'),()=>moveTo(x,y,2))
 }else{
  presets.forEach(([en,cn],i)=>{if((en+' '+cn).toLowerCase().includes(q))add(zh?cn:en,T('Map view','地图视图'),()=>choose(i))});
  if(q){
   for(const [city,country,x,y] of cities){
    if(results.children.length>=9)break;
    if(city.toLowerCase().startsWith(q)||(cnNames[city]||'').startsWith(q))add(cityName(city,x,y),country,()=>moveTo(x,y,2.5))
   }
  }
 }
 if(!results.children.length)results.innerHTML='<div>'+T('Try a city, reach ID or longitude, latitude.','请输入城市、河段 ID 或经度、纬度。')+'</div>';
 results.hidden=false;
}
search.oninput=search.onfocus=showResults;
search.onkeydown=e=>{
 if(e.key==='Escape'){e.stopPropagation();dismiss();search.blur();return}
 if(results.hidden)return;
 const all=results.querySelectorAll('button');
 if(!all.length)return;
 if(e.key==='Enter'){e.preventDefault();all[Math.max(0,selected)].click()}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();selected=(selected+(e.key==='ArrowDown'?1:-1)+all.length)%all.length;
  all.forEach((v,i)=>v.classList.toggle('focus',selected===i));all[selected].scrollIntoView({block:'nearest'})
 }
};
document.addEventListener('pointerdown',e=>{if(!$('searchBox').contains(e.target))dismiss()});
document.addEventListener('focusin',e=>{if(!$('searchBox').contains(e.target))dismiss()});
document.addEventListener('keydown',e=>{
 if($('method').open)return;
 if(e.key==='Escape'){if(pin)hidePop();else if($('frame').classList.contains('expanded'))expand()}
 if(e.key==='/'&&document.activeElement!==search&&!$('frame').classList.contains('expanded')){e.preventDefault();search.focus()}
});
function methods(){
 const content=zh?[
 ['河段与堤防','GloLevee 结合堤防调查、地形和土地利用等信息，识别有堤河段。参数按 CaMa-Flood 的 6 角分单元集水区计算。地图用 30 角秒代表性河线展示河道走向，实际堤线位置可能不同。'],
 ['未保护比例','根据河道至堤防的距离和洪泛区地形，估算河流侧未受保护的面积比例（levfrc）。堤后区域只是潜在受保护侧，洪水仍可能淹没该区域。'],
 ['防洪标准','优先采用适用的文献标准，缺少记录时根据洪水暴露和经济条件推算。河洪和防潮标准同时适用时，取较大值作为 levstd。缺少推算输入时回退至 2 年，并单独标记。'],
 ['版本对比','左图为 r42，右图为 2026 年 12 月 27 日更新的参数。变化图显示新版重现期减去 r42 重现期。文献标准包括规划和区域代理。百年一遇水深图仍采用 r42 的 UP3 结果。'],
 ['百年一遇水深','用 1979–2025 年 GloFAS 径流驱动 CaMa-Flood，估算年超越概率为 1% 的洪水水深。比较无堤防、FLOPROS 和 GloLevee 三种情景。概览显示有水像元的平均水深，放大后可查看 30 角秒像元。模拟不包含潮汐过程。']
 ]:[
 ['Rivers and levees','GloLevee uses levee inventories, terrain and land use to identify leveed reaches. Parameters apply to 6 arcmin CaMa-Flood unit catchments. The 30 arcsec lines trace representative river channels. Actual levees may follow different paths.'],
 ['Unprotected fraction','Channel-to-levee distances and floodplain topography determine the fraction of land on the unprotected river side (levfrc). Land behind a levee can still flood.'],
 ['Protection standard','GloLevee uses reported standards where available and estimates the rest from flood exposure and economic conditions. Where both river and tidal standards apply, the higher value sets levstd. A separate flag marks the two-year fallback for missing inputs.'],
 ['Comparing releases','The left map shows r42 and the right map shows the 27 December 2026 update. The change map shows the updated return period minus r42. Reported values include regional proxies and plans. Flood depths still use the r42 UP3 simulation.'],
 ['100-year flood depth','CaMa-Flood simulations driven by GloFAS runoff for 1979–2025 yield local flood depths with a 1% annual chance of exceedance. Compare no levees, FLOPROS and GloLevee on the same scale. The overview averages wet cells. Zoom in for 30 arcsec depths. The simulations do not model tides.']
 ];
 $('notes').innerHTML=content.map(([k,v])=>'<h3>'+k+'</h3><p>'+v+'</p>').join('')+
 '<p><a href="https://doi.org/10.5281/zenodo.19199679" target="_blank" rel="noopener">RIDGE · Khanh et al.</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">CC BY-NC 4.0</a></p>'+
 '<small>'+T('Research preview. These simulations do not provide flood forecasts or engineering design guidance.','科研预览。模拟结果不能作为实时洪水预警或工程设计依据。')+'</small>';
 $('method').showModal();$('method').scrollTop=0
}
$('info').onclick=$('help').onclick=methods;$('closeHelp').onclick=()=>$('method').close();
$('method').onclick=e=>{if(e.target===$('method'))$('method').close()};
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;dpi=Math.min(2,window.devicePixelRatio||1);
 map.width=Math.round(W*dpi);map.height=Math.round(H*dpi);
 if(pin&&pin.t){view=plan();reachCard(pin.t,pin.i)}else if(pin)hidePop();
 update()
}
new ResizeObserver(resize).observe(stage);
if(window.innerWidth<620){layout='swipe';span=6}
const query=new URLSearchParams(location.search);
zh=query.get('lang')==='zh';
if(query.get('view')==='flood')mode='flood';
if(query.get('view')==='compare')mode='compare';
if(['source','change'].includes(query.get('metric')))metric=query.get('metric');
if(query.get('layout')==='swipe')layout='swipe';
if(query.get('layout')==='split')layout='split';
if(query.get('region')==='world'){place=0;[lon,lat,span]=presets[0].slice(2)}
const review=query.get('view');
if(Object.hasOwn(reviewViews,review)){
 mode='params';place=-1;[lon,lat,span]=reviewViews[review];
 if(window.innerWidth<720)span*=.68;
}
resize();ui();paint();
if(/^\d{1,8}$/.test(query.get('reach')||''))byID(Number(query.get('reach'))).catch(failure);

