(function(){
if(window.__hl)return;
var $=function(i){return document.getElementById(i)};
if(!$('t0')||!$('t2')||!$('tape')||!$('isw'))return;
window.__hl=1;
var TZ='Asia/Taipei',NOISE=' -娛樂 -八卦 -明星 -藝人 -體育 -球賽',CK='hl_cache_news32',TTL=600000,KEEP=36*3600000;
var TOP=[
{k:'virus',n:'疫情',c:'#f87171',w:'2d',q:'(新型病毒 OR 疫情 OR 不明肺炎 OR 傳染病 OR 世衛組織 OR 公共衛生緊急 OR 禽流感 OR 大流行 OR 封城) (爆發 OR 擴散 OR 確診 OR 緊急 OR 警報 OR 死亡)'+NOISE},
{k:'virus',n:'疫情',c:'#f87171',w:'2d',en:1,q:'(outbreak OR "novel virus" OR pandemic OR "public health emergency" OR "mystery illness") (spread OR cases OR emergency OR lockdown OR WHO)'},
{k:'cyber',n:'資安',c:'#22d3ee',w:'2d',q:'(大規模網路攻擊 OR 勒索軟體 OR 資料外洩 OR 零日漏洞 OR 資安事件 OR 駭客入侵 OR 全球當機 OR CrowdStrike OR "Palo Alto Networks" OR Fortinet OR Zscaler OR SentinelOne OR Okta OR 資安股) (股價 OR 財報 OR 市場 OR 銀行 OR 交易所 OR 停擺 OR 全球 OR 重大 OR 影響 OR 漏洞)'+NOISE},
{k:'cyber',n:'資安',c:'#22d3ee',w:'2d',en:1,q:'(cyberattack OR ransomware OR "data breach" OR "zero-day" OR "global outage") (stocks OR bank OR exchange OR market OR CrowdStrike OR Microsoft OR "critical infrastructure" OR billion)'},
{k:'cb',n:'央行利率',c:'#60a5fa',w:'1d',q:'(聯準會 OR 升息 OR 降息 OR 央行 OR 通膨 OR CPI OR 非農 OR 日銀 OR 歐洲央行 OR 鮑爾) (利率 OR 決議 OR 數據 OR 談話 OR 意外)'+NOISE},
{k:'geo',n:'戰爭地緣',c:'#fbbf24',w:'1d',q:'(戰爭 OR 開戰 OR 空襲 OR 飛彈 OR 制裁 OR 關稅 OR 封鎖 OR 荷莫茲 OR 台海 OR 停火) (市場 OR 油價 OR 全球 OR 股市 OR 緊張)'+NOISE},
{k:'crypto',n:'加密貨幣',c:'#a78bfa',w:'1d',q:'(比特幣 OR 加密貨幣 OR 以太幣 OR 交易所) (暴跌 OR 暴漲 OR 駭客 OR 被盜 OR ETF OR SEC OR 破產 OR 監管 OR 清算)'+NOISE},
{k:'mkt',n:'股市能源',c:'#34d399',w:'1d',q:'(美股 OR 熔斷 OR 崩盤 OR 原油 OR OPEC OR 黃金 OR 美元 OR 美債) (重挫 OR 飆升 OR 創高 OR 恐慌 OR 緊急 OR 大跌 OR 暴跌)'+NOISE},{"k": "blackrock", "n": "貝萊德", "c": "#60a5fa", "w": "2d", "q": "(貝萊德 OR BlackRock) -娛樂 -八卦 -明星 -藝人 -體育 -球賽"},{"k": "goldman", "n": "高盛集團", "c": "#93c5fd", "w": "2d", "q": "(高盛 OR \"Goldman Sachs\") -娛樂 -八卦 -明星 -藝人 -體育 -球賽"},{"k": "nvidia", "n": "輝達", "c": "#a3e635", "w": "2d", "q": "(輝達 OR NVIDIA OR NVDA) -娛樂 -八卦 -明星 -藝人 -體育 -球賽"},{"k": "spacex", "n": "SpaceX", "c": "#c4b5fd", "w": "2d", "q": "SpaceX -娛樂 -八卦 -明星 -藝人 -體育 -球賽"},{"k": "tesla", "n": "Tesla／TSLA", "c": "#f87171", "w": "2d", "q": "(特斯拉 OR Tesla OR TSLA) -娛樂 -八卦 -明星 -藝人 -體育 -球賽"}];
var FT=[['all','全部'],['virus','疫情'],['cyber','資安'],['cb','央行利率'],['geo','戰爭地緣'],['crypto','加密貨幣'],['mkt','股市能源'],["blackrock", "貝萊德"],["goldman", "高盛集團"],["nvidia", "輝達"],["spacex", "SpaceX"],["tesla", "Tesla／TSLA"]];
var MAJ=/被盜|遭駭|被駭|駭客|盜走|盜取|外洩|攻擊|勒索|漏洞|癱瘓|當機|hack|exploit|stolen|drain|breach|outage|ransom/i;
function isMajor(x){return (x.k==='cyber'||x.k==='crypto')&&Date.now()-x.t<86400000&&MAJ.test(x.title)}
var ITEMS=[],UP=0,FK='all',wrapped=0,ATTEMPT=0,STATUS='尚未抓取',ERRORS=[],BUSY=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
function hm(ms){return new Date(ms).toLocaleTimeString('zh-TW',{timeZone:TZ,hourCycle:'h23',hour:'2-digit',minute:'2-digit'})}
function dk(ms){return new Date(ms).toLocaleDateString('en-CA',{timeZone:TZ})}
function dlabel(ms){var d=dk(ms),t=dk(Date.now()),y=dk(Date.now()-86400000);return d===t?'今天':d===y?'昨天':d.slice(5).replace('-','/')}
function stamp(ms){return ms?dlabel(ms)+' '+hm(ms):'尚無紀錄'}
function drawStatus(){var newest=ITEMS.reduce(function(a,x){return Math.max(a,x.t||0)},0);['hl-mq','hl-list'].forEach(function(id){var anchor=$(id);if(!anchor)return;var box=$(id+'-status');if(!box){box=document.createElement('div');box.id=id+'-status';box.setAttribute('role','status');box.setAttribute('aria-live','polite');box.style.cssText='font-size:12px;line-height:1.6;margin:8px 0;white-space:pre-line;overflow-wrap:anywhere;';anchor.parentNode.insertBefore(box,anchor)}box.style.color=ERRORS.length||STATUS.indexOf('未取得')>=0?'#fbbf24':'#94a3b8';box.textContent='新聞版 32｜伺服器最後嘗試：'+stamp(NEWS_ATTEMPT)+'\n'+STATUS+'\n最後嘗試：'+stamp(ATTEMPT)+'｜資料取得：'+stamp(UP)+'\n最新新聞發布：'+stamp(newest)+(newest&&Date.now()-newest>6*3600000?'（超過 6 小時，請留意來源時效）':'')+(ERRORS.length?'\n失敗查詢：'+ERRORS.join('；'):'')})}
var st=document.createElement('style');st.textContent='.hl-mq{overflow:hidden;white-space:nowrap;font-size:14px}.hl-tr{display:inline-block;animation:hlm 60s linear infinite}.hl-i{margin-right:40px}.hl-i b{color:#fbbf24;margin-right:4px}@keyframes hlm{from{transform:translateX(0)}to{transform:translateX(-50%)}}.hl-r{display:flex;gap:8px;padding:0}.hl-t{width:48px;flex:0 0 auto;text-align:right;padding-top:9px}.hl-t b{font-size:14px;color:#e2e8f0}.hl-t small{display:block;color:#64748b;font-size:11px}.hl-d{width:10px;flex:0 0 auto;position:relative}.hl-d:before{content:"";position:absolute;left:4px;top:0;bottom:0;width:2px;background:#334155}.hl-d i{position:absolute;left:0;top:13px;width:10px;height:10px;border-radius:50%}.hl-x{flex:1;padding:8px 0;border-bottom:1px solid #334155;font-size:14px;line-height:1.5}.hl-x a{color:#e2e8f0;text-decoration:none}.hl-x small{display:block;margin-top:3px;color:#64748b;font-size:12px}.hl-tag{padding:1px 6px;border-radius:4px;font-size:11px;margin-right:6px;color:#0b1220;font-weight:700}';document.head.appendChild(st);
var card=document.createElement('div');card.className='card';card.id='hl-card';card.style.cursor='pointer';
card.innerHTML='<h3>今日頭條 <span id="hl-up" class="muted" style="font-size:11px;font-weight:400"></span></h3><div id="hl-mq" class="hl-mq muted">載入中…</div><div class="muted" style="font-size:11.5px;margin-top:6px">點一下看完整時間線（資訊 → 今日頭條）</div>';
$('tape').parentNode.insertBefore(card,$('tape').nextSibling);
card.onclick=function(){if(typeof show==='function')show(2);ensureTab();if(window.infoSub)window.infoSub(3)};
function clean(t){return String(t).replace(/\s+-\s+[^-]+$/,'')}
function srcOf(t){var m=String(t).match(/\s+-\s+([^-]+)$/);return m?m[1]:''}
var NEWS_DATA=null,NEWS_FETCHED=0,NEWS_ATTEMPT=0;
function fetchTopic(t){
if(!NEWS_DATA)NEWS_DATA=new Promise(function(resolve,reject){var done=false,ctl=typeof AbortController!=='undefined'?new AbortController():null;var timer=setTimeout(function(){if(done)return;done=true;reject(new Error('站內新聞檔逾時（15 秒）'));if(ctl)ctl.abort()},15000);var opts={cache:'no-store'};if(ctl)opts.signal=ctl.signal;fetch('headlines-data.json?check='+Date.now(),opts).then(function(r){if(!r.ok)throw new Error('站內新聞檔 HTTP '+r.status);return r.json()}).then(function(d){if(d.schema!==1||!Array.isArray(d.topics)||!Number.isFinite(d.attemptedAt))throw new Error('站內新聞檔格式錯誤');if(done)return;done=true;clearTimeout(timer);NEWS_ATTEMPT=d.attemptedAt;resolve(d)}).catch(function(e){if(done)return;done=true;clearTimeout(timer);reject(e)})});
return NEWS_DATA.then(function(d){var row=d.topics.filter(function(x){return x.key===t.k&&!!x.en===!!t.en})[0];if(!row||!Array.isArray(row.items))throw new Error('缺少分類資料');var err=row.error?String(row.error):'';if(!row.fetchedAt||Date.now()-row.fetchedAt>1800000)err=(err?err+'；':'')+'伺服器此分類超過 30 分鐘未成功抓取';var items=row.items.filter(function(x){return x&&Number.isFinite(x.t)&&typeof x.title==='string'&&typeof x.link==='string'&&/^https?:\/\//i.test(x.link)});if(items.length)NEWS_FETCHED=Math.max(NEWS_FETCHED,Number(row.fetchedAt)||0);return {items:items,error:err?t.n+(t.en?'（英文）':'（中文）')+'：'+err:null}}).catch(function(e){return {items:[],error:t.n+'：'+String(e.message||e)}})}
function merge(a){var now=Date.now(),seen={},out=[];a.filter(function(x){return x&&!isNaN(x.t)&&x.t<=now+600000&&now-x.t<=KEEP}).sort(function(p,q){return q.t-p.t}).forEach(function(x){var key=x.k+':'+x.title.toLowerCase().replace(/[^0-9a-z\u4e00-\u9fff]/g,'').slice(0,16);if(!key||seen[key])return;seen[key]=1;out.push(x)});return out.slice(0,1040)}
function load(force){if(BUSY)return BUSY;var c=null;try{c=JSON.parse(localStorage.getItem(CK));if(!c||!Array.isArray(c.items))c=null}catch(e){}
if(!force&&c&&Date.now()-c.u>=0&&Date.now()-c.u<TTL){ITEMS=merge(c.items);UP=Number(c.u)||0;STATUS='顯示本機快取；本次尚未向來源重新抓取';ERRORS=[];return Promise.resolve()}
NEWS_DATA=null;NEWS_FETCHED=0;NEWS_ATTEMPT=0;ATTEMPT=Date.now();STATUS='正在抓取新聞…';ERRORS=[];drawStatus();
BUSY=Promise.all(TOP.map(fetchTopic)).then(function(rs){var all=[];ERRORS=[];rs.forEach(function(r){all=all.concat(r.items);if(r.error)ERRORS.push(r.error)});var m=merge(all);if(m.length){ITEMS=m;UP=NEWS_FETCHED;STATUS=ERRORS.length?'部分查詢失敗（'+ERRORS.length+'/'+TOP.length+'），顯示其餘結果':'已取得新聞結果（不代表有新增新聞）';try{localStorage.setItem(CK,JSON.stringify({u:UP,items:m}))}catch(e){STATUS+='；本機快取寫入失敗'}}else{var old=merge(ITEMS.length?ITEMS:c?c.items:[]);ITEMS=old;if(!UP&&c)UP=Number(c.u)||0;STATUS=(ERRORS.length===TOP.length?'新聞更新失敗':'未取得最近 36 小時內的有效新聞')+(old.length?'，目前沿用舊資料':'，目前沒有可顯示的資料')}}).catch(function(){STATUS='新聞處理失敗，目前保留可用舊資料';ERRORS=['處理回應時發生非預期錯誤'];ITEMS=merge(ITEMS)}).then(function(){BUSY=null;drawStatus()});return BUSY}
function drawMq(){drawStatus();var el=$('hl-mq');if(!el)return;var up=$('hl-up');if(up)up.textContent=UP?'資料取得 '+stamp(UP):'尚未取得資料';var pin=ITEMS.filter(isMajor).slice(0,5),rest=ITEMS.filter(function(x){return pin.indexOf(x)<0}),top=pin.concat(rest).slice(0,15);
if(!top.length){el.innerHTML='<span class="muted">目前沒有可顯示的頭條，請查看上方更新狀態。</span>';return}
var h=top.map(function(x){return '<span class="hl-i"><b>'+hm(x.t)+'</b>'+(pin.indexOf(x)>=0?'<span style="color:#f87171">🚨 重大資安 </span>':x.k==='virus'?'🦠 ':x.k==='cyber'?'🔒 ':'')+esc(x.title)+'</span>'}).join(''),len=top.reduce(function(a,x){return a+x.title.length+8},0);
el.innerHTML=top.length>1?'<div class="hl-tr" style="animation-duration:'+Math.max(30,Math.round(len*0.3))+'s">'+h+h+'</div>':h;
card.style.borderLeft=(pin.length||ITEMS.some(function(x){return x.k==='virus'&&Date.now()-x.t<86400000}))?'3px solid #f87171':''}
function drawList(){drawStatus();var el=$('hl-list');if(!el)return;var l=ITEMS.filter(function(x){return FK==='all'||x.k===FK});
el.innerHTML=l.length?l.map(function(x){return '<div class="hl-r"><div class="hl-t"><b>'+hm(x.t)+'</b><small>'+dlabel(x.t)+'</small></div><div class="hl-d"><i style="background:'+x.c+'"></i></div><div class="hl-x"><a target="_blank" href="'+esc(x.link)+'">'+esc(x.title)+'</a><small><span class="hl-tag" style="background:'+x.c+'">'+x.n+'</span>'+esc(x.src)+(x.en?'（英文來源）':'')+'</small></div></div>'}).join(''):'<p class="muted">這個分類目前沒有新聞，資料狀態請見上方。</p>';
var f=$('hl-f');if(f)f.innerHTML=FT.map(function(t){return '<button class="chip'+(FK===t[0]?' on':'')+'" data-f="'+t[0]+'">'+t[1]+'</button>'}).join('')+'<button class="chip" data-f="_r">重新整理</button>';
var up=$('hl-up2');if(up)up.textContent=UP?'資料取得 '+stamp(UP)+'（台灣時間）':'尚未取得資料'}
function ensureTab(){var isw=$('isw');if(!isw||!isw.children||!isw.children.length)return false;
if(!$('hl-chip')){var b=document.createElement('button');b.className='chip';b.id='hl-chip';b.setAttribute('data-i','3');b.textContent='今日頭條';isw.appendChild(b)}
if(!$('i3')){var d=document.createElement('div');d.id='i3';d.style.display='none';d.innerHTML='<div class="card"><h3>今日頭條 <span id="hl-up2" class="muted" style="font-size:11px;font-weight:400"></span></h3><div class="row" id="hl-f" style="padding:0 0 8px"></div><div id="hl-list">載入中…</div><p class="muted" style="font-size:11.5px">時間為台灣時間，列出最近 36 小時內、可能影響全球市場的新聞（疫情與公衛事件、資安事件與資安股、央行利率、戰爭地緣、加密貨幣、股市能源、貝萊德、高盛集團、輝達、SpaceX、Tesla）。來源：Google 新聞聚合，用關鍵字篩選，可能有雜訊或漏掉，請自己判斷。點標題開原文。</p></div>';$('t2').appendChild(d);
$('hl-f').addEventListener('click',function(e){var b=e.target.closest?e.target.closest('button'):null;if(!b)return;var f=b.getAttribute('data-f');if(f==='_r'){refresh(true);return}FK=f;drawList()});drawList()}
if(!wrapped&&window.infoSub){wrapped=1;var o=window.infoSub;window.infoSub=function(i){o(i);var p=$('i3');if(p)p.style.display=(+i===3)?'block':'none';if(+i===3)refresh(true)};
if(localStorage.getItem('hub_info')==='3'&&$('t2').classList.contains('on'))window.infoSub(3)}
return true}
function addTopic(){try{if(typeof TOPICS==='undefined'||TOPICS.some(function(t){return t.n==='資安股'}))return;TOPICS.push({n:'資安股',q:'(CrowdStrike OR "Palo Alto Networks" OR Fortinet OR Zscaler OR SentinelOne OR Okta OR Cloudflare OR 資安股 OR 資安廠商) (股價 OR 財報 OR 營收 OR 併購 OR 漏洞 OR 事故 OR 財測 OR 目標價)'+NOISE});var tp=$('topics');if(tp&&tp.children.length&&typeof buildTopics==='function')buildTopics()}catch(e){}}
addTopic();
var tmr=setInterval(function(){if(ensureTab())clearInterval(tmr)},500);
function refresh(force){return load(force).then(function(){drawMq();drawList()})}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-ATTEMPT>60000)refresh(true)});refresh(true);setInterval(function(){refresh(true)},TTL);
})();
