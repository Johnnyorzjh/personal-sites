'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=v=>String(v).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const symbols={
 route:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
 atlas:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 14-5-4L6 21"/>',
 mine:'<path d="M20.6 5.9a5.4 5.4 0 0 0-8.6.7A5.4 5.4 0 0 0 3.4 13L12 21l8.6-8a5.4 5.4 0 0 0 0-7.1Z"/>',
 summary:'<path d="M4 20h16M6 16V9m6 7V4m6 12v-5"/>',
 check:'<path d="m4 12 5 5L20 6"/>',plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8m-4-4h8"/>',
 share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m0 11-6-3"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5 5"/>',
 star:'<path d="m12 2 3.2 6.5 7.1 1-5.1 5 1.2 7.1-6.4-3.4-6.4 3.4 1.2-7.1-5.1-5 7.1-1Z"/>',
 prev:'<path d="m15 6-6 6 6 6"/>',next:'<path d="m9 6 6 6-6 6"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M14 5V3H3v11h2"/>'};
const ic=k=>'<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+symbols[k]+'</svg>';
const btn=(a,id,t,c='',ex='')=>'<button type="button" class="'+c+'" data-act="'+a+'" data-id="'+esc(id)+'" '+ex+'>'+t+'</button>';
const link=(u,t)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+t+'</a>';
const tabs=[['route','地图'],['atlas','选景点'],['mine','我的清单'],['summary','全家汇总']];
let cards,groups,credits,geo,card,active='home',filter='all',selectedRoute='sea',pin='phillip',timer,ready=false;
const routeList={
 sea:{label:'沿海线',base:'se',title:'沿海示范线 · 7 段约 20 小时',intro:'全程约 1,432 公里。看企鹅、逛海湾、穿过湖区。七段是车程参考，住宿点可合并。',notes:'各段时间按维州旅游局发布的沿海线路估算，不含停车游览。雷蒙德岛等额外绕行另计。',source:'https://www.visitmelbourne.com/see-and-do/road-trips-and-itineraries/melbourne-to-sydney-drive/coastal-route',
 pins:[['mel',77,263],['phillip',82,366],['wilsons',221,401],['metung',227,264],['lakes',356,378],['malla',472,315],['eden',494,253],['narooma',329,199],['batemans',501,170],['jervis',368,115],['kiama',530,104],['bridge',387,48],['syd',530,33]],
 legs:[['墨尔本至菲利普岛','136 km · 1 小时 45 分','日落后才看企鹅，建议在附近过夜。','phillip'],['菲利普岛至威尔逊岬','198 km · 3 小时 30 分','看花岗岩和踩起来会响的白沙。','wilsons'],['威尔逊岬至梅通','280 km · 3 小时 30 分','从海边进入吉普斯兰湖区。','metung'],['梅通至马拉库塔','240 km · 3 小时 15 分','途经湖口镇。若另去雷蒙德岛，留出约 3 小时。','lakes'],['马拉库塔至纳鲁马','218 km · 2 小时 45 分','从维多利亚州进入新南威尔士州，途中可停伊登。','eden'],['纳鲁马至杰维斯湾','175 km · 2 小时 30 分','可从巴特曼斯湾向北绕进佩布利海滩。','batemans'],['杰维斯湾至悉尼','185 km · 2 小时 45 分','经凯阿马、海崖大桥，收尾到达悉尼。','bridge']]},
 inland:{label:'内陆线',base:'se',title:'小镇与首都 · 4 段约 10 小时',intro:'经比奇沃思、奥尔伯里和堪培拉。适合喜欢老街、博物馆和河畔散步的家人。',notes:'按下方四段相加估算，未含本迪戈、伊丘卡等延伸段。官网完整示范线另含绕行，全程约 1,163 公里。',source:'https://www.visitmelbourne.com/see-and-do/road-trips-and-itineraries/sydney-melbourne-heritage-drive.aspx',
 pins:[['mel',112,351],['beechworth',125,213],['albury',289,244],['canberra',347,88],['syd',526,47]],legs:[['墨尔本至比奇沃思','约 3 小时','午饭后逛淘金历史街区。','beechworth'],['比奇沃思至奥尔伯里','约 40 分钟','到墨累河边休息。','albury'],['奥尔伯里至堪培拉','约 3 小时 30 分','前往首都，途中安排午饭和休息。','canberra'],['堪培拉至悉尼','约 3 小时','经内陆公路进入悉尼。','harbour']]},
 west:{label:'大洋路',base:'gor',title:'向西绕行 · 单程约 4 小时',intro:'从墨尔本沿海到十二门徒约 275 公里，与去悉尼的方向相反。单独留两天会更从容。',notes:'以下为从墨尔本出发的累计车程，不要相加。走到洛恩就折返，无法看到十二门徒。',source:'https://www.visitvictoria.com/regions/great-ocean-road/see-and-do/road-trips-and-itineraries/great-ocean-road-touring-route',
 pins:[['mel',506,83],['lorne',307,275],['apollo',152,192],['apostles',76,307]],legs:[['从墨尔本到阿波罗湾','187 km · 约 3 小时','经过洛恩与海岸弯道。','apollo'],['从墨尔本到十二门徒','275 km · 约 4 小时','沿海抵达石柱观景区，需提前预约。','apostles']]},
 au:{label:'全澳',base:'au',title:'澳洲全景 · 另程收藏',intro:'墨尔本和悉尼都在澳洲东南角。其余七个地区分布在全国各地，汇总时和这趟自驾分开。',source:'https://www.australia.com/en/facts-and-planning/getting-around.html',notes:'以下为从悉尼出发的公路参考距离，并非这次的路线。',pins:[['perth',64,275],['uluru',316,191],['kakadu',205,44],['cairns',498,108],['gold',507,209],['syd',524,317],['mel',346,380],['adelaide',255,312],['tas',508,431]],legs:[['悉尼至墨尔本','约 879 公里','经内陆公路。','arc'],['悉尼至凯恩斯','约 2,421 公里','东北部大堡礁。','cairns'],['悉尼至珀斯','约 4,054 公里','远在西海岸。','perth']]}}
