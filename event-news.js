(function(){
if(window.__eventNews33)return;
if(typeof TOPICS==='undefined')throw new Error('事件新聞缺少主題定義');
window.__eventNews33=true;
var companies=[{"n": "貝萊德", "q": "(貝萊德 OR BlackRock)"}, {"n": "高盛集團", "q": "(高盛 OR \"Goldman Sachs\")"}, {"n": "輝達", "q": "(輝達 OR NVIDIA OR NVDA)"}, {"n": "SpaceX", "q": "SpaceX"}, {"n": "Tesla／TSLA", "q": "(特斯拉 OR Tesla OR TSLA)"}];
companies.forEach(function(t){if(!TOPICS.some(function(x){return x.n===t.n}))TOPICS.push(t)});
var active=null,seq=0,attempt=0,saved={};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
function stamp(t){return Number.isFinite(t)&&t>0?new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false}):'尚無紀錄'}
function paint(h){var e=document.getElementById('news');if(e)e.innerHTML=h}
function buttons(){document.querySelectorAll('#topics .chip').forEach(function(b){var t=TOPICS[+b.getAttribute('data-i')];b.classList.toggle('on',!!(active&&t&&t.q===active.q))})}
function retry(){return '<button class="chip" data-event-refresh="1">重新整理此主題</button>'}
function display(row,note){var now=Date.now(),hours=Number(row.keepHours)||72,seen={};var items=row.items.filter(function(x){if(!x||!Number.isFinite(x.t)||now-x.t>hours*3600000||x.t>now+600000||!x.title||!/^https?:\/\//i.test(String(x.link||'')))return false;if(seen[x.title])return false;seen[x.title]=1;return true}).sort(function(a,b){return b.t-a.t});var warning=note||row.error||'';if(!row.fetchedAt||now-row.fetchedAt>1800000)warning+=(warning?'；':'')+'此主題超過 30 分鐘未成功抓取';var newest=items.length?items[0].t:0;if(newest&&now-newest>21600000)warning+=(warning?'；':'')+'最新新聞發布已超過 6 小時';var h='<p role="status" style="font-size:12px;line-height:1.6">事件新聞版 33｜'+esc(active.n)+'<br>本機讀取：'+esc(stamp(attempt))+'<br>伺服器最後嘗試：'+esc(stamp(row.attemptedAt))+'<br>資料取得：'+esc(stamp(row.fetchedAt))+'<br>最新新聞發布：'+esc(stamp(newest))+'<br>顯示最近 '+hours+' 小時，依發布時間由新到舊。'+(warning?'':'已取得來源回應，不代表有新增新聞。')+'</p>'+(warning?'<p role="status" style="color:#fbbf24">'+esc(warning)+'</p>':'')+retry();h+=items.length?items.map(function(x){return '<a target="_blank" rel="noopener noreferrer" href="'+esc(x.link)+'">'+esc(x.title)+'<small>'+esc(x.src)+'｜'+esc(stamp(x.t))+'</small></a>'}).join(''):'<p>目前沒有此時間範圍內的有效新聞，請留意上方抓取狀態。</p>';paint(h)}
function request(){return new Promise(function(resolve,reject){var done=false,ctl=typeof AbortController!=='undefined'?new AbortController():null;var timer=setTimeout(function(){if(done)return;done=true;reject(new Error('站內新聞檔讀取逾時（15 秒）'));if(ctl)ctl.abort()},15000);var opts={cache:'no-store'};if(ctl)opts.signal=ctl.signal;fetch('event-news-data.json?check='+Date.now(),opts).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(d){if(!d||d.schema!==1||!Array.isArray(d.topics))throw new Error('新聞檔格式錯誤');if(done)return;done=true;clearTimeout(timer);resolve(d)}).catch(function(e){if(done)return;done=true;clearTimeout(timer);reject(e)})})}
loadNews=function(t){if(!t||!t.q)return Promise.resolve();active=t;attempt=Date.now();var id=++seq;buttons();paint('<p role="status">正在讀取 '+esc(t.n)+' 新聞…</p>');return request().then(function(d){if(id!==seq)return;var row=d.topics.filter(function(x){return x.query===t.q})[0];if(!row||!Array.isArray(row.items))throw new Error('缺少此主題資料，伺服器可能尚未完成產生');saved[t.q]=row;display(row,'')}).catch(function(e){if(id!==seq)return;var note='讀取失敗：'+String(e.message||e);if(saved[t.q])display(saved[t.q],note+'；以下為本次開頁保留的舊資料');else paint('<p role="status" style="color:#fbbf24">'+esc(note)+'</p>'+retry())})};
var oldBuild=buildTopics;buildTopics=function(){oldBuild();buttons()};
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-event-refresh]')&&active)loadNews(active)});
function visible(){var p=document.getElementById('i1'),t=document.getElementById('t2');return !document.hidden&&p&&p.style.display!=='none'&&t&&t.classList.contains('on')}
var oldInfo=window.infoSub;if(typeof oldInfo==='function')window.infoSub=function(i){oldInfo(i);if(+i===1&&active&&Date.now()-attempt>60000)loadNews(active)};
document.addEventListener('visibilitychange',function(){if(visible()&&active&&Date.now()-attempt>60000)loadNews(active)});
setInterval(function(){if(visible()&&active)loadNews(active)},600000);
var host=document.getElementById('topics');if(host&&host.children.length){buildTopics();loadNews(window.__pendingEventTopic||TOPICS[0])}
})();
