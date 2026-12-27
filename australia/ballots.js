'use strict';
/* Compact return links. Keep this list stable; append new IDs at the end. */
const Ballot=(()=>{
 const ids='arc ngv garden zoo rail heales stk phillip wilsons metung raymond lakes malla eden narooma batemans jervis kiama bridge harbour opera manly bondi fish blue beechworth albury canberra lorne apollo apostles cairns kakadu uluru perth adelaide gold tas'.split(' ');
 const alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
 const unique=a=>Array.from(new Set(a));
 const base64=s=>btoa(Array.from(new TextEncoder().encode(s),n=>String.fromCharCode(n)).join('')).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
 const read64=s=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),u=>u.charCodeAt(0)));
 const valid=a=>a&&typeof a.id==='string'&&/^[a-z0-9]{10,16}$/.test(a.id)&&Number.isSafeInteger(a.rev)&&a.rev>0&&a.rev<1e9&&typeof a.name==='string'&&a.name.trim()===a.name&&a.name.length>0&&[...a.name].length<=12&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(a.name)&&[a.picks,a.stars].every(xs=>Array.isArray(xs)&&xs.length===unique(xs).length&&xs.every(k=>ids.includes(k)))&&a.picks.length>0&&a.stars.length<=3&&a.stars.every(k=>a.picks.includes(k));
 function encode(b){if(!valid(b))throw Error('请检查称呼和所选地点');return [b.id,b.rev,base64(b.name),...[b.picks,b.stars].map((a,i)=>(i?'S':'')+a.map(id=>alphabet[ids.indexOf(id)]).join(''))].join('.')}
 function decode(s){if(s.length>170)throw Error('选票无效');let [id,r,n,ps,st,...rest]=s.split('.');if(rest.length||!st||!st.startsWith('S')||!ps||!n||!/^\d{1,9}$/.test(r))throw Error('不完整');const translate=v=>[...v].map(i=>ids[alphabet.indexOf(i)]);const a={id,rev:Number(r),name:read64(n),picks:translate(ps),stars:translate(st.slice(1))};if(!valid(a)||encode(a)!==s)throw Error('内容无效');return a}
 function parse(text){
  const found=[];let invalid=0;
  for(let x of text.matchAll(/(?:#v=|AU1:)([a-zA-Z0-9._-]+)/g)){try{found.push(decode(x[1]))}catch{invalid++}}
  return {found,invalid}
 }
 function combine(existing,incoming){
  const votes=[...existing],stats={added:0,updated:0,skipped:0};
  for(const b of incoming){if(!valid(b))continue;const i=votes.findIndex(x=>x.id===b.id);if(i<0){votes.push(b);stats.added++}else if(b.rev>votes[i].rev){votes[i]=b;stats.updated++}else stats.skipped++}
  return {votes,...stats}
 }
 function ranks(votes){
  return ids.map(k=>({key:k,names:votes.filter(b=>b.picks.includes(k)).map(a=>a.name),stars:votes.filter(b=>b.stars.includes(k)).map(b=>b.name)})).filter(a=>a.names.length).sort((a,b)=>b.names.length-a.names.length||b.stars.length-a.stars.length||ids.indexOf(a.key)-ids.indexOf(b.key))
 }
 return {ids,valid,encode,parse,combine,ranks}
})();
if(typeof module!=='undefined')module.exports=Ballot;