const aliases={mel:'arc',syd:'harbour'},labelFor=k=>({mel:'墨尔本',syd:'悉尼',batemans:'佩布利',adelaide:'阿德莱德'}[k]||card[k].short), pickID=k=>aliases[k]||k;
const file=k=>'img/'+k+'.webp', img=(k,eager=false)=>'<img src="'+file(k)+'" alt="'+esc(credits[k].caption)+'" loading="'+(eager?'eager':'lazy')+'" decoding="async">';
const selectBtn=k=>btn('pick',k,'','pick','aria-label="想去 · '+esc(card[k].title)+'"');
function notify(str){clearTimeout(timer);const el=$('#toast');el.textContent=str;el.classList.add('show');timer=setTimeout(()=>el.classList.remove('show'),2400)}
function modal(s){$('#inside').innerHTML=s;let p=$('#modal');if(!p.open)p.showModal();p.scrollTop=0;syncUI()}
function closeModal(){if($('#modal').open)$('#modal').close()}
function syncUI(){
 const set=new Set(state.picks);
 $$('[data-act="pick"]').forEach(b=>{let has=set.has(b.dataset.id);b.setAttribute('aria-pressed',has);b.innerHTML=ic(has?'check':'plus')+(has?'已选':'想去')});
 $$('.tile').forEach(b=>b.classList.toggle('selected',set.has(b.dataset.key)));
 $$('.pin').forEach(b=>b.dataset.has=associated(b.dataset.id).some(k=>set.has(k))?'yes':'no');
 $('#count').textContent='已选 '+set.size+' 处';
 $$('nav button').forEach(b=>{const on=b.dataset.id===(active==='home'?'route':active);b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');const n=b.querySelector('b');if(n){n.hidden=!set.size;n.textContent=set.size}});
}
function associated(k){if(k==='syd'||k==='mel')return cards.filter(a=>a.group===k).map(a=>a.id);return k==='metung'?['metung','raymond']:[k]}
function renderMap(){
 let r=routeList[selectedRoute],g=geo[r.base],{pt,w,h}=g;
 $('#tabs').innerHTML=Object.entries(routeList).map(([k,v])=>btn('switch',k,v.label,selectedRoute===k?'on':'','aria-pressed="'+(k===selectedRoute)+'"')).join('');
 $('#mapintro').innerHTML='<strong>'+r.title+'</strong>　'+r.intro;
 const p=r.pins,segments=r.base==='au'?[]:p.map(i=>i[0]);
 if(selectedRoute==='west')segments.splice(1,0,'torquay');
 const dots=p.map(([key,x,y])=>{let [u,v]=pt[key];return '<path d="M'+u+','+v+' L'+x+','+y+'" stroke="#617d74" stroke-width="1.4" fill="none"/><g data-act="pin" data-id="'+key+'" class="dot"><circle cx="'+u+'" cy="'+v+'" r="12" fill="transparent"/><circle cx="'+u+'" cy="'+v+'" r="'+(pin===key?9:6)+'" fill="'+(pin===key?'#f69330':'#075c54')+'" stroke="#fff" stroke-width="2.4"/></g>'}).join('');
 const shape=g.rows.map(a=>'<path fill="'+(a[0]==='New South Wales'?'#f6efdc':'#e5edd9')+'" stroke="#b4c5af" stroke-width="1.05" d="'+a[1]+'"/>').join('');
 const road=segments.length?'<polyline fill="none" stroke="#0d766c" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 7" points="'+segments.map(k=>pt[k].join(',')).join(' ')+'"/>':'';
 const legend=(r.base==='au'?[[91,133,'印 度 洋'],[115,205,'西澳州'],[531,164,'太平洋']]:r.base==='gor'?[[155,78,'维多利亚州'],[428,294,'巴斯海峡']]:[[80,191,'维多利亚州'],[220,65,'新南威尔士州'],[533,382,'塔斯曼海']]).map(([x,y,t])=>'<text class="maptext" x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>').join('');
 $('#map').innerHTML='<div style="aspect-ratio:'+w+'/'+h+'" class="area '+(r.base==='au'?'national':'')+'"><svg class="base" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+r.label+'地理分布，点下方标记查看景点">'+shape+legend+road+dots+'</svg>'+p.map(([k,x,y])=>btn('pin',k,labelFor(k),'pin '+(k===pin?'on':''),'aria-pressed="'+(k===pin)+'" style="left:'+x/w*100+'%;top:'+y/h*100+'%"')).join('')+'</div>';
 $('#legs summary').textContent=(selectedRoute==='au'?'查看地区间距离':'查看分段车程和停靠建议');
 $('#legbody').innerHTML='<p class="small">'+r.notes+'</p>'+r.legs.map(([leg,time,txt,k])=>btn('info',k,'<b>'+leg+'</b><em>'+time+'</em><span>'+txt+'</span>','leg')).join('')+'<p class="small">'+link(r.source,'查看旅游局参考线路')+(selectedRoute==='inland'?' · '+link('https://www.explorebeechworth.com.au/getting-here/','到比奇沃思')+' · '+link('https://www.rome2rio.com/s/Beechworth/Albury','至奥尔伯里'):'')+'</p>';
 const a=card[pickID(pin)],city=pin==='mel'||pin==='syd';
 $('#spot').innerHTML=btn('info',a.id,img(a.imgs[0],true)+'<span class="placeid">'+a.kind+' · '+a.time+'</span>','spotphoto')+'<div class="spotbody"><div class="row"><h3>'+(city?labelFor(pin)+'周边':a.title)+'</h3><div class="pager">'+btn('step','-1',ic('prev'),'','aria-label="上一站"')+btn('step','1',ic('next'),'','aria-label="下一站"')+'</div></div><p>'+(city?groups.find(g=>g[0]===pin)[3]:a.caption)+'</p><div class="actions">'+(city?btn('region',pin,'看这座城的 '+associated(pin).length+' 处景点','primary'):btn('info',a.id,'玩法详情','outline')+selectBtn(a.id))+'</div></div>';
 syncUI()
}
function filters(){
 $('#filters').innerHTML=[['all','全部'],...groups].map(([id,t])=>btn('region',id,t,id===filter?'on':'','aria-pressed="'+(filter===id)+'"')).join('');
 const selected=$('#filters .on');$('#filters').scrollLeft=Math.max(0,selected.offsetLeft-$('#filters').clientWidth/2+selected.clientWidth/2);
}
const category=(a)=>'<div class="meta">'+a.kind+' · '+a.time+' · '+a.access+'</div>';
function gallery(){
 const s=$('#search').value.toLowerCase().trim(),kind=$('#kinds').value;
 const view=cards.filter(a=>(kind==='all'||kind===a.kind)&&(!s||[a.title,a.en,a.story,a.caption,a.short,a.kind,a.access,groups.find(g=>g[0]===a.group)[1]].join(' ').toLowerCase().includes(s)));
 $('#gallery').innerHTML=groups.filter(g=>filter==='all'||filter===g[0]).map(([id,name,title,d])=>{
 const list=view.filter(a=>a.group===id);
 return list.length?'<div class="group"><h3><span>'+name+' · </span>'+title+'</h3><p>'+d+'</p><div class="grid">'+list.map(a=>'<article class="tile" data-key="'+a.id+'">'+btn('info',a.id,'<div class="shot">'+img(a.imgs[0])+(a.imgs.length>1?'<span class="photoindex">'+a.imgs.length+' 张照片</span>':'')+'</div><div class="pad">'+category(a)+'<h4>'+a.title+'</h4><p>'+a.caption+'</p></div>')+'<div class="row">'+btn('info',a.id,'查看玩法','textbtn')+selectBtn(a.id)+'</div></article>').join('')+'</div></div>':''
 }).join('')||'<div class="empty"><h3>没有找到匹配的景点</h3><p>试着换个词，或清除当前筛选。</p>'+btn('region','all','查看全部','minor')+'</div>';
 syncUI()
}
function credit(k){let c=credits[k];return esc(c.caption)+' · '+link(c.source,esc(c.author))+' · '+link(c.licenseUrl,esc(c.license))}
function showInfo(k){
 let a=card[k];if(!a)return;let nearby=a.id==='metung'?'raymond':a.id==='raymond'?'metung':null;
 modal('<div class="detailpic">'+img(a.imgs[0],true)+'</div><div class="detailbody photo-detail">'+(a.imgs.length>1?'<div class="thumbs">'+a.imgs.map((s,i)=>btn('photo',s,img(s),i===0?'on':'','aria-label="查看第 '+(i+1)+' 张照片"')).join('')+'</div>':'')+'<div class="credit">'+credit(a.imgs[0])+'</div><h3>'+a.title+'</h3>'+category(a)+'<p>'+a.story+'</p>'+(a.group==='au'?'<p class="notice">此地单列为另程收藏，不计入墨悉自驾排名。</p>':'')+(nearby?btn('info',nearby,'附近还有 · '+card[nearby].title,'textbtn'):'')+'<div class="actions">'+link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(a.en+', Australia'),'地图位置')+link(a.source,'当地资料')+selectBtn(k)+'</div></div>')
}
function showCredits(){
 modal('<div class="detailbody"><h3>图鉴资料与照片</h3><p>地图按 '+link('https://www.naturalearthdata.com/','Natural Earth')+' 海岸线和州界投影绘制。地点坐标为近似值，连线表示顺序，并非实际道路。请按路况、天气与体力决定停靠。</p><p>'+link(routeList.sea.source,'沿海示范线')+' · '+link(routeList.inland.source,'内陆参考线')+' · '+link(routeList.west.source,'大洋路')+' · '+link('https://traffic.transport.vic.gov.au/','维州路况')+' · '+link('https://www.livetraffic.com/','新州路况')+'</p><p>资料核对至 2026 年 12 月。景点停留时间为建议值。每个详情页附当地资料及实景照片出处，动物活动与自然现象随季节而变。</p><p>照片来自 Wikimedia Commons，按版面缩放、转码和裁切，图片沿用原授权。点击作者和许可可查看原图及条款。</p>'+Object.keys(credits).map(k=>'<p class="credit">'+credit(k)+'</p>').join('')+'</div>')
}
function jump(k,record=true){
 if(!['home','route','atlas','mine','summary'].includes(k))k='home';
 closeModal();if(record&&location.hash!=='#'+k)history.pushState(null,'','#'+k);
 active=k;$('#home').hidden=['mine','summary'].includes(k);for(const a of ['mine','summary'])$('#'+a).hidden=k!==a;
 if(k==='mine')showMine();if(k==='summary')showSummary();
 syncUI();if(['route','atlas'].includes(k))$('#'+k).scrollIntoView({block:'start'});else scrollTo(0,0)
}
function region(id){filter=id;$('#search').value='';$('#kinds').value='all';filters();gallery();jump('atlas');filters()}
function switchPin(k){pin=k;renderMap()}
function shareGuide(){offer('把图鉴发给家人',guideURL(),'这是空白图鉴链接，家人可以各自挑选。不会带上你在本机的选择。')}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]');if(!b||!ready)return;
 let k=b.dataset.id,a=b.dataset.act;
 if(a==='go')jump(k);else if(a==='share')shareGuide();else if(a==='pin')switchPin(k);
 else if(a==='switch'){selectedRoute=k;$('#legs').open=false;switchPin({sea:'phillip',inland:'canberra',west:'apostles',au:'cairns'}[k])}
 else if(a==='step'){let pins=routeList[selectedRoute].pins;switchPin(pins[(pins.findIndex(i=>i[0]===pin)+Number(k)+pins.length)%pins.length][0])}
 else if(a==='region')region(k);else if(a==='close')closeModal();else if(a==='info')showInfo(k);
 else if(a==='photo'){$('.detailpic').innerHTML=img(k,true);$('#inside .credit').innerHTML=credit(k);$$('.thumbs button').forEach(s=>s.classList.toggle('on',s===b))}
 else if(a==='credits')showCredits();else voteAction(a,k,b)
});
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
async function start(){
 $('#mast .share').innerHTML=ic('share')+'发给家人';$('.close').innerHTML=ic('close');$('#searchicon').innerHTML=ic('search');
 $$('nav').forEach(n=>n.innerHTML=tabs.map(([k,t])=>btn('go',k,ic(k)+t+(k==='mine'?'<b hidden></b>':''))).join(''));
 const loaded=await Promise.all(['atlas','credits','geo'].map(k=>fetch(k+'.json').then(r=>{if(!r.ok)throw Error(k);return r.json()})));
 ({groups,cards}=loaded[0]);[,credits,geo]=loaded;card=Object.fromEntries(cards.map(a=>[a.id,a]));
 $('#kinds').innerHTML='<option value="all">全部体验</option>'+[...new Set(cards.map(a=>a.kind))].map(s=>'<option>'+s+'</option>').join('');
 $('#search').oninput=gallery;$('#kinds').onchange=gallery;initBallots();filters();gallery();renderMap();$('#loading').hidden=true;ready=true;
 openHash();window.addEventListener('hashchange',openHash);
}
