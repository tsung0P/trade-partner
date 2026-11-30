(function(W){
if(W.NEWSX)return;
var NOISE=' -娛樂 -八卦 -明星 -藝人 -體育 -球賽',CK='hl_cache_v1',TTL=600000,KEEP=36*3600000,LS=W.localStorage,DAYMAX=3;
var TOP=[
{k:'virus',n:'疫情',c:'#f87171',w:'2d',q:'(新型病毒 OR 疫情 OR 不明肺炎 OR 傳染病 OR 世衛組織 OR 公共衛生緊急 OR 禽流感 OR 大流行 OR 封城) (爆發 OR 擴散 OR 確診 OR 緊急 OR 警報 OR 死亡)'+NOISE},
{k:'virus',n:'疫情',c:'#f87171',w:'2d',en:1,q:'(outbreak OR "novel virus" OR pandemic OR "public health emergency" OR "mystery illness") (spread OR cases OR emergency OR lockdown OR WHO)'},
{k:'cyber',n:'資安',c:'#22d3ee',w:'2d',q:'(大規模網路攻擊 OR 勒索軟體 OR 資料外洩 OR 零日漏洞 OR 資安事件 OR 駭客入侵 OR 全球當機 OR CrowdStrike OR "Palo Alto Networks" OR Fortinet OR Zscaler OR SentinelOne OR Okta OR 資安股) (股價 OR 財報 OR 市場 OR 銀行 OR 交易所 OR 停擺 OR 全球 OR 重大 OR 影響 OR 漏洞)'+NOISE},
{k:'cyber',n:'資安',c:'#22d3ee',w:'2d',en:1,q:'(cyberattack OR ransomware OR "data breach" OR "zero-day" OR "global outage") (stocks OR bank OR exchange OR market OR CrowdStrike OR Microsoft OR "critical infrastructure" OR billion)'},
{k:'cb',n:'央行利率',c:'#60a5fa',w:'1d',q:'(聯準會 OR 升息 OR 降息 OR 央行 OR 通膨 OR CPI OR 非農 OR 日銀 OR 歐洲央行 OR 鮑爾) (利率 OR 決議 OR 數據 OR 談話 OR 意外)'+NOISE},
{k:'geo',n:'戰爭地緣',c:'#fbbf24',w:'1d',q:'(戰爭 OR 開戰 OR 空襲 OR 飛彈 OR 制裁 OR 關稅 OR 封鎖 OR 荷莫茲 OR 台海 OR 停火) (市場 OR 油價 OR 全球 OR 股市 OR 緊張)'+NOISE},
{k:'crypto',n:'加密貨幣',c:'#a78bfa',w:'1d',q:'(比特幣 OR 加密貨幣 OR 以太幣 OR 交易所) (暴跌 OR 暴漲 OR 駭客 OR 被盜 OR ETF OR SEC OR 破產 OR 監管 OR 清算)'+NOISE},
{k:'mkt',n:'股市能源',c:'#34d399',w:'1d',q:'(美股 OR 熔斷 OR 崩盤 OR 原油 OR OPEC OR 黃金 OR 美元 OR 美債) (重挫 OR 飆升 OR 創高 OR 恐慌 OR 緊急 OR 大跌 OR 暴跌)'+NOISE}];
var NEG=/暴跌|重挫|崩盤|熔斷|恐慌|大跌|駭客|被盜|破產|清算|封城|爆發|空襲|開戰|制裁|升息|違約|擠兌/,POS=/暴漲|飆升|創高|批准|通過|降息|停火|利多/;
var N={items:[],events:[],loaded:false,failed:false},busy=false,lastT=0;
function clean(t){return String(t).replace(/\s+-\s+[^-]+$/,'')}
function srcOf(t){var m=String(t).match(/\s+-\s+([^-]+)$/);return m?m[1]:''}
function fetchTopic(t){var rss='https://news.google.com/rss/search?q='+encodeURIComponent(t.q+' when:'+t.w)+(t.en?'&hl=en-US&gl=US&ceid=US:en':'&hl=zh-TW&gl=TW&ceid=TW:zh-Hant');
return fetch('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(rss)).then(function(r){return r.json()}).then(function(d){if(d.status!=='ok')return [];return (d.items||[]).map(function(i){return {t:Date.parse(String(i.pubDate).replace(' ','T')+'Z'),title:clean(i.title),src:srcOf(i.title),link:i.link,k:t.k,n:t.n,c:t.c,en:!!t.en}})}).catch(function(){return []})}
function merge(a){var now=Date.now(),seen={},out=[];a.filter(function(x){return x&&!isNaN(x.t)&&x.t<=now+600000&&now-x.t<=KEEP}).sort(function(p,q){return q.t-p.t}).forEach(function(x){var key=x.title.toLowerCase().replace(/[^0-9a-z\u4e00-\u9fff]/g,'').slice(0,16);if(!key||seen[key])return;seen[key]=1;out.push(x)});return out.slice(0,80)}
function loadNews(){var c=null;try{c=JSON.parse(LS.getItem(CK))}catch(e){}
if(c&&Date.now()-c.u<TTL)return Promise.resolve(c.items||[]);
return Promise.all(TOP.map(fetchTopic)).then(function(rs){var m=merge([].concat.apply([],rs));if(m.length){try{LS.setItem(CK,JSON.stringify({u:Date.now(),items:m}))}catch(e){}return m}if(c)return c.items||[];throw 0})}
function j(u){return fetch(u+'?'+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return null})}
function loadEvents(){return Promise.all([j('events.json'),j('curated.json')]).then(function(r){var ev=[];[r[0],r[1]].forEach(function(o){((o&&o.events)||[]).forEach(function(e){if(e.t&&e.i==='High'){var t=new Date(e.t).getTime();if(!isNaN(t))ev.push({t:t,c:e.c||'',n:e.n||e.en||'重大事件'})}})});return ev})}
function refresh(){if(busy)return;busy=true;lastT=Date.now();
Promise.all([loadNews().then(function(x){N.failed=false;return x}).catch(function(){N.failed=true;return N.items}),loadEvents().catch(function(){return N.events})]).then(function(r){N.items=r[0]||[];N.events=r[1]||[]}).then(function(){N.loaded=true;busy=false},function(){N.loaded=true;busy=false})}
N.touch=function(){if(!busy&&Date.now()-lastT>TTL)refresh()};
W.NEWSX=N;refresh();
function hm(ms){return new Date(ms).toLocaleTimeString('zh-TW',{timeZone:'Asia/Taipei',hourCycle:'h23',hour:'2-digit',minute:'2-digit'})}
function todayCount(desk){try{var P=JSON.parse(LS.getItem('desk_paper_v2')),td=typeof W.ymd==='function'?W.ymd(new Date()):null;if(!td||!P)return 0;return (P.orders||[]).filter(function(o){return o.desk===desk&&o.date===td}).length}catch(e){return 0}}
function ctx(){N.touch();if(!N.loaded)return {wait:1};
var now=Date.now(),gate=null;
(N.events||[]).forEach(function(x){if((x.c==='USD'||x.c==='US')&&x.t-now<=1800000&&now-x.t<=900000)gate=x});
if(gate)return {gate:'重大數據前後暫停開單：'+hm(gate.t)+' '+gate.n+'（前 30 分鐘到後 15 分鐘不掛新單，避免被插針）'};
if(N.failed&&!(N.items||[]).length)return {txt:'新聞暫時抓不到，這次沒有參考新聞',aL:0,aS:0,nt:'新聞抓取失敗，未參考'};
var its=(N.items||[]).filter(function(x){return now-x.t<=21600000}),neg=0,pos=0,vir=0,cy=0,hot=[];
its.forEach(function(x){var m=x.title||'',n=NEG.test(m),p=POS.test(m);if(x.k==='virus')vir++;if(x.k==='cyber')cy++;if(n&&!p)neg++;else if(p&&!n)pos++;if(n||p||x.k==='virus'||x.k==='cyber')hot.push(x)});
var off=(neg>=3&&neg-pos>=2)||vir>=2,on=pos>=3&&pos-neg>=2,busyN=!off&&!on&&(neg+pos>=4||cy>=3),aL=(off?0.5:0)+(busyN?0.2:0),aS=(on?0.5:0)+(busyN?0.2:0);
var st=off?'偏避險（過去 6 小時有 '+neg+' 則利空、'+pos+' 則利多關鍵字'+(vir>=2?'，另有 '+vir+' 則疫情相關':'')+'）':on?'偏樂觀（過去 6 小時有 '+pos+' 則利多、'+neg+' 則利空關鍵字）':busyN?'消息密集、波動可能放大（利空 '+neg+'、利多 '+pos+(cy?'、資安事件 '+cy+' 則':'')+'）':'沒有明顯影響市場的新聞（利空 '+neg+'、利多 '+pos+'）';
var hl=hot.slice(0,3).map(function(x){return hm(x.t)+' '+x.title}).join('；');
return {txt:st+(hl?'。最近的重點：'+hl:''),aL:aL,aS:aS,nt:st}}
N.ctx=ctx;
if(W.ENG&&!W.ENG.__nw){W.ENG.__nw=1;var orig=W.ENG.evalDesk,F=W.ENG.f;
W.ENG.evalDesk=function(desk,D,stats){var cnt=todayCount(desk);
if(cnt>=DAYMAX)return {note:'今天已經掛了 '+cnt+' 張單（每位同事每天上限 '+DAYMAX+' 張），明天再找機會',notes:[],cands:[],best:null};
var nc=ctx();
if(nc.wait)return {note:'新聞背景還在載入，先不開單（避免沒看新聞就掛單）',notes:[],cands:[],best:null};
if(nc.gate)return {note:'⏸ '+nc.gate,notes:[],cands:[],best:null};
var base=(stats&&stats.minRR)||1.4,r=orig(desk,D,stats);
if(!r||!r.cands||(!r.cands.length&&!(r.notes&&r.notes.length)))return r;
var keep=[];r.cands.forEach(function(s){var add=s.side==='long'?nc.aL:nc.aS;if(s.rr>=base+add-1e-9){s.ew=(s.ew||'')+' 新聞背景：'+nc.txt+(add>0?'；新聞偏向和這一單相反，或消息密集波動偏大，所以風報比門檻再加 '+add+'（至少 '+(base+add).toFixed(1)+'）。':'；沒有因為新聞放寬任何條件。');keep.push(s)}});
if(keep.length<r.cands.length)r.notes.push('新聞背景（'+nc.nt+'）讓風報比門檻提高，有 '+(r.cands.length-keep.length)+' 個選項因此被拿掉');
r.cands=keep;r.best=keep[0]||null;
r.note=r.best?'有機會：'+r.best.sys+'（'+r.best.tf+'，方案 '+r.best.v+'，'+r.best.lev+' 倍）限價掛在 '+F(r.best.entry)+'；'+r.best.why.join('；')+(keep.length>1?'；另有 '+(keep.length-1)+' 個選項，依自己的歷史成績選了這個':'')+'｜新聞：'+nc.nt+'｜今天已掛 '+cnt+'／'+DAYMAX+' 張':'目前沒有符合的機會（只掛限價單，不市價追）｜新聞：'+nc.nt+'｜今天已掛 '+cnt+'／'+DAYMAX+' 張';
return r}}
})(window);
