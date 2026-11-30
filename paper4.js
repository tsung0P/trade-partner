(function(){
if(window.__pp4)return;window.__pp4=1;
var KEY='desk_paper_v2',OLD='desk_paper_v1',MK=0.0002,TK=0.0005,MMR=0.005,START=100,TOPUP=100,MAXDAY=10,SYMS=['BTC','ETH','SOL'];
var DN={short:'短線同事',long:'長線同事'},RS={TP:'止盈',SL:'止損',LIQ:'被強平',MANUAL:'手動平倉',TIME:'時間到平倉'};
var VL={A:'A 標準止損・結構目標・逐倉',B:'B 寬止損(1.3倍)・結構目標・全倉',C:'C 標準止損・1.5R 目標・逐倉',D:'D 寬止損(1.3倍)・2R 目標・全倉'};
var TFS=['1m','5m','15m','1h','4h','1d','1w'],TL={'1m':'1m','5m':'5m','15m':'15m','1h':'1h','4h':'4h','1d':'1d','1w':'1W'};
var SEC={'1m':60,'5m':300,'15m':900,'1h':3600,'4h':14400,'1d':86400,'1w':604800};
var EXP={short:43200000,long:259200000},HOLD={short:259200000,long:2592000000};
var CD={short:[1800000,10800000],long:[14400000,86400000]};
var f=ENG.f,P=load(),AN={short:{},long:{}},cur={desk:window.MODE==='long'?'long':'short',sym:document.getElementById('sym').value,tf:window.MODE==='long'?'4h':'1h',ord:''};
function load(){var s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(s&&s.orders){if(!s.reports)s.reports=[];if(!s.deposits)s.deposits=[];return s}s={orders:[],keys:{},reports:[],deposits:[]};
try{var o=JSON.parse(localStorage.getItem(OLD));if(o&&o.orders)o.orders.forEach(function(x){x.desk='short';x.mode='short';s.orders.push(x)})}catch(e){}return s}
function save(){localStorage.setItem(KEY,JSON.stringify(P))}
function $(i){return document.getElementById(i)}
function sg(x,d){return (x>=0?'+':'')+x.toFixed(d==null?2:d)}
function isAct(o){return o.status==='PENDING'||o.status==='OPEN'}
function acts(d){return P.orders.filter(function(o){return isAct(o)&&(!d||o.desk===d)})}
function active(d,s){return acts(d).filter(function(o){return o.sym===s})[0]||null}
function dep(d){return (P.deposits||[]).filter(function(x){return x.desk===d}).reduce(function(a,x){return a+x.amt},0)}
function wallet(d){return START+dep(d)+P.orders.reduce(function(a,o){return a+(o.desk===d&&o.status==='CLOSED'?o.pnl:0)},0)}
function locked(d){return acts(d).reduce(function(a,o){return a+o.margin},0)}
function broke(d){return !acts(d).length&&wallet(d)<MARGIN}
function topup(d){if(d!=='short'&&d!=='long')return null;P.deposits.push({desk:d,amt:TOPUP,ts:Date.now()});save();toast('💰 你再給了'+DN[d]+' '+TOPUP+'U','<br>目前餘額 '+wallet(d).toFixed(2)+'U，可以繼續開單');render();return wallet(d)}
window.PPX={topup:topup,broke:broke,wallet:wallet};
function dir(o){return o.side==='long'?1:-1}
function pnl(o,p){return (p-o.entry)*o.qty*dir(o)}
function sysOf(o){return o.sys||'舊版'}
function fm(m){return m<60?m+' 分鐘':m<2880?(m/60).toFixed(1)+' 小時':(m/1440).toFixed(1)+' 天'}
function closedOf(d){return P.orders.filter(function(o){return o.desk===d&&o.status==='CLOSED'})}
function dayK(ts){return ymd(new Date(ts))}
function streak(d){var c=closedOf(d).filter(function(o){return o.closedAt}).sort(function(a,b){return a.closedAt-b.closedAt}),n=0,last=0,i;for(i=c.length-1;i>=0;i--){if(c[i].pnl<0){n++;if(!last)last=c[i].closedAt}else if(c[i].pnl>0)break}return {n:n,last:last}}
function cooling(d){var s=streak(d);if(!s.n)return null;var now=Date.now();
if(s.n>=3&&dayK(s.last)===dayK(now))return {txt:'連續虧損 '+s.n+' 單，今天不再開單（避免情緒化追單），明天重新開始。',n:s.n};
var ms=s.n>=2?CD[d][1]:CD[d][0],left=s.last+ms-now;
if(left>0)return {txt:'剛虧損（連虧 '+s.n+' 單），冷靜期還有 '+fm(Math.ceil(left/60000))+'，期間不開新單。',n:s.n,left:left};
return null}
function minRR(d){return streak(d).n>=1?2:1.4}
function armStats(d){var a={},n=0;closedOf(d).forEach(function(o){if(!o.sys)return;var k=o.sys+'|'+(o.v||'A');a[k]=a[k]||{n:0,w:0,sumR:0};a[k].n++;if(o.pnl>0)a[k].w++;a[k].sumR+=o.r||0;n++});return {arms:a,total:n}}
function sysStats(d){var s={};closedOf(d).forEach(function(o){if(!o.sys)return;var k=o.sys;s[k]=s[k]||{n:0,w:0,sumR:0};s[k].n++;if(o.pnl>0)s[k].w++;s[k].sumR+=o.r||0});return s}
function varStats(d){var s={};closedOf(d).forEach(function(o){if(!o.sys)return;var k=o.v||'A';s[k]=s[k]||{n:0,w:0,sumR:0};s[k].n++;if(o.pnl>0)s[k].w++;s[k].sumR+=o.r||0});return s}
var st=document.createElement('style');st.textContent='#pp-t{position:fixed;top:calc(env(safe-area-inset-top) + 8px);left:12px;right:12px;z-index:99999;pointer-events:none}.pp-m{pointer-events:auto;margin-bottom:8px;padding:12px 14px;border-radius:14px;background:#1f2a44;color:#fff;box-shadow:0 6px 20px #0008;border-left:4px solid #4da3ff;font-size:14px;line-height:1.5;transform:translateY(-130%);transition:transform .3s}.pp-m.show{transform:none}.pp-m.win{border-color:#30a46c}.pp-m.lose{border-color:#ff6369}.pp-m b{display:block}#pchart,#pchart2s,#pchart2l{height:300px}details{padding:6px 0;border-bottom:1px solid #262b36}summary{font-size:13px;color:#8b93a1}details p{font-size:13px;margin:4px 0}.ptf button{padding:6px 10px;margin:2px;font-size:13px;background:#2a2f3b}.ptf button.on{background:#2b6cff}.ord{border-top:1px solid #262b36;padding-top:8px;margin-top:8px}';document.head.appendChild(st);
var tb=document.createElement('div');tb.id='pp-t';document.body.appendChild(tb);
function toast(t,b,c){var e=document.createElement('div');e.className='pp-m '+(c||'');e.innerHTML='<b>'+t+'</b>'+b;var x=0;function cl(){e.classList.remove('show');setTimeout(function(){e.remove()},300)}e.onclick=cl;e.ontouchstart=function(v){x=v.touches[0].clientX};e.ontouchend=function(v){if(Math.abs(v.changedTouches[0].clientX-x)>60)cl()};tb.appendChild(e);requestAnimationFrame(function(){e.classList.add('show')});setTimeout(cl,7000)}
var root=document.createElement('div');
root.innerHTML='<div class=card><div class=t id=pdesc>模擬倉位</div><div class=dim id=dd-desc></div><div id=pp-live></div></div><div class=card><div class=t id=pct>模擬單</div><div class=ptf id=pp-tf></div><div id=pchart></div><div class=dim>只顯示進場價、止盈、止損、強平價與目前盈虧。</div></div><div class=card><div class=t id=pct2>分析依據圖</div><select id=pp-ord style=margin-bottom:6px></select><div id=pchart2s></div><div id=pchart2l style=display:none></div><div class=dim id=pp-evn></div></div><div class=card><div class=t>同事的分析</div><div id=pp-an></div></div><div class=card><div class=t id=pjt>交易日記</div><div id=pp-hist></div></div>';
var anchor=$('pcard');anchor.parentNode.insertBefore(root,anchor.nextSibling);
function getK(sym,iv,n){return fetch('https://fapi.binance.com/fapi/v1/klines?symbol='+sym+'USDT&interval='+iv+'&limit='+n).then(function(r){return r.json()}).then(function(j){if(!Array.isArray(j)||!j.length)throw 0;return j}).catch(function(){return fetch('https://data-api.binance.vision/api/v3/klines?symbol='+sym+'USDT&interval='+iv+'&limit='+n).then(function(r){return r.json()})})}
function cds(j){return j.map(function(x){return {time:Math.floor(x[0]/1000),t:+x[0],o:+x[1],h:+x[2],l:+x[3],c:+x[4],v:+x[5]}})}
function liqP(o,w){var n=o.qty*o.entry,cap=(o.mm==='CROSS'?w:o.margin)-MMR*n,d=cap/o.qty;return o.side==='long'?o.entry-d:o.entry+d}
function place(desk,sym,s){var w=wallet(desk);if(w-locked(desk)<MARGIN||active(desk,sym)||cooling(desk))return;var key=desk+'|'+sym+'|'+s.side+'|'+s.sys+s.tf+s.kb;if(P.keys[key])return;var td=ymd(new Date());
if(P.orders.filter(function(o){return o.desk===desk&&o.date===td}).length>=MAXDAY)return;
P.keys[key]=1;var ks=Object.keys(P.keys);if(ks.length>300)delete P.keys[ks[0]];
var mm=s.mm;
var o={id:'p'+Date.now()+sym,desk:desk,mode:desk,date:td,sym:sym,side:s.side,entry:s.entry,sl:s.sl,tp:s.tp,lev:s.lev,mm:mm,margin:MARGIN,qty:MARGIN*s.lev/s.entry,status:'PENDING',createdAt:Date.now(),checked:Math.floor(Date.now()/60000)*60000,fee:0,mfe:0,mae:0,last:s.entry,sys:s.sys,tf:s.tf,v:s.v,rr:s.rr,why:s.why,zone:s.zone,setup:{bias:s.bias},ev:s.ev,px0:s.px0,entryWhy:s.ew,slWhy:s.slWhy,tpWhy:s.tpWhy,varWhy:s.varWhy};
o.liq=liqP(o,w);P.orders.push(o);save();cur.ord='';
toast((o.side==='long'?'📈 ':'📉 ')+DN[desk]+'掛了模擬限價單（用 '+s.sys+'，方案 '+s.v+'）','<br>'+sym+' '+(o.side==='long'?'做多':'做空')+' 限價 '+f(o.entry)+'（現價 '+f(o.px0)+'，等回測才成交，不是市價），止盈 '+f(o.tp)+'，止損 '+f(o.sl)+'，'+o.lev+'x '+(mm==='CROSS'?'全倉':'逐倉')+'<br>為什麼掛這裡：'+(o.entryWhy||s.why.join('、')),o.side==='long'?'win':'lose');render();drawChart()}
function step(o,hi,lo,ts){if(o.status==='PENDING'){var hit=o.side==='long'?lo<=o.entry:hi>=o.entry;if(!hit)return;o.status='OPEN';o.filledAt=ts;o.fee=o.entry*o.qty*MK;toast('✅ '+DN[o.desk]+'限價單成交','<br>'+o.sym+' 進場 '+f(o.entry));return}
if(o.status!=='OPEN')return;var L=o.side==='long',w=L?lo:hi,b=L?hi:lo;
o.mfe=Math.max(o.mfe,pnl(o,b));o.mae=Math.min(o.mae,pnl(o,w));
var hl=L?lo<=o.liq:hi>=o.liq,hs=L?lo<=o.sl:hi>=o.sl,ht=L?hi>=o.tp:lo<=o.tp;
if(hl&&hs){if(Math.abs(o.entry-o.sl)<=Math.abs(o.entry-o.liq))hl=false;else hs=false}
if(hl)return close(o,o.liq,'LIQ',ts);if(hs)return close(o,o.sl,'SL',ts);if(ht)return close(o,o.tp,'TP',ts)}
function close(o,p,r,ts){var wb=wallet(o.desk),g=pnl(o,p);o.exit=p;o.reason=r;o.closedAt=ts;o.status='CLOSED';
o.fee+=r==='LIQ'?0:p*o.qty*(r==='TP'?MK:TK);
o.pnl=r==='LIQ'?-(o.mm==='CROSS'?wb:o.margin):g-o.fee;
o.roe=o.pnl/o.margin*100;o.r=o.pnl/(Math.abs(o.entry-o.sl)*o.qty);o.review=review(o);
var n=closedOf(o.desk).length;if(n>0&&n%30===0&&!P.reports.some(function(x){return x.desk===o.desk&&x.n===n})){P.reports.push(report(o.desk,n));toast('📒 '+DN[o.desk]+'完成第 '+n+' 單階段復盤','<br>已寫進日記，看看自己的最佳做法')}
save();
toast((o.pnl>0?'🎉 ':'⚠️ ')+DN[o.desk]+'：'+RS[r],'<br>'+o.sym+' '+sg(o.pnl)+'U（'+sg(o.roe,0)+'%），已自己復盤並寫進日記，餘額 '+wallet(o.desk).toFixed(2)+'U'+(o.pnl<0?'<br>🧊 虧損後會先冷靜，不追單':''),o.pnl>0?'win':'lose');
if(broke(o.desk))toast('💸 '+DN[o.desk]+'的帳戶快沒錢了','<br>餘額只剩 '+wallet(o.desk).toFixed(2)+'U，不夠開一張 '+MARGIN+'U 的單。要不要再給 '+TOPUP+'U 由你決定，在帳戶卡片按按鈕。','lose')}
function report(d,n){var cl=closedOf(d),w=cl.filter(function(o){return o.pnl>0}).length,p=w/n,z=1.96,den=1+z*z/n,ctr=(p+z*z/(2*n))/den,half=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den,ar=cl.reduce(function(a,o){return a+(o.r||0)},0)/n;
var A=armStats(d).arms,ks=Object.keys(A).filter(function(k){return A[k].n>=3}).sort(function(a,b){return A[b].sumR/A[b].n-A[a].sumR/A[a].n}),ls=[];
ls.push('累計 '+n+' 單：勝率 '+Math.round(p*100)+'%（95% 區間約 '+Math.round((ctr-half)*100)+'–'+Math.round((ctr+half)*100)+'%），平均 '+ar.toFixed(2)+'R。');
function nm(k){var q=k.split('|');return q[0]+'・'+(VL[q[1]]||q[1])}
ks.slice(0,3).forEach(function(k){ls.push('表現較好：'+nm(k)+'（'+A[k].n+' 單，勝率 '+Math.round(A[k].w/A[k].n*100)+'%，平均 '+(A[k].sumR/A[k].n).toFixed(2)+'R）')});
ks.slice(-2).reverse().forEach(function(k){if(ks.length>3)ls.push('表現較差：'+nm(k)+'（'+A[k].n+' 單，勝率 '+Math.round(A[k].w/A[k].n*100)+'%，平均 '+(A[k].sumR/A[k].n).toFixed(2)+'R）')});
ls.push(ks.length?'接下來：減少亂試，偏重「'+nm(ks[0])+'」，但仍保留少量探索。':'還沒有任何做法累積到 3 單以上，繼續探索。');
ls.push('提醒：每個做法只有幾單時，勝率差異可能只是運氣，要持續累積到更多單再下結論。');return {desk:d,n:n,ts:Date.now(),lines:ls}}
function review(o){var ls=[],gU=Math.abs(o.tp-o.entry)*o.qty,lU=Math.abs(o.entry-o.sl)*o.qty,held=Math.round((o.closedAt-(o.filledAt||o.createdAt))/60000),mf=o.mfe/gU,ma=-o.mae/lU,z=o.zone,les='';
ls.push('結果：'+RS[o.reason]+'，淨 '+sg(o.pnl)+'U（保證金 '+sg(o.roe,0)+'%，'+o.r.toFixed(2)+'R，含手續費估算），持倉 '+fm(held)+'。');
if(o.entryWhy){ls.push('為什麼開在那裡：'+o.entryWhy);ls.push('止損為什麼放那：'+o.slWhy);ls.push('目標為什麼設那：'+o.tpWhy);if(o.varWhy)ls.push('這次用的做法：'+o.varWhy)}
if(o.px0&&o.filledAt){var wt=Math.round((o.filledAt-o.createdAt)/60000);ls.push('掛單時現價 '+f(o.px0)+'，限價 '+f(o.entry)+'（離現價 '+(Math.abs(o.entry-o.px0)/o.px0*100).toFixed(2)+'%），等了 '+fm(wt)+' 才成交，不是市價單。')}
ls.push('進場系統：'+sysOf(o)+(o.tf?'（'+o.tf+'）':'')+(o.v?'，方案 '+(VL[o.v]||o.v):'')+'，槓桿 '+o.lev+'x；依據：'+(o.why||[]).join('、')+'。');
ls.push('過程：最大浮盈 '+sg(o.mfe)+'U（曾到止盈距離的 '+Math.round(mf*100)+'%），最大浮虧 '+sg(o.mae)+'U（曾到止損距離的 '+Math.round(ma*100)+'%）。');
if(o.reason==='TP'){ls.push('判斷：依據有效，方向正確。'+(ma>0.6?'但中途差點被止損，進場偏不利。':'進場後沒有明顯逆行。'));les='這種情境用 '+sysOf(o)+' 有效，之後遇到類似條件可優先考慮。'+(ma>0.6?'但進場可以更保守，等更深的回測。':'')}
else if(o.reason==='SL'){var zf=z&&(o.side==='long'?o.exit<z.lo:o.exit>z.hi);
if(mf>=0.5){ls.push('判斷：方向一度對了（曾到止盈距離的 '+Math.round(mf*100)+'%）後反轉。');les='走到一半時把止損移到成本價，或分批出場；也可以試目標較近的方案（C）。'}
else if(mf<0.15){ls.push('判斷：進場後幾乎沒往有利方向走。'+(zf?'依據的區間被完整穿越，依據失效。':'價格沒有在依據位置反應，可能是進場太早。'));les=(zf?sysOf(o)+' 的這類區塊被穿越，下次要加確認條件，或改用較寬止損的方案（B、D）。':'進場前先等價格在依據位置出現反應再掛單。')}
else{ls.push('判斷：有小幅順勢但力道不足，止損被掃到。');les='力道不足時降低期待，或縮小目標。'}}
else if(o.reason==='LIQ'){ls.push('判斷：槓桿 '+o.lev+' 倍過高，強平先於止損。');les='槓桿一定要讓止損先觸發。'}
else if(o.reason==='TIME'){ls.push('判斷：持倉超過上限仍未到止盈止損，行情沒有按預期展開。');les='這類單的時間成本也要計入，條件不夠強時不要久抱。'}
else{ls.push('判斷：手動平倉，和原計畫比較提早出場是否合理，要自己判斷。');les='手動出場要寫下理由。'}
o.lesson=les;ls.push('教訓：'+les);
if(o.pnl<0){var cd=cooling(o.desk);ls.push('紀律：虧損後不追單。'+(cd?cd.txt:'')+'冷靜期結束後，下一單要求風報比至少 2 倍，而且必須是新的依據，不能因為想把錢賺回來而急著進場；保證金固定 15U，不加碼補回。')}
ls.push('單筆樣本不能代表策略好壞，要累積到 30 單以上看整體，每滿 30 單會有階段報告。');return ls}
function update(){var list=acts();if(!list.length){render();drawChart();return}
Promise.all(list.map(function(o){return getK(o.sym,'1m',120).then(function(j){return {o:o,j:j}}).catch(function(){return null})})).then(function(rs){var now=Date.now();
rs.forEach(function(x){if(!x)return;var o=x.o,j=x.j;
if(o.status==='PENDING'&&now-o.createdAt>EXP[o.desk]){o.status='EXPIRED';toast('⌛ '+DN[o.desk]+'限價單過期','<br>'+o.sym+' 沒有成交，已取消');return}
for(var i=0;i<j.length&&isAct(o);i++){var t=+j[i][0];if(t>o.checked&&t+60000<=now){step(o,+j[i][2],+j[i][3],t);o.checked=t}}
var last=+j[j.length-1][4];o.last=last;if(isAct(o))step(o,last,last,now);
if(o.status==='OPEN'&&now-o.filledAt>HOLD[o.desk])close(o,last,'TIME',now)});
save();render();drawChart()})}
function scan(desk){var need=ENG.CFG[desk].need,cd=cooling(desk);
if(broke(desk)){SYMS.forEach(function(sym){AN[desk][sym]={note:'💸 帳戶只剩 '+wallet(desk).toFixed(2)+'U，不夠開一張 '+MARGIN+'U 的單，已停止開單。要不要再給 '+TOPUP+'U 由你決定（帳戶卡片有按鈕），不會自動補。',notes:[],cands:[],best:null}});if(desk===cur.desk)renderAn();return}
if(cd){SYMS.forEach(function(sym){AN[desk][sym]={note:'🧊 '+cd.txt,notes:[],cands:[],best:null}});if(desk===cur.desk)renderAn();return}
SYMS.forEach(function(sym){var ks=Object.keys(need);Promise.all(ks.map(function(k){return getK(sym,k,need[k]).then(cds)})).then(function(rs){var D={};
ks.forEach(function(k,i){if(k==='1m')D.px=rs[i][rs[i].length-1].c;else D[k]=rs[i].slice(0,-1)});
var sts=armStats(desk);sts.minRR=minRR(desk);var r=ENG.evalDesk(desk,D,sts);AN[desk][sym]=r;if(r.best)place(desk,sym,r.best);if(desk===cur.desk&&sym===cur.sym)renderAn()}).catch(function(){})})}
function liveOne(o){var L=o.side==='long',p=o.last||o.entry,op=o.status==='OPEN',u=op?pnl(o,p):0,pc=(p-o.entry)/o.entry*100*dir(o),roe=u/o.margin*100;
var tU=pnl(o,o.tp),sU=pnl(o,o.sl),tP=(o.tp-o.entry)/o.entry*100*dir(o),sP=(o.sl-o.entry)/o.entry*100*dir(o);
var h='<div class=ord><div class=big style=color:'+(L?'#30a46c':'#ff6369')+'>'+(L?'做多 ':'做空 ')+o.sym+' · '+(op?'持倉中':'限價單等成交')+'</div><table>';
h+='<tr><td>'+(op?'進場價':'限價')+'</td><td>'+f(o.entry)+'</td></tr><tr><td>現價</td><td>'+f(p)+'</td></tr>';
if(op)h+='<tr><td>目前盈虧</td><td class='+(u>=0?'long':'short')+'>'+sg(u)+'U（價格 '+sg(pc)+'%／保證金 '+sg(roe,1)+'%）</td></tr>';
h+='<tr><td>止盈 '+f(o.tp)+'</td><td class=long>'+sg(tU)+'U（價格 '+sg(tP)+'%／保證金 '+sg(tU/o.margin*100,0)+'%）</td></tr>';
h+='<tr><td>止損 '+f(o.sl)+'</td><td class=short>'+sg(sU)+'U（價格 '+sg(sP)+'%／保證金 '+sg(sU/o.margin*100,0)+'%）</td></tr>';
h+='<tr><td>強平價（估）</td><td>'+f(o.liq)+'</td></tr><tr><td>保證金／槓桿／模式</td><td>'+o.margin+'U · '+o.lev+'x · '+(o.mm==='CROSS'?'全倉':'逐倉')+'</td></tr>';
h+='<tr><td>使用系統</td><td>'+sysOf(o)+(o.tf?'（'+o.tf+'）':'')+(o.v?'・方案 '+o.v:'')+'</td></tr>';
if(o.entryWhy){h+='<tr><td>為什麼掛這裡</td><td>'+o.entryWhy+'</td></tr><tr><td>止損為什麼放那</td><td>'+o.slWhy+'</td></tr><tr><td>目標為什麼設那</td><td>'+o.tpWhy+'</td></tr>'}
else if(o.why)h+='<tr><td>進場依據</td><td>'+o.why.join('、')+'</td></tr>';
h+='</table>'+(op?'<button class=r data-a=close data-id='+o.id+'>手動平倉</button>':'<button class=g data-a=cancel data-id='+o.id+'>取消限價單</button>')+'</div>';return h}
function live(){var d=cur.desk,l=acts(d),cd=cooling(d),sk=streak(d);var h='<div class=dim>模擬錢包 '+wallet(d).toFixed(2)+'U（起始 '+START+'U'+(dep(d)?'，你另外追加了 '+dep(d)+'U':'')+'；占用保證金 '+locked(d).toFixed(2)+'U）</div>';
if(broke(d))h+='<div class=dim style=color:#ff6369>💸 餘額不夠開一張 '+MARGIN+'U 的單，已停止開單。要不要再給 '+TOPUP+'U 由你決定（最上方的帳戶卡片有按鈕）。</div>';
if(cd)h+='<div class=dim style=color:#ffb020>🧊 '+cd.txt+'</div>';else if(sk.n>=1)h+='<div class=dim style=color:#ffb020>上一單虧損：下一單只接受風報比至少 2 倍、而且是新依據的機會。</div>';
if(!l.length)return h+'<div class=dim>目前沒有持倉。同事只用限價單，會自己判斷時機、系統與做法，每單保證金 '+MARGIN+'U、槓桿 10～50 倍，不管你有沒有要做。</div>';return h+l.map(liveOne).join('')}
function tbl(m,lab){var ks=Object.keys(m);return '<table>'+ks.map(function(k){var s=m[k];return '<tr><td>'+lab(k)+'</td><td>'+s.n+' 單｜勝率 '+Math.round(s.w/s.n*100)+'%｜平均 '+(s.sumR/s.n).toFixed(2)+'R</td></tr>'}).join('')+'</table>'}
function hist(){var d=cur.desk,all=P.orders.filter(function(o){return o.desk===d}),c=closedOf(d),w=c.filter(function(o){return o.pnl>0}).length,tot=c.reduce(function(a,o){return a+o.pnl},0),ar=c.length?c.reduce(function(a,o){return a+o.r},0)/c.length:0;
var h='<div class=dim>'+DN[d]+'的日記｜已結 '+c.length+' 單｜勝率 '+(c.length?Math.round(w/c.length*100):0)+'%｜總損益 '+sg(tot)+'U｜平均 '+ar.toFixed(2)+'R'+(c.length<30?'｜還差 '+(30-c.length)+' 單到第一次階段復盤':'')+'</div>';
var rp=P.reports.filter(function(x){return x.desk===d}).slice().reverse();
if(rp.length)h+='<p><b>階段復盤報告（每滿 30 單一份）</b></p>'+rp.slice(0,3).map(function(x,i){return '<details'+(i===0?' open':'')+'><summary>累計 '+x.n+' 單</summary>'+x.lines.map(function(y){return '<p>'+y+'</p>'}).join('')+'</details>'}).join('');
var ss=sysStats(d);if(Object.keys(ss).length){h+='<p><b>各系統成績</b></p>'+tbl(ss,function(k){return k});h+='<p><b>各做法成績（止損寬度、目標、模式）</b></p>'+tbl(varStats(d),function(k){return VL[k]||k})}
else h+='<div class=dim>還沒有已結的單。同事會試不同系統和做法，累積成績後偏重表現好的。</div>';
var les=c.filter(function(o){return o.lesson}).slice(-3).reverse();if(les.length)h+='<p><b>最近的教訓</b></p>'+les.map(function(o){return '<p>・'+o.lesson+'</p>'}).join('');
h+='<p><b>日記（最近 20 筆）</b></p>'+all.filter(function(o){return !isAct(o)}).slice(-20).reverse().map(function(o){var t=o.date+' · '+o.sym+' · '+(o.side==='long'?'多':'空')+' '+o.lev+'x · '+sysOf(o)+(o.v?o.v:'')+' · ';
if(o.status==='CLOSED')return '<details><summary>'+t+RS[o.reason]+' '+sg(o.pnl)+'U</summary>'+(o.review||[]).map(function(x){return '<p>'+x+'</p>'}).join('')+'</details>';
return '<details><summary>'+t+(o.status==='EXPIRED'?'過期未成交':'已取消')+'</summary></details>'}).join('');return h}
var DESC={short:'短線：持倉 1 小時到 3 天內，自己決定。只掛限價單、不追價；自己選學習頁的系統（SMC、斐波、支撐壓力＋K 線、型態）與做法，槓桿 10～50 倍。虧損後先冷靜，不盲目追單。',long:'長線：先看週線定牛熊，牛市只做多、熊市只做空；只掛限價單、不追價，進場點用學習頁的系統自己選，槓桿 10～50 倍。虧損後先冷靜，不盲目追單。'};
function renderAn(){var d=cur.desk,r=AN[d][cur.sym],h='<div class=dim>'+DESC[d]+'</div>';
h+='<p><b>'+DN[d]+' · '+cur.sym+' 現況：</b>'+(r?r.note:'分析中…')+'</p>';
if(r&&r.notes&&r.notes.length)h+='<details><summary>各系統為什麼沒開單（點開看）</summary>'+r.notes.slice(0,16).map(function(x){return '<p class=dim>'+x+'</p>'}).join('')+'</details>';
$('pp-an').innerHTML=h}
function ordList(){return P.orders.filter(function(o){return o.desk===cur.desk&&o.ev}).slice().reverse().slice(0,20)}
function render(){$('pdesc').textContent=DN[cur.desk]+'的模擬倉位（上方切換短線／長線同事）';$('dd-desc').textContent=DESC[cur.desk];$('pjt').textContent=DN[cur.desk]+'的交易日記與復盤';$('pp-live').innerHTML=live();$('pp-hist').innerHTML=hist();
$('pp-tf').innerHTML=TFS.map(function(t){return '<button data-tf='+t+(t===cur.tf?' class=on>':'>')+TL[t]+'</button>'}).join('');
var ol=ordList();$('pp-ord').innerHTML='<option value="">自動：目前持倉／最近一單</option>'+ol.map(function(o){return '<option value='+o.id+(cur.ord===o.id?' selected':'')+'>'+o.date+' '+o.sym+' '+(o.side==='long'?'多':'空')+' '+sysOf(o)+'（'+(o.status==='CLOSED'?RS[o.reason]:o.status==='OPEN'?'持倉中':o.status==='PENDING'?'掛單中':'已結束')+'）</option>'}).join('');renderAn()}
root.addEventListener('click',function(e){var a=e.target.getAttribute('data-a'),id=e.target.getAttribute('data-id'),tf=e.target.getAttribute('data-tf');
if(tf){cur.tf=tf;render();drawChart();return}
if(a){var o=P.orders.filter(function(x){return x.id===id})[0];if(!o)return;if(a==='cancel'&&o.status==='PENDING'){o.status='CANCELED';save()}if(a==='close'&&o.status==='OPEN')close(o,o.last||o.entry,'MANUAL',Date.now());render();drawChart()}});
$('pp-ord').onchange=function(){cur.ord=this.value;drawChart()};
function sync(){var d=window.MODE==='long'?'long':'short',s=$('sym').value,ch=false;if(cur.desk!==d){cur.desk=d;cur.tf=d==='long'?'4h':'1h';cur.ord='';ch=true}if(cur.sym!==s){cur.sym=s;ch=true}if(ch){render();drawChart()}}
var CH=null,CS=null,LN=[],CK='',AC={short:null,long:null};
function mkc(el){var c=LightweightCharts.createChart(el,{width:el.clientWidth,height:300,layout:{background:{color:'#181b22'},textColor:'#cbd5e1'},grid:{vertLines:{color:'#262b36'},horzLines:{color:'#262b36'}},timeScale:{timeVisible:true}});return [c,c.addCandlestickSeries({upColor:'#30a46c',downColor:'#ff6369',borderVisible:false,wickUpColor:'#30a46c',wickDownColor:'#ff6369'})]}
function pickOrd(){var l=ordList();if(cur.ord){var x=l.filter(function(o){return o.id===cur.ord})[0];if(x)return x}var a=active(cur.desk,cur.sym);if(a&&a.ev)return a;var s=l.filter(function(o){return o.sym===cur.sym})[0];return s||l[0]||null}
function ev2(desk){if(AC[desk])return AC[desk];var a=mkc($(desk==='short'?'pchart2s':'pchart2l')),pr=null;if(a[1].attachPrimitive){pr=new ENG.Prim();a[1].attachPrimitive(pr)}AC[desk]={ch:a[0],cs:a[1],pr:pr,key:''};return AC[desk]}
function drawChart(){if(document.hidden||!window.LightweightCharts)return;var d=cur.desk,sym=cur.sym,tf=cur.tf;
if(!CH){var a1=mkc($('pchart'));CH=a1[0];CS=a1[1]}
$('pchart2s').style.display=d==='short'?'block':'none';$('pchart2l').style.display=d==='long'?'block':'none';
getK(sym,tf,300).then(function(j){var cs=cds(j),k=cs.map(function(x){return {time:x.time,open:x.o,high:x.h,low:x.l,close:x.c}});
var key=sym+tf;if(key!==CK){CS.setData(k);CH.timeScale().fitContent();CK=key}else{k.slice(-2).forEach(function(x){CS.update(x)})}
LN.forEach(function(l){CS.removePriceLine(l)});LN=[];
function ln(p,c,t){LN.push(CS.createPriceLine({price:p,color:c,lineWidth:1,lineStyle:2,axisLabelVisible:true,title:t}))}
var a=active(d,sym);
if(a){var op=a.status==='OPEN',tU=pnl(a,a.tp),sU=pnl(a,a.sl);ln(a.entry,'#4da3ff',(op?'進場 ':'限價 ')+f(a.entry));
if(op){var u=pnl(a,a.last||a.entry);ln(a.last,u>=0?'#30a46c':'#ff6369','現在 '+sg(u)+'U ('+sg(u/a.margin*100,1)+'%)')}
ln(a.tp,'#30a46c','止盈 '+sg(tU)+'U ('+sg(tU/a.margin*100,0)+'%)');ln(a.sl,'#ff6369','止損 '+sg(sU)+'U ('+sg(sU/a.margin*100,0)+'%)');ln(a.liq,'#ffb020','強平(估) '+f(a.liq))}
var sec=SEC[tf],mk=[],t0=k[0].time;function sn(m){return Math.floor(m/1000/sec)*sec}
P.orders.forEach(function(o){if(o.desk!==d||o.sym!==sym||!o.filledAt)return;var L=o.side==='long';if(sn(o.filledAt)>=t0)mk.push({time:sn(o.filledAt),position:L?'belowBar':'aboveBar',color:'#4da3ff',shape:L?'arrowUp':'arrowDown',text:'進場'});
if(o.status==='CLOSED'&&sn(o.closedAt)>=t0)mk.push({time:sn(o.closedAt),position:L?'aboveBar':'belowBar',color:o.pnl>0?'#30a46c':'#ff6369',shape:'circle',text:RS[o.reason]+' '+sg(o.pnl,1)+'U'})});
mk.sort(function(x,y){return x.time-y.time});CS.setMarkers(mk);$('pct').textContent=DN[d]+' · '+sym+' · '+TL[tf]+' · 模擬單'}).catch(function(){});
var X=ev2(d),o=pickOrd();
if(!o){X.cs.setData([]);if(X.pr)X.pr.set([]);X.cs.setMarkers([]);X.key='';$('pct2').textContent=DN[d]+'的分析依據圖：目前沒有單';$('pp-evn').textContent='開單後，這裡只會顯示這位同事那一單用到的系統依據。';return}
getK(o.sym,o.ev.tf,150).then(function(j){var cs=cds(j),k=cs.map(function(x){return {time:x.time,open:x.o,high:x.h,low:x.l,close:x.c}});
var key=o.id+o.ev.tf;if(key!==X.key){X.cs.setData(k);X.ch.timeScale().fitContent();X.key=key}else{k.slice(-2).forEach(function(x){X.cs.update(x)})}
if(X.pr)X.pr.set(o.ev.items);else $('pp-evn').textContent='（此版本圖表不支援方塊，僅顯示線）';
var mk=(o.ev.markers||[]).slice();var sec=SEC[o.ev.tf],t0=k[0].time;if(o.filledAt){var tt=Math.floor(o.filledAt/1000/sec)*sec;if(tt>=t0)mk.push({time:tt,position:o.side==='long'?'belowBar':'aboveBar',color:'#4da3ff',shape:o.side==='long'?'arrowUp':'arrowDown',text:'進場'})}
mk=mk.filter(function(m){return m.time>=t0});mk.sort(function(x,y){return x.time-y.time});X.cs.setMarkers(mk);
$('pct2').textContent=DN[o.desk]+'的分析依據圖 · '+o.sym+' · '+TL[o.ev.tf]+' · '+sysOf(o);if(X.pr)$('pp-evn').textContent='這一單只用 '+sysOf(o)+'：'+(o.entryWhy||(o.why||[]).join('、'))}).catch(function(){})}
window.addEventListener('resize',function(){if(CH)CH.applyOptions({width:$('pchart').clientWidth});['short','long'].forEach(function(k){if(AC[k]){var el=$(k==='short'?'pchart2s':'pchart2l');if(el.clientWidth)AC[k].ch.applyOptions({width:el.clientWidth})}})});
function mo(t){return t.mode||'short'}
function pendOf(){return S.trades.filter(function(t){return mo(t)===MODE&&t.opened&&(t.pnl===null||t.pnl===undefined)})[0]}
window.bal=function(){return 15+S.trades.filter(function(t){return mo(t)===MODE}).reduce(function(a,t){return a+(t.pnl||0)},0)};
window.todayLosses=function(){var n=0,i,t=S.trades.filter(function(x){return mo(x)===MODE&&x.date===today&&x.pnl!==undefined&&x.pnl!==null});for(i=t.length-1;i>=0;i--){if(t[i].pnl<0)n++;else break}return n};
window.hasPending=function(){return !!pendOf()};
window.render=function(){var pend=pendOf(),pe=document.getElementById('pending');
pe.innerHTML=pend?('<b>未結單：</b>'+(MODE==='long'?'長線 ':'短線 ')+NAMES[pend.ex||'okx']+' '+(pend.side==='long'?'多':'空')+' @ '+fmt(pend.entry)+'<br><button class=ok data-r=tp>止盈了</button><button class=r data-r=sl>止損了</button><button class=g data-r=x>自己平倉</button>'):'';
document.getElementById('pcard').style.display=pend?'block':'none';
document.getElementById('log').innerHTML=S.trades.filter(function(t){return mo(t)===MODE}).slice(-8).reverse().map(function(t){return '<div class="item dim">'+t.date+' · '+(MODE==='long'?'長線':'短線')+' · '+NAMES[t.ex||'okx']+' · '+(t.side==='long'?'多':'空')+' '+t.lev+'x · '+(t.opened?(t.pnl===null||t.pnl===undefined?'進行中':((t.pnl>=0?'+':'')+t.pnl.toFixed(2)+'U')):'沒開')+'</div>'}).join('')||'<div class=dim>尚無</div>'};
document.addEventListener('click',function(e){var r=e.target.getAttribute&&e.target.getAttribute('data-r');if(!r)return;e.stopPropagation();var t=pendOf();if(!t)return;
if(r==='tp')t.pnl=t.gainU;else if(r==='sl')t.pnl=-t.lossU;else{var v=prompt('實際賺赔幾 U？（赔用負數）');if(v===null)return;var n=parseFloat(v);if(isNaN(n)){alert('只能輸入數字');return}t.pnl=n}
localStorage.setItem('desk_v1',JSON.stringify(S));window.render();window.run()},true);
window.render();window.run();
render();setInterval(sync,400);setInterval(update,10000);setTimeout(update,1500);
ENG.loadLP().then(function(){scan('short');scan('long');setInterval(function(){scan('short');scan('long')},60000)});
})();
