'use strict';
let depth=true,zh=false,mode='flood',layout='split',layer=2,left=0,right=2,ratio=.50,labels=true;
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
// Reviewed tidal systems: independent estimate, hazard type, documented flood criterion.
const tideRecords={"1022808":[164.51,"combined",null,500.0,"combined"],"1024608":[437.91,"combined",null,500.0,"combined"],"1026408":[411.54,"combined",null,500.0,"combined"],"1958875":[1000.0,"tidal",null,100.0,"tidal"],"3076567":[1000.0,"tidal",100.0,200.0,"tidal"],"3087381":[1000.0,"tidal",100.0,200.0,"tidal"],"3173740":[116.73,"combined",null,200.0,"combined"],"3180985":[802.91,"tidal",null,1000.0,"tidal"],"3182785":[1000.0,"tidal",null,1000.0,"tidal"],"3186368":[445.15,"tidal",null,200.0,"tidal"],"3186384":[839.78,"tidal",null,200.0,"tidal"],"3186388":[81.51,"tidal",null,200.0,"tidal"],"3191785":[1000.0,"tidal",100.0,200.0,"tidal"],"3193585":[1000.0,"tidal",100.0,200.0,"tidal"],"3229591":[255.5,"combined",null,300.0,"combined"],"3233162":[442.24,"tidal",200.0,200.0,"equal"],"3233185":[1000.0,"tidal",null,1000.0,"tidal"],"3234985":[1000.0,"tidal",null,1000.0,"tidal"],"3236785":[1000.0,"tidal",null,1000.0,"tidal"],"3238584":[1000.0,"tidal",null,1000.0,"tidal"],"3238585":[1000.0,"tidal",null,1000.0,"tidal"],"3240384":[1000.0,"tidal",null,1000.0,"tidal"],"3240392":[139.26,"tidal",null,200.0,"tidal"],"3242184":[799.14,"tidal",null,1000.0,"tidal"],"3243985":[244.92,"tidal",null,1000.0,"tidal"],"3245773":[103.22,"tidal",null,200.0,"tidal"],"3245774":[69.09,"tidal",null,200.0,"tidal"],"3245785":[346.01,"tidal",null,1000.0,"tidal"],"3783900":[346.94,"surge",null,1000.0,"tidal"],"3785700":[346.94,"surge",null,1000.0,"tidal"],"5278268":[346.94,"tidal",300.0,200.0,"fluvial"],"5278269":[346.94,"tidal",300.0,200.0,"fluvial"],"5280069":[346.94,"tidal",300.0,200.0,"fluvial"],"5281869":[346.94,"tidal",300.0,200.0,"fluvial"],"5283677":[346.94,"tidal",null,200.0,"tidal"],"5359110":[346.94,"tidal",null,200.0,"tidal"],"5364655":[346.94,"tidal",50.0,200.0,"tidal"],"5366452":[346.94,"tidal",50.0,100.0,"tidal"],"5391557":[89.05,"tidal",20.0,50.0,"tidal"],"5393357":[73.8,"tidal",20.0,50.0,"tidal"],"5395156":[58.75,"tidal",20.0,50.0,"tidal"],"5402398":[346.94,"combined",null,100.0,"combined"],"5411379":[44.48,"combined",null,100.0,"combined"],"5413179":[66.51,"combined",null,100.0,"combined"],"5414980":[46.82,"combined",null,100.0,"combined"],"5425787":[346.94,"tidal",null,1000.0,"tidal"],"5425788":[346.94,"tidal",null,1000.0,"tidal"],"5427586":[346.94,"tidal",null,1000.0,"tidal"],"5427587":[346.94,"tidal",null,1000.0,"tidal"]};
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
const layers=()=>[T('Levee presence','堤防分布'),T('Unprotected fraction','未保护比例'),T('Protection standard','防洪标准'),T('Standard source','标准来源'),T('Protected side','潜在保护侧')];
const desc=()=>[T('levext · Predicted presence on each reach','levext · 河段堤防存在性预测'),T('levfrc · Unprotected river-side fraction, including RIDGE','levfrc · 纳入 RIDGE 堤距的河流侧未保护比例'),T('levstd · Merged return period in years','levstd · 融合防洪标准，单位为年'),T('Evidence used for the merged standard','融合防洪标准的赋值依据'),T('Static topographic partition, independent of water depth','静态地形分区，与水深无关')][layer];
const pal=[['#0c8378'],['#204b91','#357fb1','#50b8b3','#eab956','#ce653b','#963939'],['#559cca','#2a81a9','#147b74','#ddb13e','#d67339','#a53248'],['#067d6e','#4483c0','#c66832'],['#cf7a33']];
const srcColors=pal[3];
const cuts=[[],[.05,.1,.25,.5,.75],[5,10,25,50,100]];
function bucket(type,source,frac,std){
 if(type===0)return 0;
 if(type===3)return source===6?2:source===1?1:0;
 const value=type===1?frac:std;let i=0;
 while(i<5&&value+1e-7>=cuts[type][i])i++;
 return i;
}
function listKeys(){
 return [[T('Leveed','有堤')],['<5%','5–<10%','10–<25%','25–<50%','50–<75%','≥75%'],['<5','5–<10','10–<25','25–<50','50–<100','≥100'],[T('Reported','文献'),T('Inferred','推算'),T('Fallback','缺失回退')],[T('Potentially protected land','潜在受保护区')]][layer];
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
 if(m!==mode){mode=m;hidePop()}
 ui();
}
function setLayout(t){
 if(layout===t)return;
 if(span<270)span=Math.min(360,span*(t==='split'?.5:2));
 layout=t;ratio=.5;hidePop();ui()
}
function summary(){
 const values=catalog.regions[scope];
 const change=(values[right]/values[left]-1)*100;
 const mult=scope<=2?1e6:1e3;
 const units=scope<=2?T('M km²','百万 km²'):T('k km²','千 km²');
 const label=scenarios();
 $('bars').innerHTML=values.map((v,i)=>'<div class="row"><span>'+label[i]+'</span><div class="track"><b style="background:'+colors[i]+';width:'+v/Math.max(...values)*100+'%"></b></div><strong>'+(v/mult).toFixed(2)+' <small>'+units+'</small></strong></div>').join('');
 $('change').innerHTML='<strong>'+(change<0?'−':'+')+Math.abs(change).toFixed(2)+'%</strong><p>'+T('Change in flooded area for '+label[right]+' relative to '+label[left].toLowerCase().replace('flopros','FLOPROS').replace('glolevee','GloLevee')+'.',label[right]+' 相对'+label[left]+'的淹没面积变化。')+'</p>';
 $('scopeNote').textContent=T('The totals use the selected reporting area and stay fixed as you pan or zoom. Permanent water is included.','按所选统计范围汇总，平移或缩放地图不改变这些数字。保留永久水体。');
 $('sourceKey').innerHTML=[T('Reported','文献'),T('Inferred','推算'),T('Fallback','缺失回退')].map((v,i)=>{
  const f=[catalog.leveed-catalog.sources.B-catalog.sources.fallback_2yr,catalog.sources.B,catalog.sources.fallback_2yr][i];
  document.querySelectorAll('.parts div')[i].style.cssText='width:'+100*f/catalog.leveed+'%;background:'+srcColors[i];
  return '<span><b style="background:'+srcColors[i]+'"></b>'+v+' '+format(f)+' ('+(100*f/catalog.leveed).toFixed(2)+'%)</span>';
 }).join('')
}
function ui(){
 const flood=mode==='flood',split=layout==='split';
 document.documentElement.lang=zh?'zh-CN':'en';
 document.querySelectorAll('[data-en]').forEach(e=>e.textContent=zh?e.dataset.zh:e.dataset.en);
 document.body.classList.toggle('param',!flood);
 document.body.classList.toggle('swiping',flood&&!split);
 $('floodTab').setAttribute('aria-pressed',flood);$('paramsTab').setAttribute('aria-pressed',!flood);
 document.body.classList.toggle('depth',flood&&depth);
 $('depthKey').hidden=!flood||!depth;
 $('depthMode').setAttribute('aria-pressed',depth);$('extentMode').setAttribute('aria-pressed',!depth);
 $('swatches').innerHTML=depthColors.map(c=>'<b style="background:'+c+'"></b>').join('');
 $('ticks').innerHTML=['0','0.1','0.5','1','2','5','≥10'].map((v,i)=>'<span style="left:'+(i===6?93:i*100/7)+'%">'+v+'</span>').join('');
 $('release').textContent=flood?T('r41 · Earlier standards','r41 · 更新前的标准'):T('Updated 20 Dec 2026','2026 年 12 月 20 日更新');
 $('heading').textContent=flood?(depth?T('100-year flood depth','百年一遇淹没水深'):T('100-year flood extent','百年一遇淹没范围')):T('Levee parameters','河段堤防参数');
 $('guide').textContent=flood?(split?T('Pan and zoom both maps together. Select a point to compare flood extent.','两张地图同步平移和缩放。点击任意位置，比较各情景的淹没状态。'):T('Drag the divider to reveal each scenario. Select a point to compare.','左右拖动分界线，点击地图比较同一像元的淹没状态。')):(layer===4?T('Select a pixel to check its position relative to the levee.','点击像元查看静态分区。'):T('Choose a layer, then select a river reach to inspect its parameters.','切换图层，点击河段查看参数和来源。'));
 $('search').placeholder=T('Search city or reach ID','搜索城市或河段 ID');
 if(flood&&depth)$('guide').textContent=split?T('Both maps use the same depth scale. Select a point to compare water depths.','两图采用同一水深色标，点击地图可比较三个情景的水深和左右差值。'):T('Drag the divider to compare water depths. Select a point for values in metres.','左右拖动分界线，点击地图读取同一像元的水深和差值，单位为米。');
 $('guide').dataset.defaultText=$('guide').textContent;
 const titles={search:$('search').placeholder,split:T('Side by side','并排对照'),swipe:T('Swipe','卷帘对照'),plus:T('Zoom in','放大'),minus:T('Zoom out','缩小'),home:T('Reset view','重置视图'),fullscreen:T('Toggle full map','切换全屏'),divider:split?T('Synchronized maps','两图联动'):T('Drag to compare','拖动对比'),map:$('heading').textContent,a:T('Left scenario','左侧情景'),b:T('Right scenario','右侧情景'),scope:T('Reporting area','统计范围'),closeHelp:T('Close','关闭'),closePop:T('Close','关闭')};
 for(const [k,v] of Object.entries(titles))name(k,v);
 $('split').setAttribute('aria-pressed',split);$('swipe').setAttribute('aria-pressed',!split);
 $('divider').tabIndex=split?-1:0;
 $('divider').setAttribute('role',split?'img':'slider');
 if(!split){$('divider').setAttribute('aria-valuemin',5);$('divider').setAttribute('aria-valuemax',95)}else for(let a of ['min','max','now'])$('divider').removeAttribute('aria-value'+a);
 $('paramTools').hidden=flood;$('compare').hidden=!flood;$('network').hidden=flood;
 setSelect('region',[...presets.map(p=>p[+zh])],place);
 const tmp=new Option(T('Map views','选择区域'),'-1');tmp.disabled=true;$('region').append(tmp);$('region').value=String(place);
 name('region',T('Map views','地图区域'));name('variable',T('Parameter','参数图层'));setSelect('variable',layers(),layer);
 $('places').innerHTML=presets.map((a,i)=>'<button>'+(i?'':icon('globe'))+a[+zh]+'</button>').join('');
 [...$('places').children].forEach((b,i)=>b.onclick=()=>choose(i));highlight();
 $('layers').innerHTML=layers().map((v,i)=>'<button aria-pressed="'+(layer===i)+'">'+v+'</button>').join('');
 [...$('layers').children].forEach((b,i)=>b.onclick=()=>{const sx=$('layers').scrollLeft;layer=i;hidePop();ui();$('layers').scrollLeft=sx});
 $('layerDescription').textContent=desc();
 $('legend').hidden=flood;
 setSelect('a',scenarios(),left);setSelect('b',scenarios(),right);
 $('left').querySelector('b').style.background=colors[left];$('right').querySelector('b').style.background=colors[right];
 setSelect('scope',[T('Global','全球'),T('Leveed catchments','有堤单元'),T('Potentially protected side','潜在受保护侧'),T('China','中国'),T('United States','美国'),T('India','印度')],scope);
 $('loading').textContent=T('Loading map…','正在加载地图…');
 summary();update();
}
function plan(){
 const split=mode==='flood'&&layout==='split';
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
function network(near){
 const palette=pal[layer],batches=palette.map(()=>[new Path2D(),new Path2D(),new Path2D()]),plain=new Path2D();
 const width=Math.min(4,Math.max(1.5,view.px*.016));
 ctx.lineJoin='round';ctx.lineCap='round';
 if(!near){
  const a=request('mini');if(!a)return;
  const r=Math.max(1.35,view.px*.115);
  for(let j=0;j<a.length;j+=5){
   const x=(a[j]/120-180-view.x)*view.px,y=(view.y-90+a[j+1]/120)*view.py;
   if(x<-3||x>view.w+3||y<-3||y>H+3)continue;
   const b=bucket(layer,a[j+4],a[j+2]/10000,10**(a[j+3]/10000));
   ctx.fillStyle=palette[b];ctx.fillRect(x-r/2,y-r/2,r,r)
  }
  return
 }
 for(let {k} of bounds(1)){
  if(!has.r.has(k))continue;
  const tile=request('r'+k);if(!tile)continue;
  for(let i=0;i<tile.n;i++){
   if(!tile.count[i])continue;
   const src=tile.src[i],area=tile.area[i];
   if(!src&&view.px<85&&area<Math.max(250,150000/view.px))continue;
   const j=tile.offset[i],x=tile.x[j]/120-180-view.x,y=view.y-90+tile.y[j]/120;
   if(x<-1||x>span+1||y<-1||y>view.height+1)continue;
   const path=!src?plain:batches[bucket(layer,src,tile.frac[i],tile.std[i])][area>=50000?2:area>=3000?1:0];
   drawLine(tile,i,path)
  }
 }
 ctx.strokeStyle='#8faab7';ctx.lineWidth=Math.max(.7,width*.45);ctx.stroke(plain);
 for(let level=0;level<3;level++){
  ctx.lineWidth=width*(.8+.32*level);
  for(let i=0;i<batches.length;i++){ctx.strokeStyle=palette[i];ctx.stroke(batches[i][level])}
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
  if(y<overlay[1]&&(a<overlay[0]||(!paired&&mode==='flood'&&b>view.w-overlay[0])))return;
  if((y>H-210&&b>view.w-64)||(y>H-51&&a<140))return;
  if(mode==='flood'&&Math.abs(y-H/2)<27&&(paired?(a<19||b>view.w-19):(a<ratio*W+20&&b>ratio*W-20)))return;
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
 if(pin.t&&mode==='params'&&pin.t.count[pin.i]){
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
 if(!flood&&(layer===2||layer===3)&&span<=2.3&&Math.abs(lon-114.25)<.5&&Math.abs(lat-30.57)<.35)hint=T('Wuhan · Yangtze ~200 years, Han ~100 years. Select a reach for details.','武汉 · 长江主城段约 200 年，汉江近汇口段约 100 年。点击河段查看详情。');
 else if(!flood&&(layer===2||layer===3)&&span<=2.3&&Math.abs(lon-121.47)<.45&&Math.abs(lat-31.2)<.3)hint=T('Shanghai · Four Huangpu reaches use the 1,000-year tidal proxy.','上海 · 黄浦江中下游 4 条河段采用 1,000 年防潮代理。');
 else if(!flood&&(layer===2||layer===3)&&span<=2.3&&Math.abs(lon-136.69)<.32&&Math.abs(lat-35.09)<.25)hint=T('Kiso · Two main-stem reaches use a 200-year planning target.','木曾川 · 两条干流河段采用 200 年规划目标。');
 else if(london&&flood)hint=T('The r41 flood maps still use 70 years for the eight Thames reaches.','洪水图沿用 r41 模拟，泰晤士河这 8 条干流河段仍按 70 年计算。');
 else if(london&&(layer===2||layer===3))hint=T('London · Eight Thames reaches now use a 1,000-year tidal defence proxy. Tributaries are unchanged.','伦敦泰晤士河 8 条干流河段采用 1,000 年综合防护代理值。支流保持原值。');
 else if(tokyo&&flood)hint=T('The r41 flood maps use the previous Tokyo standards. The 200-year update only affects the parameter map.','洪水图沿用 r41 模拟。东京的 200 年更新仅反映在堤防参数图中。');
 else if(tokyo&&(layer===2||layer===3))hint=T('Tokyo · The planning proxy changed from 20 to 200 years on 17 reaches. Select a reach for details.','东京都有 17 条河段的规划代理值从 20 年改为 200 年。点击河段查看详情。');
 if(hint&&guide.textContent!==hint)guide.textContent=hint;
 const list=bounds(),near=view.px>17&&list.length<=44,lines=near&&view.px>24&&list.length<=32;
 const isRaster=flood||layer===4,fullDepth=near&&list.length<=12;
 ctx.setTransform(dpi,0,0,dpi,0,0);
 const panels=flood?2:1;
 for(let p=0;p<panels;p++){
  const start=!p?0:split?view.w:cut,end=p===0&&flood?(split?view.w:cut):W;
  ctx.save();ctx.beginPath();ctx.rect(start,0,end-start,H);ctx.clip();
  if(p&&split)ctx.translate(view.w,0);
  base(near,list);
  if(flood&&depth)renderDepth(p?right:left,fullDepth,list);
  else if(isRaster)water(flood?(p?right:left):3,near,list);
  else network(lines);
  admin();placeNames();drawPin();

  ctx.restore()
 }
 if(!split&&flood)$('divider').setAttribute('aria-valuenow',Math.round(ratio*100));
 $('stage').style.setProperty('--split',(split?50:ratio*100)+'%');
 $('loading').hidden=![...visible].some(k=>waiting.has(k));
 $('plus').disabled=span<=.26;$('minus').disabled=span>=360;
 const km=111.195*Math.cos(lat*Math.PI/180)/view.px;
 const best=[.1,.2,.5,1,2,5,10,20,25,50,100,200,500,1000,2000,5000,10000].filter(v=>v<=km*Math.min(115,view.w*.38)).pop()||.1;
 $('scale').firstElementChild.style.width=best/km+'px';
 $('scale').lastElementChild.textContent=best<1?(best*1000+' m'):best+' km';
 const res=isRaster?(near&&view.px>=56?T('30″ grid','30″ 网格'):T('Overview · darker areas have more coverage','概览 · 颜色越深表示覆盖比例越高')):(lines?T('6′ parameters · 1′ river traces','6′ 参数 · 1′ 河道线'):T('Leveed reaches · zoom in for river traces','有堤河段概览 · 放大查看河道线'));
 const detail=flood?T('Flooded where depth ≥ 0.10 m','淹没阈值为水深 ≥ 0.10 米'):layer===4?T('Static partition','静态分区'):T('6′ unit catchments','6′ 单元集水区');
 const html=flood&&depth?'<span>'+(fullDepth?T('30″ grid · all positive depths','30″ 网格 · 全部正水深'):T('Mean depth of wet cells · 6′ overview','6′ 概览 · 有水像元平均水深'))+'</span>':'<strong>'+detail+'</strong><span class="sep">·</span><span>'+res+'</span>';
 if($('context').innerHTML!==html)$('context').innerHTML=html;
 if(!flood){
  const lg='<strong>'+[T('Levee presence','堤防分布'),T('Unprotected fraction','未保护比例'),T('Return period (years)','重现期（年）'),T('Standard source','标准来源'),T('Static partition','静态分区')][layer]+'</strong><div class="keyList">'+listKeys().map((v,i)=>'<span><b style="background:'+pal[layer][i]+'"></b>'+v+'</span>').join('')+(layer<4&&lines?'<span><b style="background:#8faab7"></b>'+T('No levee predicted','预测无堤')+'</span>':'')+'</div>';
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
function reachCard(t,i){
 const j=t.offset[i]+(t.count[i]>>1),lo=t.x[j]/120-180,la=90-t.y[j]/120;
 const src=t.src[i],flag=t.flags[i];
 pin={x:lo,y:la,t,i};
 const tokyo=tokyoReaches.has(t.id[i]);
 const rid=t.id[i],thames=thamesReaches.has(rid),huangpu=huangpuTidal.has(rid),kiso=kisoReaches.has(rid),yangtze=wuhanYangtze.has(rid),han=wuhanHan.has(rid);
 let srcName=[T('Not applicable','无标准'),T('Inferred','推算'),T('Urban study','城市文献'),'FAO','GRDC',T('FLOPROS search','FLOPROS 复搜'),T('Missing-input fallback','缺失回退')][src];
 if(tokyo)srcName=T('Urban planning proxy','城市规划代理');
 if(thames||huangpu)srcName=T('Tidal defence proxy','城市防潮体系代理');
 if(kiso)srcName=T('Kiso planning proxy','木曾川规划代理');
 if(yangtze||han)srcName=T('Urban defence system','城市防洪体系代理');
 const disName=['—','Land use','OBS','DSM','RIDGE',T('Width regression','河宽回归')][t.dist[i]];
 const years=a=>Number.isFinite(a)?format(a,5)+T(' yr',' 年'):'—';
 const rows=[['levext',src?T('1 · Leveed','1 · 有堤'):T('0 · No levee','0 · 无堤')],['levfrc',format(t.frac[i],5)],['levstd',years(t.std[i])]];
 const tide=tideRecords[rid];
 if(tide){
  const [estimated,hazard,fluvial,tidal,selection]=tide,combined=hazard==='combined';
  const unknown=T('Unverified','未核实');
  srcName=combined?T('Combined proxy','防洪防潮综合代理'):selection==='fluvial'?T('River flood proxy','河洪代理'):selection==='equal'?T('Equal criteria','河洪与防潮相同'):T('Tidal proxy','防潮体系代理');
  if(flag&1)srcName+=T(' · plan',' · 规划');
  rows.push([rid===5364655?T('Flood / drainage','防洪排涝设计'):T('River flood design','河洪设计'),fluvial===null?unknown:years(fluvial)],
   [combined?T('Flood + tide','防洪防潮综合设计'):hazard==='surge'?T('Storm surge design','防风暴潮设计'):T('Tidal design','挡潮设计'),years(tidal)],
   [T('Inferred (separate)','独立推算'),years(estimated)]);
 }
 if(src)rows.push([T('Standard source','标准来源'),srcName],[T('Distance source','堤距来源'),zh&&t.dist[i]===1?'土地利用':disName],[tide?T('std_model · r42','std_model · 本轮'): 'std_model',years(Math.max(2,t.std[i]))],['levstd-fropros',years(t.flo[i])]);
 rows.push([T('Upstream area','上游汇水面积'),format(t.area[i],1)+' km²']);
 const notes=[];
 if(!t.count[i])notes.push(T('No verified river trace. The marker shows the model reference point.','无已核验的河道线，标记表示模型代表点。'));
 if(src){
  if(rid===5364655)notes.push(T('Xiamen · Yundang Lake outlet. The West Dike gate uses a 200-year tidal criterion as the model proxy. The 50-year design applies to flood control and drainage.','厦门筼筜湖出口。西堤闸挡潮设计 200 年用作本轮代理，50 年为防洪排涝设计。'));
  else if(rid===5359110)notes.push(T('Tianjin · Haihe mouth. Only the terminal reach uses the 200-year tide gate proxy. The independent estimate is not a documented river design.','天津海河口。仅出口河段采用 200 年防潮闸设计代理。独立推算值不代表文献河洪标准。'));
  else if(thames)notes.push(T('Based on central London’s storm tide defences. River flood protection may differ. The r41 maps use 70 years here.','取自伦敦中心区的风暴潮防护标准，实际河洪防护能力可能不同。r41 洪水图仍按 70 年计算。'));
  else if(tokyo)notes.push(T('The authors assigned this value to 17 reaches in Tokyo. The r41 flood maps still use 20 years here.','作者选用的东京都规划代理值。r41 洪水图中该河段仍按 20 年计算。'));
  else if(huangpu)notes.push(T('Middle and lower Huangpu. The tidal protection standard may differ from the river flood standard.','黄浦江中下游采用防潮标准，纯河洪标准可能不同。'));
  else if([3783900,3785700].includes(rid))notes.push(T('St Petersburg, Neva mouth. The 1,000-year storm surge barrier design is a system proxy. River flood protection may differ. The independent estimate is 347 years.','圣彼得堡涅瓦河口采用 1,000 年防风暴潮屏障设计值作为体系代理，不代表纯河洪标准。独立推算值约为 347 年。'));
  else if([1026408,1024608,1022808].includes(rid))notes.push(rid===1026408?T('Queensborough dikes on the lower Fraser. Historical design proxy for the tidal reach.','弗雷泽河下游感潮段，采用 Queensborough 堤防历史设计代理值。'):T('Richmond, Fraser South Arm. The planning proxy accounts for river floods and coastal high water.','列治文弗雷泽河南汊，规划代理值综合考虑河洪与沿海高潮位。'));
  else if([5411379,5413179,5414980].includes(rid))notes.push(T('Nantong urban Yangtze dike. The planning target covers river floods and tides.','南通城区长江主江堤防洪防潮规划标准，不推及海堤和洲堤。'));
  else if([5528324,5526524,5524724,5522924].includes(rid))notes.push(T('Seoul, Han River main stem. Design high-water planning proxy.','首尔汉江干流，采用设计洪水位对应的规划代理值。'));
  else if(rid===1040924)notes.push(T('Lower Alameda Creek. Approximate historical conveyance, not a current levee certification.','阿拉米达溪下游历史行洪能力近似值，当前堤防认证情况待核。'));
  else if(rid===3229585)notes.push(T('Upstream Thames estimate. The central London tidal proxy ends downstream.','泰晤士河上游推算值，伦敦中心区防潮代理不适用于此。'));
  else if([3537418,3539218].includes(rid))notes.push(T('Vienna Danube system proxy. Local protection can differ by bank and reach.','维也纳多瑙河体系代理，两岸及上下游实际防护能力可能不同。'));
  else if(kiso)notes.push(T('Kiso main stem. The planning target does not establish current protection.','木曾川干流规划目标，实际防护能力有待核实。'));
  else if(yangtze||han)notes.push((yangtze?T('Yangtze','长江'):T('Han River','汉江'))+T(' in Wuhan. Approximate system protection.','武汉段，采用防洪体系的近似防御能力。'));
  else if(flag&1)notes.push(T('Planning criterion.','规划标准。'));
  if(tide&&tide[2]!==null)notes.push(T('The model uses the larger of the two criteria.','模拟取两个标准中的较大值。'));
  if([5292674,5294474].includes(rid))notes.push(T('The trained Shenzhen River channel has 50-year protection. The 200-year municipal target is a plan.','深圳河已治理段防洪能力为 50 年。200 年为规划目标。'));
  if(rid===5366452)notes.push(T('Shixun gate design at the Tongan outlet. The 200-year check is separate.','同安石浔水闸按设计值取用，另有 200 年校核值。'));
  if(rid===1958875)notes.push(T('Mystic River floodwall proposal for 2070. The gate and pump design is separate.','Mystic 河口采用 2070 年情景拟建防洪墙标准。闸泵另有设计要求。'));
  if(tide)notes.push(T('No tidal forcing or gate operation is simulated.','模拟不含潮汐边界或闸门操作。'));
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
 const t=has.r.has(k)?await load('r'+k):null;
 if(token!==seq)return;
 const i=t?t.id.indexOf(id):-1;
 if(i<0){notify(T('Reach ID not found in the CaMa network.','CaMa 河网中未找到该河段 ID。'));return}
 const j=t.offset[i]+(t.count[i]>>1);
 mode='params';if(layer===4)layer=2;
 lon=t.x[j]/120-180;lat=90-t.y[j]/120;span=1.4;place=-1;ui();view=plan();reachCard(t,i);
}
async function inspect(x,y){
 const [lo,la]=point(x,y);hidePop();const token=seq;
 if(lo<-180||lo>=180||la>90||la<=-90){notify(T('Outside the mapped area.','超出制图范围。'));return}
 const rx=Math.floor((lo+180)*120),ry=Math.floor((90-la)*120);
 const k=Math.floor(ry/1200)*36+Math.floor(rx/1200);
 if(mode==='flood'||layer===4){
  const t=has.w.has(k)?await load('w'+k):null;
  if(token!==seq)return;
  const flag=t?t[(ry%1200)*1200+(rx%1200)]:0;
  const px=(rx+.5)/120-180,py=90-(ry+.5)/120;pin={x:px,y:py};
  const zone=[T('No data','无数据'),T('Potentially protected','潜在受保护侧'),T('River side','河流侧'),T('Non-leveed unit','无堤单元')][flag>>4];
  if(mode==='flood'&&depth){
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
  const statuses=scenarios().map((s,i)=>['<b style="background:'+colors[i]+'"></b>'+s,!(flag&1)?T('No data','无数据'):(flag&(2<<i))?T('Flooded','淹没'):T('Below 0.10 m','低于 0.10 米')]);
  const rows=mode==='flood'?statuses:[];
  rows.push([T('Static zone','静态分区'),zone]);
  popup(x,y,T('30″ grid cell','30″ 像元'),pos(px,py),rows,mode!=='flood'?T('This partition is independent of flood extent.','该分区独立于淹没范围。'):!(flag&1)?T('Outside the common analysis area.','位于共同有效范围之外。'):T('Flooded at a depth of 0.10 m or more.','水深达到或超过 0.10 米时计为淹没。'));
  return
 }
 if(view.px<=24||bounds().length>32){
  lon=lo;lat=la;span=Math.min(9,span/3);place=-1;highlight();update();return;
 }
 const candidates=bounds(1).filter(o=>has.r.has(o.k)&&x>=o.x-view.px-22&&x<=o.x+11*view.px+22&&y>=o.y-view.py-22&&y<=o.y+11*view.py+22);
 const data=await Promise.all(candidates.map(o=>load('r'+o.k)));
 if(token!==seq)return;
 let best=17**2,chosen;
 for(const t of data){
  for(let i=0;i<t.n;i++){
   if(!t.count[i]||(!t.src[i]&&view.px<85&&t.area[i]<Math.max(250,150000/view.px)))continue;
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
 if(chosen)reachCard(...chosen);else notify(T('Select a visible river line or search for a reach ID.','请点击可见的河道线，或搜索河段 ID。'))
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
$('depthMode').onclick=()=>{depth=true;hidePop();ui()};
$('extentMode').onclick=()=>{depth=false;hidePop();ui()};
$('split').onclick=()=>setLayout('split');$('swipe').onclick=()=>setLayout('swipe');
$('floodTab').onclick=()=>setMode('flood');$('paramsTab').onclick=()=>setMode('params');
$('labels').onchange=e=>{labels=e.target.checked;update()};
$('lang').onclick=()=>{zh=!zh;hidePop();ui()};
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
 ['参数与洪水图版本','2026 年 12 月 20 日更新了全球河段防洪标准。19,414 条采用文献或体系代理，184,958 条采用推算值，783 条因缺少输入回退至 2 年。百年水深、淹没范围和面积仍对应更新前的 r41 模拟。'],
 ['工程适用范围','若资料明确属于其他河流，或整条河段距已核实的局部项目参照位置超过 100 公里，则剔除该关联并按原顺序选取适用来源。距离仅用于排除明显错配，近处分界不清的记录暂予保留。'],
 ['武汉、上海与木曾川','武汉长江主城 4 条和汉江近汇口 3 条分别采用约 200 年和 100 年的体系防御能力。上海黄浦江中下游 4 条采用 1,000 年防潮代理。木曾川干流 2 条采用 200 年规划目标。'],
 ['感潮河段与推算值','涅瓦河口两段采用 1,000 年防风暴潮体系代理。弗雷泽河下游 3 条采用 500 年历史设计或规划代理，南通长江 3 条采用 100 年防洪防潮规划值。推算值依据暴露和收入组，当地实际能力可能不同。本轮补齐 427 条缺失推算，未调整原公式。'],
 ['伦敦泰晤士河','2026 年 12 月 20 日，作者将大伦敦行政界内连续 8 条泰晤士河干流河段的标准从 70 年调整为 1,000 年。采用伦敦中心区防潮体系的风暴潮防护标准作为综合防护代理值。该代理不延伸至支流或上游非感潮段。河洪防护能力可能不同，水深、范围及面积统计仍采用 r41 模拟。'],
 ['东京都防洪标准','2026 年 12 月 20 日更新。按日本国土交通省 2026 年 N03 行政界，17 条与东京都相交的有堤河段采用作者选定的 200 年城市规划代理值。跨界河段整条赋值。该值不代表已达到的防护水平。百年洪水图和面积统计沿用更新前的 r41 模拟。'],
 ['论文','GloLevee 全球河流堤防参数数据库及考虑堤防的洪水危险性地图。Gang Zhao 等，ESSD 工作稿 r41。'],
 ['水深与范围','水深图显示三套模拟中的全部正水深。概览图按 6 角分方格内有水像元的平均水深着色，透明度表示有水像元占比。放大后显示 30 角秒像元。点击读取原始像元值，0 表示有效干像元，缺测单独标识。范围图及面积统计单独采用 0.10 米阈值。'],
 ['百年一遇洪水','图中显示局地年超越概率为 1% 的模拟淹没范围。各地的峰值可发生在不同年份。图中保留永久水体，水深 ≥ 0.10 米的像元计为淹没。点击地图可查看 30 角秒原始像元的状态。缩小时，颜色深浅表示网格内淹没像元占比。'],
 ['三种模拟情景','无堤防情景关闭堤防作用。FLOPROS 使用原有区域的 Merged 河洪标准，GloLevee 使用河段融合标准。两个有堤情景共用堤防分布和河流侧未保护比例。选择左右情景可比较任意两组。'],
 ['统计范围','图层和统计使用 27 张图共同有效的 211,376,333 个像元。淹没面积以球面像元面积加权。图下方可切换全球、有堤单元、潜在受保护侧和三个国家。统计范围与地图窗口相互独立。'],
 ['河段与参数','每条记录对应一个 6 角分 CaMa-Flood 单元集水区。放大后沿 1 角分河道线绘制参数，缩小时仅展示有堤河段概貌。线表示模型河道，位置不代表堤轴线。105 条缺少可靠线形的河段可通过 ID 查询，其中有堤 11 条。'],
 ['levext 和 levfrc','levext 为堤防存在性预测。levfrc 是河流侧未保护比例，读取新版 levfrc-add-ridge。堤距来源按 OBS、RIDGE、早期 DSM、土地利用、河宽回归排序。RIDGE 没有参与堤防存在性训练。静态潜在受保护区按地形和河网连通关系划分，实际仍可能淹没。'],
 ['河洪与防潮','在有明确防潮或复合防护依据的河段，信息卡分别列出工程设计依据与独立推算值。未核实的河洪标准留空。综合设计值不能拆成两个独立标准。std_model 为本轮等效水力换算值，地图水深仍对应 r41。'],
 ['levstd 和 std_model','levstd 表示河段防洪标准的重现期。城市和 FAO 按区域赋值，GRDC 和 FLOPROS 按对应河流或主干代理赋值。排除明确错配后，各灾种先选城市资料，含城市规划。河洪和防潮均有值时取较大值。没有适用文献时采用推算。缺失输入时，783 条记录单独标记并回退为 2 年。std_model 是设有 2 年下限的水力换算值。7,886 条有堤河段的 FLOPROS 标准缺失，图中显示为空。'],
 ['数据来源','GloFAS v4 · CaMa-Flood-GPU，1979–2025 年。底图采用 CaMa-Flood 地形、Natural Earth 边界和 GHSL UCDB 2025 城市范围的质心。地名仅用于定位。']
 ]:[
 ['Parameter and flood map versions','The 20 December 2026 update assigns reported standards or system proxies to 19,414 reaches and inferred values to 184,958. Another 783 have a flagged two-year fallback. The 100-year depth, extent and area totals still use the earlier r41 simulations.'],
 ['Project coverage','We excluded records tied to a different river or a verified local project more than 100 km from the entire reach. We then applied the existing source priority. This distance screen excludes remote matches. Nearby matches with uncertain boundaries remain in the data.'],
 ['Wuhan, Shanghai and the Kiso','Seven reaches in Wuhan use approximate system protection levels of 200 years on the Yangtze and 100 years on the Han. Four middle and lower Huangpu reaches use a 1,000-year tidal proxy. Two Kiso main-stem reaches use a 200-year planning target.'],
 ['Tidal reaches and estimates','Two Neva mouth reaches use a 1,000-year storm surge design proxy. Three lower Fraser reaches use 500-year design or planning proxies. Three Yangtze reaches at Nantong use a 100-year flood and tide target. We recovered 427 estimates using the existing exposure and income model. Estimates can differ from local protection.'],
 ['River Thames in London','On 20 December 2026 the authors changed the standard from 70 to 1,000 years on eight connected Thames mainstem reaches in Greater London. The proxy reflects protection against storm tides in central London. Protection against river flooding may differ. This proxy excludes tributaries and the upstream non-tidal channel. Flood maps and area totals still use the r41 simulations.'],
 ['Tokyo protection standards','On 20 December 2026 the authors assigned a 200-year urban planning proxy to 17 leveed reaches intersecting Tokyo Metropolis, using the 2026 MLIT N03 boundary. Each reach takes one value even where it crosses the boundary. Actual protection may differ. Flood maps and area totals retain the earlier r41 simulations.'],
 ['Study','GloLevee: a global river levee parameter database with defended flood hazard maps. Gang Zhao et al., ESSD manuscript r41.'],
 ['Depth and extent','The depth layer shows all positive water depths in metres on a shared scale. At overview scales each 6 arcmin square shows the mean depth of its wet cells, with opacity indicating wet coverage. Zoom in for 30 arcsec cells. Select any location to read the original cell values. Zero indicates a dry cell. Missing values remain separate.'],
 ['What does a 100-year flood mean?','The simulated flood has a 1% chance of being exceeded in any given year at each location. Peaks need not occur in the same year. The extent layer marks water at least 0.10 m deep, including permanent water. At smaller scales the shading shows how much of each display cell is flooded. Select a point to read the original 30 arcsec cell.'],
 ['Three scenarios','The no-levee simulation switches off levee effects. FLOPROS assigns the regional Merged riverine standard. GloLevee assigns merged standards to individual reaches. Both defended runs use the same levee locations and unprotected fractions. Use the menus on the maps to compare any two runs.'],
 ['How area is measured','The analysis covers the 211,376,333 cells with valid depths in all 27 maps. Totals account for the area of each grid cell on a sphere. Use the reporting menu below the map to change the area included in the totals.'],
 ['River reaches','Parameters apply to 6 arcmin CaMa-Flood unit catchments. At regional scales the lines follow 1 arcmin model channels. Actual levee locations may differ from these lines. At smaller scales the overview shows only leveed reaches. Search by reach ID to inspect any of the 105 units without a verified trace, including 11 leveed units.'],
 ['Levee presence and river-side fraction','levext indicates predicted levee presence. levfrc is the fraction on the unprotected river side, read from levfrc-add-ridge. Distance estimates use OBS, RIDGE, earlier DSM, land use and river-width regression in that order. RIDGE did not train the presence classifier. The static partition follows terrain and channel connectivity. Potentially protected land can still flood.'],
 ['River floods and tides','At reviewed tidal sites, the card distinguishes documented criteria from independent estimates. Combined criteria cannot be split into independent ratings. The r42 hydraulic input is shown as std_model. Depth maps still show r41.'],
 ['Protection standards','Urban and FAO values apply within their areas. GRDC and FLOPROS follow the relevant river or a mainstem proxy. After excluding mismatches, city records including plans take priority within each hazard. The larger of the river and tidal criteria is selected. Estimates fill gaps. Missing inputs led to a flagged two-year fallback for 783 reaches. The hydraulic conversion uses std_model with a two-year minimum. Missing FLOPROS standards on 7,886 leveed reaches remain blank.'],
 ['Map sources','GloFAS v4 and CaMa-Flood-GPU, 1979–2025. The basemap uses CaMa-Flood elevation, Natural Earth boundaries and centroids of GHSL UCDB 2025 urban areas. Place names are for orientation.']
 ];
 $('notes').innerHTML=content.map(([k,v])=>'<h3>'+k+'</h3><p>'+v+'</p>').join('')+
 '<p><a href="https://www.gov.uk/government/publications/thames-estuary-2100-te2100-monitoring-reviews/thames-estuary-2100-10-year-monitoring-review-2021" target="_blank" rel="noopener">'+T('Environment Agency · Thames Estuary 2100','英国环境署 · 泰晤士河口 2100 计划')+'</a></p>'+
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
const review=query.get('view');
if(Object.hasOwn(reviewViews,review)){
 mode='params';place=-1;[lon,lat,span]=reviewViews[review];
 if(window.innerWidth<720)span*=.68;
}
resize();ui();paint();
if(/^\d{1,8}$/.test(query.get('reach')||''))byID(Number(query.get('reach'))).catch(failure);

