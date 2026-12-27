'use strict';
const storageKey='au-road-ballots-v1';
let state,memOnly=false,pending=[],voteNotice='';
function newDraft(){return {id:Array.from(crypto.getRandomValues(new Uint8Array(6)),a=>a.toString(16).padStart(2,'0')).join(''),rev:0,name:'',picks:[],stars:[]}}
function initBallots(){
 if(!cards.every(a=>Ballot.ids.includes(a.id))||cards.length!==Ballot.ids.length)throw Error('图鉴版本不一致');
 state={...newDraft(),votes:[]};
 try{
  const o=JSON.parse(localStorage.getItem(storageKey));
  if(o&&o.id&&Array.isArray(o.picks)&&Array.isArray(o.stars)&&Array.isArray(o.votes)){
   state={...state,id:o.id,name:typeof o.name==='string'?o.name:'',rev:o.rev||0,picks:o.picks.filter(k=>card[k]),stars:o.stars.filter(k=>o.picks.includes(k)&&card[k]).slice(0,3),votes:o.votes.filter(Ballot.valid)}
  }
  localStorage.setItem(storageKey,JSON.stringify(state))
 }catch{memOnly=true}
 window.addEventListener('storage',e=>{if(e.key===storageKey&&e.newValue){const n=JSON.parse(e.newValue);if(!n||!Array.isArray(n.votes))return;state=n;syncUI();if(active==='summary')showSummary();if(active==='mine'&&!$('#modal').open)showMine()}})
}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{memOnly=true}syncUI()}
function openHash(){
 let h=location.hash.slice(1);
 if(h.startsWith('v=')){
  const raw='#'+h;history.replaceState(null,'','#summary');jump('summary',false);previewImports(raw);return
 }
 jump(h||'home',false)
}
function guideURL(){return location.origin+location.pathname}
const newestMe=()=>state.votes.find(v=>v.id===state.id),isSame=(b)=>!!b&&b.name===state.name.trim()&&JSON.stringify(b.picks)===JSON.stringify(state.picks)&&JSON.stringify(b.stars)===JSON.stringify(state.stars);
const isDirty=()=>!isSame(newestMe())&&(!!state.picks.length||!!newestMe());
function offer(title,value,note){
 modal('<div class="detailbody"><h3>'+esc(title)+'</h3><p>'+esc(note)+'</p><textarea aria-label="可复制的内容" readonly id="out" rows="'+(value.includes('\n')?7:3)+'">'+esc(value)+'</textarea><div class="actions">'+btn('copy','out',ic('copy')+'复制'+(value.includes('\n')?'文字':'链接'),'primary')+(navigator.share?btn('system','out',ic('share')+'系统分享','outline'):'')+'</div><p id="offerNote" class="small">也可长按上方文字复制。</p></div>')
}
async function copyOut(id){
 let field=document.getElementById(id),ok=false;
 try{await navigator.clipboard.writeText(field.value);ok=true}catch{field.focus();field.select();field.setSelectionRange(0,field.value.length);try{ok=document.execCommand('copy')}catch{}}
 $('#offerNote').textContent=ok?'已复制，可以粘贴到家庭群。':'请长按选中文字，再点复制。';$('#offerNote').className='notice small'
}
function sendVote(){
 if(!state.picks.length){notify('先挑几个感兴趣的地方');return}
 const old=newestMe();
 if(!state.name.trim())state.name='旅伴'+state.id.slice(-4).toUpperCase();
 const dup=state.votes.find(b=>b.id!==state.id&&b.name===state.name.trim());
 if(dup){notify('这个称呼已有人使用，请换个称呼');return}
 const b={id:state.id,name:state.name.trim(),rev:isSame(old)?old.rev:Math.max(old?.rev||0,state.rev)+1,picks:[...state.picks],stars:[...state.stars]};
 if(!Ballot.valid(b)){notify('请使用不超过 12 个字的称呼');return}
 state.votes=Ballot.combine(state.votes,[b]).votes;state.rev=b.rev;state.name=b.name;persist();showMine();
 offer('把选票发回家庭群',guideURL()+'#v='+Ballot.encode(b),'已在本机记下「'+b.name+'」的 '+b.picks.length+' 处选择。请把下方链接发给汇总人，对方打开确认后才会计入。同一设备改选后再发，新版会替换旧版。')
}
function previewImports(raw){
 const {found,invalid}=Ballot.parse(raw);
 if(!found.length){modal('<div class="detailbody"><h3>没有识别到选票</h3><p>请复制「我的清单」生成的完整选票链接，内容应包含 #v= 。普通图鉴链接不含选票。</p>'+btn('close','','返回','primary')+'</div>');return}
 const clean=Ballot.combine([],found).votes;
 pending=clean.filter(a=>!state.votes.some(b=>b.id===a.id&&b.rev>=a.rev));
 const clash=state.votes.concat(pending).some((a,i,list)=>list.some(b=>a.name===b.name&&a.id!==b.id));
 modal('<div class="detailbody"><h3>'+(pending.length?'核对家人的选择':'选票已经在汇总里')+'</h3><p>识别 '+found.length+' 份。待加入或更新 '+pending.length+' 份，重复或旧版 '+(found.length-pending.length)+' 份。'+(invalid?'另有 '+invalid+' 份格式不完整。':'')+'</p>'+(clash?'<p class="notice warn">不同设备有相同称呼。请确认是不是同一人，重复项可以在汇总中移除。</p>':'')+pending.map(b=>'<p><b>'+esc(b.name)+' · '+b.picks.length+' 处'+(state.votes.some(a=>a.id===b.id)?'（更新）':'')+'</b><br>'+b.picks.map(k=>(b.stars.includes(k)?'★ ':'')+card[k].title).join('、')+'</p>').join('')+'<div class="actions">'+(pending.length?btn('accept','','加入全家汇总','primary'):'')+btn('close','',pending.length?'取消':'知道了','outline')+'</div></div>')
}
function empty(head,txt){return '<div class="empty"><h3>'+head+'</h3><p>'+txt+'</p>'+btn('go','atlas','去选景点','primary')+'</div>'}
const warning=()=>memOnly?'<p class="notice warn">此浏览器无法保存进度，请在关闭页面前复制选票或汇总文字。</p>':'';
function showMine(){
 const old=newestMe(),ready2send=state.picks.length>0;
 $('#mine').innerHTML='<div class="over">MY PICKS</div><h2>我的清单</h2>'+warning()+'<p class="intro">勾选感兴趣的地方，再挑最多 3 处「最想去」。未标星的地点也会计入票数。</p>'+
 (ready2send?'<div class="panel"><div class="row"><h3>想去 '+state.picks.length+' 处</h3><b>最想去 '+state.stars.length+' / 3</b></div>'+state.picks.map(k=>{
 const a=card[k],star=state.stars.includes(k);
 return '<div class="minirow">'+img(a.imgs[0])+btn('info',k,'<strong>'+a.title+'</strong><small>'+groups.find(g=>g[0]===a.group)[1]+' · '+a.time+'</small>'+smallRating(a),'desc')+btn('star',k,ic('star')+'最想去','star '+(star?'on':''),'aria-pressed="'+star+'"')+btn('pickremove',k,ic('close'),'remove','aria-label="移除'+a.title+'"')+'</div>'
 }).join('')+'</div><div class="panel"><h3>交给家人汇总</h3><label class="field">怎么称呼你？<input id="nickname" type="text" maxlength="12" autocomplete="off" value="'+esc(state.name)+'" placeholder="可用昵称，留空将自动生成代号"></label><p class="small">选票含称呼、选择和随机编号，拿到链接的人都能看见。普通图鉴链接不含选票。</p>'+(old?'<p class="notice">'+(isDirty()?'改过选择，请生成新版并重新发给汇总人。':'本机已记下这份选票，分享后请让汇总人打开并确认。')+'</p>':'')+'<div class="actions">'+btn('send','',ic('share')+(old&&!isDirty()?'再发一次选票':'生成选票链接'),'primary')+btn('go','atlas','继续挑选','outline')+'</div></div>':empty('还没有选择景点','看照片时点「想去」，这里会收好你的选择。'))+
 (old?'<div class="actions">'+btn('go','summary','查看本机汇总','minor')+btn('another','','同一部手机替家人填','outline')+'</div>':'')+
 '<p class="hint">选择只存在当前浏览器。换手机或清除缓存前，请保留已分享的选票链接。</p>';
 const f=$('#nickname');if(f)f.oninput=()=>{state.name=f.value;persist()}
}
function ranking(rows){
 return rows.map(r=>{const a=card[r.key];return '<div class="minirow">'+img(a.imgs[0])+'<div class="rank"><div class="row">'+btn('info',a.id,'<strong>'+a.title+'</strong>')+'<b>'+r.names.length+' / '+state.votes.length+' 人</b></div><div class="bar"><i style="width:'+(r.names.length/state.votes.length*100)+'%"></i></div>'+smallRating(a)+'<small>'+r.names.map(esc).join('、')+(r.stars.length?'　★ 最想去 '+r.stars.map(esc).join('、'):'')+'</small></div></div>'}).join('')
}
const filteredRanks=(next)=>Ballot.ranks(state.votes).filter(r=>(card[r.key].group==='au')===next);
function showSummary(){
 let vs=state.votes,cur=filteredRanks(false),later=filteredRanks(true),cons=cur.filter(r=>vs.length>=2&&r.names.length===vs.length),stars=cur.filter(r=>r.stars.length);
 $('#summary').innerHTML='<div class="over">FAMILY PICKS</div><h2>全家汇总</h2>'+warning()+'<p class="intro">汇总保存在这台设备的当前浏览器。打开家人发回的选票链接，或一次粘贴多条链接，确认后一起计票。</p>'+
 (voteNotice?'<p class="notice">'+esc(voteNotice)+'</p>':'')+
 (isDirty()?'<div class="notice">自己的清单还没更新到汇总。'+btn('go','mine','去交票','textbtn')+'</div>':'')+
 '<div class="votegrid"><div class="panel"><strong>'+vs.length+' 份</strong>已汇入选票</div><div class="panel"><strong>'+(vs.length>1?cons.length+' 处':'待汇入')+'</strong>本次所有人都想去</div></div>'+
 '<div class="panel"><h3>收家人的选票</h3><textarea id="incoming" rows="3" aria-label="粘贴选票" placeholder="可直接粘贴包含多条选票链接的聊天记录"></textarea><div class="actions">'+btn('import','','核对并汇入','primary')+btn('share','','发空白图鉴','outline')+'</div><p class="small" style="margin-top:10px">同一编号只保留最新版本。建议固定在同一部手机、同一个浏览器汇总。</p></div>'+
 (vs.length?'<div class="panel"><div class="row"><h3>已收到</h3>'+btn('results','','复制汇总','minor')+'</div><div class="people">'+vs.map(b=>btn('person',b.id,esc(b.name)+' · '+b.picks.length+' 处')).join('')+'</div><p class="small" style="margin-top:10px">点称呼查看明细或移除误收的选票。</p></div>'+
 '<div class="panel"><h3>本次自驾 · '+cur.length+' 处</h3><p class="small">按想去人数排序，同票优先看标星人数。★ 表示最想去。游客口碑不影响票数和排序。</p>'+(cur.length?ranking(cur):'<p>目前只收到了另程收藏。</p>')+'</div>'+
 '<div class="panel"><h3>沿途分布</h3><p class="small">按墨尔本、沿海各段、悉尼及其他支线排列。人数按该段选过任意景点的成员去重。</p>'+[['墨尔本','arc ngv garden zoo rail heales stk'],['菲利普岛与威尔逊岬','phillip wilsons'],['吉普斯兰湖区至马拉库塔','metung raymond lakes malla'],['伊登至纳鲁马','eden narooma'],['佩布利海滩至杰维斯湾','batemans jervis'],['凯阿马至海崖大桥','kiama bridge'],['悉尼及蓝山','harbour opera manly bondi fish blue'],['内陆备选','beechworth albury canberra'],['西向大洋路','lorne apollo apostles']].map(([t,ks])=>{let ids=ks.split(' '),incl=vs.filter(b=>b.picks.some(k=>ids.includes(k)));if(!incl.length)return '';return '<div class="line"><div><b>'+t+' · '+incl.length+' 人</b><p class="small">'+ids.filter(k=>cur.some(r=>r.key===k)).map(k=>card[k].short).join('、')+'</p></div></div>'}).join('')+'</div>'+
 (later.length?'<div class="panel"><h3>另程收藏 · '+later.length+' 处</h3>'+ranking(later)+'</div>':'')+
 '<div class="actions">'+btn('results','','复制规划用汇总','primary')+btn('backup','','备份选票','outline')+'</div>':empty('等大家选好，再一起看','每个成员从「我的清单」生成选票链接，再发给负责汇总的人。'));
 voteNotice=''
}
function summaryText(){
 const part=r=>r.map(d=>card[d.key].title+' · '+d.names.length+' 人（'+d.names.join('、')+'）'+(d.stars.length?' ★ '+d.stars.join('、'):'')).join('\n')||'暂无';
 return ['墨尔本到悉尼 · 已收 '+state.votes.length+' 份选票','★ 为最想去','本次自驾',part(filteredRanks(false)),'另程收藏',part(filteredRanks(true))].join('\n')
}
function toggle(k){if(!card[k])return;
 if(state.picks.includes(k)){state.picks=state.picks.filter(x=>x!==k);state.stars=state.stars.filter(x=>x!==k)}
 else state.picks.push(k);
 persist();
 if(active==='mine')showMine();if(active==='summary')showSummary()
}
function voteAction(act,k,b){
 if(act==='pick'||act==='pickremove')toggle(k);
 if(act==='star'){
  if(state.stars.includes(k))state.stars=state.stars.filter(x=>x!==k);
  else if(state.stars.length>=3){notify('最多可标星 3 处，先取消一处再选');return}
  else state.stars.push(k);
  persist();showMine()
 }
 if(act==='copy')copyOut(k);
 if(act==='system'){
  const value=$('#out').value;navigator.share(value.includes('\n')?{text:value}:{title:'澳洲漫游',url:value}).catch(e=>{if(e.name!=='AbortError')$('#offerNote').textContent='请复制链接后分享。'})
 }
 if(act==='send')sendVote();
 if(act==='import')previewImports($('#incoming').value.slice(0,50000));
 if(act==='accept'){
  const result=Ballot.combine(state.votes,pending);state.votes=result.votes;pending=[];persist();voteNotice='新加入 '+result.added+' 份，更新 '+result.updated+' 份。';closeModal();showSummary();scrollTo(0,0)
 }
 if(act==='person'){
  const v=state.votes.find(a=>a.id===k);if(!v)return;
  modal('<div class="detailbody"><h3>'+esc(v.name)+' · '+v.picks.length+' 处</h3>'+v.picks.map(i=>'<p>'+(v.stars.includes(i)?'★ ':'')+card[i].title+'</p>').join('')+'<div class="actions">'+btn('removeask',k,'移出汇总','danger')+btn('close','','返回','outline')+'</div></div>')
 }
 if(act==='removeask')modal('<div class="detailbody"><h3>从本机汇总中移除这份票？</h3><p>移除不会清空个人清单，以后可以重新汇入链接。</p><div class="actions">'+btn('remove',k,'确认移除','danger')+btn('close','','保留','outline')+'</div></div>');
 if(act==='remove'){state.votes=state.votes.filter(v=>v.id!==k);persist();closeModal();showSummary()}
 if(act==='another'){
  if(isDirty()){notify('请先生成新版选票，保存当前选择');return}
  modal('<div class="detailbody"><h3>给下一位家人填一份？</h3><p>当前选票保留在全家汇总。新清单会使用新编号，不会覆盖先前的选择。</p><div class="actions">'+btn('new','','开始新清单','primary')+btn('close','','取消','outline')+'</div></div>')
 }
 if(act==='new'){state={...newDraft(),votes:state.votes};persist();region('all')}
 if(act==='results')offer('全家偏好汇总',summaryText(),'可以发到家庭群，或粘贴回对话用于规划行程。');
 if(act==='backup')offer('备份本机全部选票',state.votes.map(b=>guideURL()+'#v='+Ballot.encode(b)).join('\n'),'复制后妥善保存。换设备时，在新浏览器的「全家汇总」一起粘贴即可恢复。')
}
start().catch(e=>{console.error(e);$('#loading').textContent='图鉴加载未完成，请检查网络并刷新。';$('#main').prepend($('#loading'))});
