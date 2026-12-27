'use strict';
// Notes for selected reaches in the 27 December spatial review.
const scopeByReach=new Map();
for(const [ids,en,cn] of [
 [[3229585],"Thames main stem. The River Wey project at Byfleet and the Cove Brook embankment were excluded. This is the r42 estimate, upstream of the London tidal proxy.","泰晤士河干流。已剔除 Byfleet 的 Wey 河方案和 Cove Brook 堤防，恢复 r42 推算值。本段不属于伦敦感潮防护段。"],
 [[5292550,5294350,5297950,5299750,5301551],"Yellow River main stem. The Liutun sluice criterion applies to the Jindi River.","黄河干流。柳屯闸所在金堤河的标准不适用于本段。"],
 [[5332098,5332099,5332100,5332101,5333898,5333899,5333901,5333902,5333903,5335699,5335702,5337499,5337500],"Beijing. Planning target for the six central districts, used as an urban proxy.","北京城六区防洪规划目标，按城区代理。"],
 [[5330298,5332097,5335697,5335698],"Beijing. Changping planning criteria apply here.","北京昌平。采用当地规划标准。"],
 [[5339300,5339301,5341101],"Beijing. The Tongzhou subcentre target applies here. The Beiguan sluice has a separate criterion.","北京通州城市副中心。采用副中心防洪规划标准，北关枢纽单闸标准另计。"],
 [[5330300,5330301],"Yongding River. The right-bank levee has its own documented standard.","永定河三家店至卢沟桥。采用右堤现状标准。"],
 [[5332102],"The reach intersects two urban units. The reported 20–50 year range for Fangshan New Town takes precedence over the central plan.","跨城市单元。房山新城河道现状为 20–50 年，取中点。与中心城区规划重叠，分界存在不确定性。"],
 [[5341102,5341103],"Southern tributary. The urban proxy is the Yizhuang New Town target.","北京南部支流。以亦庄新城整体规划为区域代理。"],
 [[5335703,5339297,5339298,5339299,5341098],"Beijing. The local new-town flood plan provides the urban proxy.","北京。按所在新城采用分区防洪规划目标。"],
 [[5418588,5420385,5420387,5420388,5420389,5422185,5422188,5422189,5423988,5423989,5425790,5425791,5427588,5427589,5429387,5429388,5429389,5431188,5431189,5431190,5432988,5432989,5432990],"Shanghai. The regional flood plan sets a 50-year target. The Huangpu tidal criterion applies separately.","上海区域防洪规划目标为 50 年。黄浦江防潮标准另有适用范围。"],
 [[5418587,5420390,5422186,5422187,5423986,5423987,5423990,5425789],"Shanghai. The 100-year river criterion is distinct from the tidal target on the middle and lower Huangpu.","上海河洪标准。与黄浦江中下游防潮目标分开。"],
 [[5425787,5425788,5427586,5427587],"Middle and lower Huangpu. This is a tidal protection proxy. River flood protection may differ.","黄浦江中下游采用防潮标准，纯河洪标准可能不同。"],
 [[5418585,5420384],"This urban unit crosses a provincial boundary. An estimate applies outside the verified Shanghai plan.","上海城市单元跨省界。此处未套用上海市规划，采用推算值。"],
 [[5746142,5747941,5747942,5747943,5749741,5749743,5751542,5751543,5751544,5753343,5753344,5755142,5755143,5755144,5756942,5756943,5758742],"Tokyo. The 200-year urban proxy applies to 17 leveed reaches intersecting Tokyo Metropolis.","东京都。200 年城市代理限于与东京都行政界相交的 17 条有堤河段。"],
 [[5749746],"Lower Sakai River, Kanagawa. The 6.3-year project criterion covers a 5.55 km reach.","神奈川县境川下游。6.3 年标准对应 5.55 公里工程段。"],
 [[5742546,5744346,5746143,5746144,5747940,5747944,5747945,5747946,5749739,5749740,5751539,5751540,5753339,5753340,5753341,5755138,5755139,5755140,5756940,5758739,5758740,5758741,5758745,5760540,5760541,5760545,5762341,5762342,5762344,5764143,5765943],"Greater Tokyo. A river-specific standard applies here, outside the 17 Tokyo reaches.","东京都市圈外围。按对应河流的标准赋值，不套用东京都 17 段的城市代理。"],
 [[5751541,5751546,5755141,5756941,5760542],"Greater Tokyo. This is an estimate. No applicable river standard was confirmed here.","东京都市圈外围。未核实适用的河流标准，采用推算值。"]
]){
 for(const id of ids)scopeByReach.set(id,[en,cn]);
}
function reviewNote(id){
 const entry=scopeByReach.get(id);
 return entry?T(...entry):'';
}
