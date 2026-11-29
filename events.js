(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const TZ='Asia/Taipei',WD=['日','一','二','三','四','五','六'];
const CN={USD:'美國',US:'美國',EUR:'歐元區',GBP:'英國',JPY:'日本',CNY:'中國',CAD:'加拿大',AUD:'澳洲',NZD:'紐西蘭',CHF:'瑞士'};
const fday=d=>d.toLocaleDateString('en-CA',{timeZone:TZ});
const ftime=d=>d.toLocaleTimeString('zh-TW',{timeZone:TZ,hour12:false,hour:'2-digit',minute:'2-digit'});
const wd=k=>{const p=k.split('-');return WD[new Date(Date.UTC(+p[0],+p[1]-1,+p[2])).getUTCDay()];};
const addD=(k,n)=>{const p=k.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n));return d.toISOString().slice(0,10);};
const md=k=>{const p=k.split('-');return +p[1]+'/'+(+p[2]);};
let EV=[],NEWS=[],UPD='',MISS=false,FILT=localStorage.getItem('ev_f')||'med';
function credit(){const e=$('fng');if(!e||!e.parentNode||$('fngcr'))return;const d=document.createElement('div');d.id='fngcr';d.className='muted';d.style.cssText='font-size:11px;margin-top:6px';d.innerHTML='資料來源：<a href="https://alternative.me/crypto/fear-and-greed-index/" target="_blank" style="color:#38bdf8">alternative.me</a>';e.parentNode.appendChild(d);}
function norm(e,cur){const o={c:e.c||'',i:e.i||'Medium',n:e.n||e.en||'',en:cur?'':(e.en||''),f:e.f||'',p:e.p||'',note:e.note||'',tent:!!e.tent,cur:cur,time:''};
if(e.t){const d=new Date(e.t);o.d=d;o.day=fday(d);o.time=ftime(d);}else if(e.day){o.day=e.day;o.d=new Date(e.day+'T12:00:00+08:00');}else return null;return o;}
const vis=e=>FILT==='high'?e.i==='High':FILT==='med'?e.i!=='Low':true;
const col=i=>i==='High'?'#f87171':i==='Medium'?'#fbbf24':'#64748b';
function item(e){return '<div class="evi" style="padding:6px 0;border-bottom:1px solid #334155"><div><span style="color:'+col(e.i)+'">●</span> <b>'+(e.time?e.time+'　':'')+esc(e.n)+'</b> <span class="tg">'+(CN[e.c]||esc(e.c))+'</span>'+(e.cur?'<span class="tg">人工查證</span>':'')+(e.tent?'<span class="tg">未確認</span>':'')+'</div>'+((e.f||e.p)?'<div class="muted" style="font-size:12px">預期 '+esc(e.f||'—')+'｜前值 '+esc(e.p||'—')+'</div>':'')+(e.en?'<div class="muted" style="font-size:11.5px">'+esc(e.en)+'</div>':'')+(e.note?'<div class="muted" style="font-size:11.5px">'+esc(e.note)+'</div>':'')+'</div>';}
function render(){const el=$('evroot');if(!el)return;const now=new Date(),today=fday(now),end7=addD(today,7),end14=addD(today,14);
const all=EV.filter(e=>e.day>=today).sort((a,b)=>a.d-b.d);
const rem=all.filter(e=>e.i==='High'&&e.day<=end7);
let h='<div class="card"><h3>未來 7 天高重要度提醒</h3>'+(rem.length?rem.map(e=>'<div class="kv"><span>'+md(e.day)+'（'+wd(e.day)+'）'+(e.time?' '+e.time:'')+'　'+esc(e.n)+(e.tent?'（未確認）':'')+'</span></div>').join(''):'<p class="muted">目前沒有高重要度事項。'+(MISS?'尚未取得下週資料，週一自動更新後會出現。':'')+'</p>')+'</div>';
h+='<div class="card"><div class="row" style="padding:0 0 8px">'+[['high','僅高重要度'],['med','中以上'],['all','全部']].map(f=>'<button class="chip'+(FILT===f[0]?' on':'')+'" data-f="'+f[0]+'">'+f[1]+'</button>').join('')+'</div>';
const by={};all.filter(e=>vis(e)&&e.day<=end14).forEach(e=>{(by[e.day]=by[e.day]||[]).push(e);});
const ks=Object.keys(by).sort();h+=ks.length?ks.map(k=>'<div class="evd"><b class="d">'+md(k)+' 週'+wd(k)+'</b>'+(k===today?'<span class="tg now">今天</span>':'')+by[k].map(item).join('')+'</div>').join(''):'<p class="muted">沒有符合條件的事項。</p>';
h+='<p class="muted" style="font-size:11.5px;margin-top:8px">時間皆為台灣時間。資料：Forex Factory 公開日曆（經濟數據與官員講話，自動更新）＋「人工查證」清單（政治、公司事件，由助手上網查證）。更新：'+esc(UPD||'—')+'</p></div>';
if(NEWS.length)h+='<div class="card"><h3>新聞偵測到的可能事件</h3><p class="muted" style="font-size:11.5px">用關鍵字（聽證會、股東大會、就職、峰會…）自動比對，可能有雜訊或過期，請自己判斷。</p><div class="news">'+NEWS.map(n=>'<a target="_blank" href="'+esc(n.link)+'">'+esc(n.title)+'<small>'+esc(n.src)+'</small></a>').join('')+'</div></div>';
el.innerHTML=h;el.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{FILT=b.dataset.f;localStorage.setItem('ev_f',FILT);render();});}
function today(){const el=$('todayev');if(!el)return;const t=fday(new Date()),tm=addD(t,1);let h='';[[t,'今天'],[tm,'明天']].forEach(p=>{const it=EV.filter(e=>e.day===p[0]&&e.i==='High').sort((a,b)=>a.d-b.d);h+='<div class="evs" style="color:#93c5fd;font-size:12px;margin-top:6px">'+p[1]+'（'+md(p[0])+'）</div>'+(it.length?it.map(e=>'<div class="evi k" style="color:#fbbf24;font-size:13px;line-height:1.6">● '+(e.time?e.time+' ':'')+esc(e.n)+'</div>').join(''):'<div class="evi muted" style="font-size:13px">沒有高重要度事項</div>');});el.innerHTML=h+'<div class="muted" style="font-size:11.5px;margin-top:6px">完整清單在「資訊 → 本週事件」。</div>';}
async function j(u){const r=await fetch(u+'?'+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;return r.json();}
credit();
(async()=>{let a=null,c=null;try{a=await j('events.json');}catch(e){}try{c=await j('curated.json');}catch(e){}
if(a){UPD=String(a.updated||'').replace('T',' ').slice(0,16);NEWS=a.news||[];EV=(a.events||[]).map(e=>norm(e,false)).filter(Boolean);MISS=!(a.ff||[]).some(x=>x.indexOf('next')>=0);}
if(c)EV=EV.concat((c.events||[]).map(e=>norm(e,true)).filter(Boolean));
if(!a&&$('evroot'))$('evroot').innerHTML='<div class="card"><p class="muted">尚未產生 events.json（每日自動更新還沒跑過）。人工查證清單仍會顯示在下方。</p></div>';
render();today();})();
})();
(function(){
var RULES=[{m:/exam\.html/,s:0,r:[[/嚴師訓話/g,'導師訓話']]},{m:/systems\.html|app\.html/,s:8,r:[[/K\s?線/g,'永續合約']]}];
function fix(doc,ru){try{var w=doc.createTreeWalker(doc.body,4),n,l=[];while((n=w.nextNode()))l.push(n);l.forEach(function(t){var v=t.nodeValue;if(!v)return;if(ru.s&&v.trim().length>ru.s)return;var o=v;ru.r.forEach(function(p){o=o.replace(p[0],p[1]);});if(o!==v)t.nodeValue=o;});}catch(e){}}
function hook(f){var src=f.getAttribute('src')||'',ru=null,d;RULES.forEach(function(x){if(x.m.test(src))ru=x;});if(!ru)return;try{d=f.contentDocument;}catch(e){return;}if(!d||!d.body||d.__fixed)return;d.__fixed=1;fix(d,ru);new MutationObserver(function(){fix(d,ru);}).observe(d.body,{childList:true,subtree:true,characterData:true});}
setInterval(function(){document.querySelectorAll('iframe').forEach(hook);},800);
})();
