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
(function(){
function ema(a,n){var k=2/(n+1),e=a[0],o=[],i;for(i=0;i<a.length;i++){e=i?a[i]*k+e*(1-k):a[i];o.push(e);}return o;}
function calc(c){var cl=c.map(function(x){return x.c;}),e12=ema(cl,12),e26=ema(cl,26),dif=cl.map(function(_,i){return e12[i]-e26[i];}),dea=ema(dif,9),K=50,D=50,kd=[],i,j;
for(i=0;i<c.length;i++){var lo=1e18,hi=-1e18;for(j=Math.max(0,i-8);j<=i;j++){if(c[j].l<lo)lo=c[j].l;if(c[j].h>hi)hi=c[j].h;}var rsv=hi==lo?50:(c[i].c-lo)/(hi-lo)*100;K=2/3*K+rsv/3;D=2/3*D+K/3;kd.push([K,D,3*K-2*D]);}
return{dif:dif,dea:dea,kd:kd};}
function patchSys(win,doc){
if(win.__pt)return;win.__pt=1;try{win.eval('upRed=false');win.redraw();}catch(e){}
var of=win.fetch.bind(win),lv=doc.getElementById('live'),bg=doc.createElement('span');
bg.style.cssText='font-size:11px;color:#94a3b8;border:1px solid #334155;border-radius:5px;padding:1px 6px;margin-left:6px';bg.textContent='永續合約';
if(lv&&lv.parentNode)lv.parentNode.insertBefore(bg,lv);
win.fetch=function(u,o){var s=typeof u==='string'?u:((u&&u.url)||'');
if(s.indexOf('/api/v3/klines')>-1){var fu=s.replace(/^https?:\/\/[^\/]+\/api\/v3\/klines/,'https://fapi.binance.com/fapi/v1/klines');
return of(fu,o).then(function(r){if(r&&r.ok){bg.textContent='永續合約';return r;}bg.textContent='現貨（備援）';return of(u,o);}).catch(function(){bg.textContent='現貨（備援）';return of(u,o);});}
return of(u,o);};
var OW=win.WebSocket;
win.WebSocket=function(url,p){var nu=String(url).replace(/stream\.binance\.com(:9443)?/,'fstream.binance.com');return p?new OW(nu,p):new OW(nu);};
win.WebSocket.prototype=OW.prototype;['CONNECTING','OPEN','CLOSING','CLOSED'].forEach(function(k){win.WebSocket[k]=OW[k];});
var g=function(n){return win.eval(n);};
var IN={macd:false,kdj:false};try{IN=Object.assign(IN,JSON.parse(win.localStorage.getItem('sys_ind')||'{}'));}catch(e){}
var row=doc.createElement('div');row.className='row';
var lay=doc.getElementById('layers');if(lay&&lay.parentNode)lay.parentNode.insertBefore(row,lay.nextSibling);
var c2=doc.createElement('canvas');c2.style.cssText='display:none;margin:4px 6px;width:calc(100% - 12px);background:#0f172a;border-radius:8px';
var bx=doc.getElementById('box');if(bx&&bx.parentNode)bx.parentNode.insertBefore(c2,bx.nextSibling);
function btns(){row.innerHTML='';[['macd','MACD'],['kdj','KDJ']].forEach(function(a){var b=doc.createElement('button');b.className='chip'+(IN[a[0]]?' on':'');b.textContent=a[1]+(IN[a[0]]?' 開':' 關');b.onclick=function(){IN[a[0]]=!IN[a[0]];try{win.localStorage.setItem('sys_ind',JSON.stringify(IN));}catch(e){}btns();ind();};row.appendChild(b);});}
function ind(){var n=(IN.macd?1:0)+(IN.kdj?1:0),S=g('S');if(!n||S.tv||!S.c.length){c2.style.display='none';return;}
c2.style.display='block';var W=g('W'),V=g('V'),M=g('M'),up=g('colUp()'),dn=g('colDn()');
var dpr=win.devicePixelRatio||1,w=c2.clientWidth||W,h=100*n;c2.style.height=h+'px';c2.width=Math.round(w*dpr);c2.height=Math.round(h*dpr);
var x=c2.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#0f172a';x.fillRect(0,0,w,h);
var c=S.c,m=calc(c),cwv=(W-M.l-M.r)/V.n,i0=Math.max(0,Math.floor(V.start)-1),i1=Math.min(c.length-1,Math.ceil(V.start+V.n)),top=0,i;
function xf(k){return M.l+(k-V.start+0.5)*cwv;}
function ys(lo,hi){return function(v){return top+6+(hi-v)/((hi-lo)||1)*88;};}
function line(arr,y,color){x.strokeStyle=color;x.lineWidth=1.2;x.beginPath();var f=true,k;for(k=i0;k<=i1;k++){var v=arr(k);if(v==null)continue;if(f){x.moveTo(xf(k),y(v));f=false;}else x.lineTo(xf(k),y(v));}x.stroke();}
function title(t){x.font='10px -apple-system,sans-serif';x.fillStyle='#94a3b8';x.textAlign='left';x.fillText(t,M.l+4,top+12);}
function sep(){x.strokeStyle='rgba(148,163,184,.25)';x.lineWidth=1;x.beginPath();x.moveTo(0,top+0.5);x.lineTo(w,top+0.5);x.stroke();}
if(IN.macd){var lo=1e18,hi=-1e18;for(i=i0;i<=i1;i++){[m.dif[i],m.dea[i],m.dif[i]-m.dea[i],0].forEach(function(v){if(v<lo)lo=v;if(v>hi)hi=v;});}
var y=ys(lo,hi);if(top)sep();x.strokeStyle='rgba(148,163,184,.3)';x.beginPath();x.moveTo(M.l,y(0));x.lineTo(w-M.r,y(0));x.stroke();
var bw=Math.max(1,cwv*0.6);for(i=i0;i<=i1;i++){var hv=m.dif[i]-m.dea[i],ya=y(hv),yb=y(0);x.fillStyle=hv>=0?up:dn;x.fillRect(xf(i)-bw/2,Math.min(ya,yb),bw,Math.max(1,Math.abs(ya-yb)));}
line(function(k){return m.dif[k];},y,'#38bdf8');line(function(k){return m.dea[k];},y,'#fbbf24');title('MACD 12,26,9　藍=DIF　黃=DEA');top+=100;}
if(IN.kdj){var lo2=0,hi2=100;for(i=i0;i<=i1;i++){[m.kd[i][0],m.kd[i][1],m.kd[i][2]].forEach(function(v){if(v<lo2)lo2=v;if(v>hi2)hi2=v;});}
var y2=ys(lo2,hi2);if(top)sep();[20,80].forEach(function(v){x.setLineDash([3,3]);x.strokeStyle='rgba(148,163,184,.3)';x.beginPath();x.moveTo(M.l,y2(v));x.lineTo(w-M.r,y2(v));x.stroke();x.setLineDash([]);});
line(function(k){return m.kd[k][0];},y2,'#38bdf8');line(function(k){return m.kd[k][1];},y2,'#fbbf24');line(function(k){return m.kd[k][2];},y2,'#c084fc');title('KDJ 9,3,3　藍=K　黃=D　紫=J');top+=100;}}
var od=win.draw;win.draw=function(){var r=od.apply(this,arguments);try{ind();}catch(e){}return r;};
btns();try{ind();}catch(e){}
setTimeout(function(){try{var s=doc.getElementById('sym');if(s)s.dispatchEvent(new win.Event('change'));}catch(e){}},300);}
setInterval(function(){document.querySelectorAll('iframe').forEach(function(f){var s=f.getAttribute('src')||'';if(!/systems\.html/.test(s))return;try{var w=f.contentWindow,d=f.contentDocument;if(d&&d.readyState==='complete'&&w&&typeof w.draw==='function'&&typeof w.eval==='function'&&!w.__pt)patchSys(w,d);}catch(e){}});},1000);
})();
(function(){
function sync(){var b=document.getElementById('aiw');if(!b)return;var o=document.querySelector('nav button.on'),k=o?o.getAttribute('data-t'):'0';b.style.display=(k==='4'||k==='5')?'none':'flex';}
setInterval(sync,300);
})();
(function(){var s=document.createElement('script');s.src='headline.js?v='+Math.floor(Date.now()/600000);document.body.appendChild(s);})();
(function(){
var st=document.createElement('style');st.textContent='.up{color:#34d399!important}.dn{color:#f87171!important}';document.head.appendChild(st);
function fixTxt(){var e=document.getElementById('flowtb'),p=e&&e.parentNode&&e.parentNode.querySelector('p.muted');if(p&&p.textContent.indexOf('紅漲綠跌（台灣慣例）')>=0)p.textContent=p.textContent.replace('紅漲綠跌（台灣慣例）','綠漲紅跌（美股慣例）');}
setInterval(fixTxt,1000);
})();
