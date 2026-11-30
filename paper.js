(function(){
if(window.__pp)return;window.__pp=1;
var KEY='desk_paper_v1',MK=0.0002,TK=0.0005,MMR=0.005,MAXDAY=4,START=100;
var PER={'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000},SEC={'15m':900,'1h':3600,'4h':14400,'1d':86400};
var EXP={short:2700000,long:28800000},RS={TP:'止盈',SL:'止損',LIQ:'被強平',MANUAL:'手動平倉'};
var P=null;try{P=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!P||!P.orders)P={orders:[],keys:{}};
function save(){localStorage.setItem(KEY,JSON.stringify(P))}
function $(i){return document.getElementById(i)}
function sg(x,d){return (x>=0?'+':'')+x.toFixed(d==null?2:d)}
function isAct(o){return o.status==='PENDING'||o.status==='OPEN'}
function active(){return P.orders.filter(isAct)[0]||null}
function wallet(){return START+P.orders.reduce(function(a,o){return a+(o.status==='CLOSED'?o.pnl:0)},0)}
function dir(o){return o.side==='long'?1:-1}
function pnl(o,p){return (p-o.entry)*o.qty*dir(o)}
function fm(m){return m<60?m+' 分鐘':(m/60).toFixed(1)+' 小時'}
var st=document.createElement('style');st.textContent='#pp-t{position:fixed;top:calc(env(safe-area-inset-top) + 8px);left:12px;right:12px;z-index:99999;pointer-events:none}.pp-m{pointer-events:auto;margin-bottom:8px;padding:12px 14px;border-radius:14px;background:#1f2a44;color:#fff;box-shadow:0 6px 20px #0008;border-left:4px solid #4da3ff;font-size:14px;line-height:1.5;transform:translateY(-130%);transition:transform .3s}.pp-m.show{transform:none}.pp-m.win{border-color:#30a46c}.pp-m.lose{border-color:#ff6369}.pp-m b{display:block}#pchart{height:280px}details{padding:6px 0;border-bottom:1px solid #262b36}summary{font-size:13px;color:#8b93a1}details p{font-size:13px;margin:4px 0}';document.head.appendChild(st);
var tb=document.createElement('div');tb.id='pp-t';document.body.appendChild(tb);
function toast(t,b,c){var e=document.createElement('div');e.className='pp-m '+(c||'');e.innerHTML='<b>'+t+'</b>'+b;var x=0;function cl(){e.classList.remove('show');setTimeout(function(){e.remove()},300)}e.onclick=cl;e.ontouchstart=function(v){x=v.touches[0].clientX};e.ontouchend=function(v){if(Math.abs(v.changedTouches[0].clientX-x)>60)cl()};tb.appendChild(e);requestAnimationFrame(function(){e.classList.add('show')});setTimeout(cl,7000)}
var root=document.createElement('div');
root.innerHTML='<div class=card><div class=t>同事自己的模擬倉位（模擬，不是真單，不是買賣建議）</div><div id=pp-live></div></div><div class=card><div class=t id=pct>模擬單走勢</div><div id=pchart></div></div><div class=card><div class=t>同事的模擬戰績與復盤</div><div id=pp-hist></div></div>';
var anchor=$('pcard');anchor.parentNode.insertBefore(root,anchor.nextSibling);
function getK(sym,iv,n){return fetch('https://fapi.binance.com/fapi/v1/klines?symbol='+sym+'USDT&interval='+iv+'&limit='+n).then(function(r){return r.json()}).then(function(j){if(!Array.isArray(j)||!j.length)throw 0;return j}).catch(function(){return fetch('https://data-api.binance.vision/api/v3/klines?symbol='+sym+'USDT&interval='+iv+'&limit='+n).then(function(r){return r.json()})})}
function liqP(o,w){var n=o.qty*o.entry,cap=(o.mm==='CROSS'?w:o.margin)-MMR*n,d=cap/o.qty;return o.side==='long'?o.entry-d:o.entry+d}
function place(pl){var a=active();if(a)return;var w=wallet();if(w<MARGIN)return;
var c=CFG[pl.mode],key=pl.mode+'|'+CTX.sym+'|'+pl.side+'|'+Math.floor(Date.now()/PER[c.tg]);
if(P.keys[key])return;var td=ymd(new Date());
if(P.orders.filter(function(o){return o.date===td}).length>=MAXDAY)return;
P.keys[key]=1;var ks=Object.keys(P.keys);if(ks.length>200)delete P.keys[ks[0]];
var mm=(pl.mode==='long'&&pl.lev<=5)?'CROSS':'ISOLATED';
var o={id:'p'+Date.now(),date:td,mode:pl.mode,sym:CTX.sym,side:pl.side,entry:pl.entry,sl:pl.sl,tp:pl.tp,lev:pl.lev,mm:mm,margin:MARGIN,qty:MARGIN*pl.lev/pl.entry,status:'PENDING',createdAt:Date.now(),checked:Math.floor(Date.now()/60000)*60000,fee:0,mfe:0,mae:0,last:pl.entry,ctx:{trend:CTX.trend,k:CTX.kdj.k,d:CTX.kdj.d,surge:!!CTX.surge}};
o.liq=liqP(o,w);P.orders.push(o);save();
toast((o.side==='long'?'📈 ':'📉 ')+'同事自己掛了模擬限價單','<br>'+o.sym+' '+(o.side==='long'?'做多':'做空')+' 限價 '+fmt(o.entry)+'，止盈 '+fmt(o.tp)+'，止損 '+fmt(o.stop||o.sl)+'，'+o.lev+'x '+(mm==='CROSS'?'全倉':'逐倉')+'，保證金 '+o.margin+'U',o.side==='long'?'win':'lose');
render();drawChart()}
function step(o,hi,lo,ts){if(o.status==='PENDING'){var hit=o.side==='long'?lo<=o.entry:hi>=o.entry;if(!hit)return;o.status='OPEN';o.filledAt=ts;o.fee=o.entry*o.qty*MK;toast('✅ 模擬限價單成交','<br>'+o.sym+' 進場 '+fmt(o.entry)+'，開始持倉');return}
if(o.status!=='OPEN')return;var L=o.side==='long',w=L?lo:hi,b=L?hi:lo;
o.mfe=Math.max(o.mfe,pnl(o,b));o.mae=Math.min(o.mae,pnl(o,w));
var hl=L?lo<=o.liq:hi>=o.liq,hs=L?lo<=o.sl:hi>=o.sl,ht=L?hi>=o.tp:lo<=o.tp;
if(hl&&hs){if(Math.abs(o.entry-o.sl)<=Math.abs(o.entry-o.liq))hl=false;else hs=false}
if(hl)return close(o,o.liq,'LIQ',ts);if(hs)return close(o,o.sl,'SL',ts);if(ht)return close(o,o.tp,'TP',ts)}
function close(o,p,r,ts){var wb=wallet(),g=pnl(o,p);o.exit=p;o.reason=r;o.closedAt=ts;o.status='CLOSED';
o.fee+=r==='LIQ'?0:p*o.qty*(r==='TP'?MK:TK);
o.pnl=r==='LIQ'?-(o.mm==='CROSS'?wb:o.margin):g-o.fee;
o.roe=o.pnl/o.margin*100;o.r=o.pnl/(Math.abs(o.entry-o.sl)*o.qty);o.review=review(o);save();
toast((o.pnl>0?'🎉 ':'⚠️ ')+'模擬單結束：'+RS[r],'<br>'+o.sym+' '+sg(o.pnl)+'U（'+sg(o.roe,0)+'%），已自動復盤，往下看',o.pnl>0?'win':'lose')}
function review(o){var ls=[],gU=Math.abs(o.tp-o.entry)*o.qty,lU=Math.abs(o.entry-o.sl)*o.qty,held=Math.round((o.closedAt-o.filledAt)/60000),mf=o.mfe/gU,ma=-o.mae/lU;
ls.push('結果：'+RS[o.reason]+'，淨 '+sg(o.pnl)+'U（保證金 '+sg(o.roe,0)+'%，'+o.r.toFixed(2)+'R，含手續費估算），持倉 '+fm(held)+'。');
ls.push('過程：最大浮盈 '+sg(o.mfe)+'U（曾走到止盈距離的 '+Math.round(mf*100)+'%），最大浮虧 '+sg(o.mae)+'U（曾走到止損距離的 '+Math.round(ma*100)+'%）。');
if(o.reason==='TP')ls.push('訊號判斷：方向正確。'+(ma>0.6?'但中途差點被止損，進場位置偏不利，下次可等回測再掛限價。':'進場後沒有明顯逆行，進場位置合理。'));
else if(o.reason==='SL'){if(mf>=0.5)ls.push('訊號判斷：方向一度對了（曾到止盈距離的 '+Math.round(mf*100)+'%）後反轉。可研究走到一半時把止損移到成本價，或分批出場。');else if(mf<0.15)ls.push('訊號判斷：進場後幾乎沒往有利方向走，訊號可能一開始就失效。回頭看當時大方向（'+o.ctx.trend+'）與 KDJ（K '+o.ctx.k.toFixed(0)+' / D '+o.ctx.d.toFixed(0)+'）。');else ls.push('訊號判斷：有小幅順勢但力道不足，止損被掃到。')}
else if(o.reason==='LIQ')ls.push('槓桿 '+o.lev+' 倍太高，強平先於止損。下次要降槓桿，讓止損一定先觸發。');
else ls.push('手動平倉：和原計畫的止盈止損比，提早出場是否合理，要自己判斷。');
if(o.ctx.surge)ls.push('注意：進場時處於急速行情，這類追單要和其他單分開統計。');
ls.push('單筆樣本不能代表訊號好壞，累積 30 單以上再看勝率。');return ls}
function update(){var list=P.orders.filter(isAct);if(!list.length){render();drawChart();return}
Promise.all(list.map(function(o){return getK(o.sym,'1m',120).then(function(j){return {o:o,j:j}}).catch(function(){return null})})).then(function(rs){var now=Date.now();
rs.forEach(function(x){if(!x)return;var o=x.o,j=x.j;
if(o.status==='PENDING'&&now-o.createdAt>EXP[o.mode]){o.status='EXPIRED';toast('⌛ 模擬限價單過期','<br>'+o.sym+' 沒有成交，已取消');return}
for(var i=0;i<j.length&&isAct(o);i++){var t=+j[i][0];if(t>o.checked&&t+60000<=now){step(o,+j[i][2],+j[i][3],t);o.checked=t}}
var last=+j[j.length-1][4];o.last=last;if(isAct(o))step(o,last,last,now)});
save();render();drawChart()})}
function live(){var o=active();if(!o)return '<div class=dim>目前沒有模擬單。出現訊號時，同事會自己用 15U 掛限價單進場，不管你有沒有要做。模擬錢包 '+wallet().toFixed(2)+'U。</div>';
var L=o.side==='long',p=o.last||o.entry,op=o.status==='OPEN',u=op?pnl(o,p):0,pc=(p-o.entry)/o.entry*100*dir(o),roe=u/o.margin*100;
var tU=pnl(o,o.tp),sU=pnl(o,o.sl),tP=(o.tp-o.entry)/o.entry*100*dir(o),sP=(o.sl-o.entry)/o.entry*100*dir(o);
var h='<div class=big style=color:'+(L?'#30a46c':'#ff6369')+'>'+(L?'做多 ':'做空 ')+o.sym+' · '+(op?'持倉中':'限價單等成交')+'</div><table>';
h+='<tr><td>'+(op?'進場價':'限價')+'</td><td>'+fmt(o.entry)+'</td></tr><tr><td>現價</td><td>'+fmt(p)+'</td></tr>';
if(op)h+='<tr><td>目前盈虧</td><td class='+(u>=0?'long':'short')+'>'+sg(u)+'U（價格 '+sg(pc)+'%／保證金 '+sg(roe,1)+'%）</td></tr>';
h+='<tr><td>止盈 '+fmt(o.tp)+'</td><td class=long>'+sg(tU)+'U（價格 '+sg(tP)+'%／保證金 '+sg(tU/o.margin*100,0)+'%）</td></tr>';
h+='<tr><td>止損 '+fmt(o.sl)+'</td><td class=short>'+sg(sU)+'U（價格 '+sg(sP)+'%／保證金 '+sg(sU/o.margin*100,0)+'%）</td></tr>';
h+='<tr><td>強平價（估）</td><td>'+fmt(o.liq)+'</td></tr><tr><td>保證金／槓桿／模式</td><td>'+o.margin+'U · '+o.lev+'x · '+(o.mm==='CROSS'?'全倉':'逐倉')+'</td></tr></table>';
h+=op?'<button class=r data-a=close>手動平倉</button>':'<button class=g data-a=cancel>取消限價單</button>';return h}
function hist(){var c=P.orders.filter(function(o){return o.status==='CLOSED'}),w=c.filter(function(o){return o.pnl>0}).length,tot=c.reduce(function(a,o){return a+o.pnl},0),ar=c.length?c.reduce(function(a,o){return a+o.r},0)/c.length:0;
var h='<div class=dim>模擬錢包 '+wallet().toFixed(2)+'U（起始 '+START+'U）｜已結 '+c.length+' 單｜勝率 '+(c.length?Math.round(w/c.length*100):0)+'%｜總損益 '+sg(tot)+'U｜平均 '+ar.toFixed(2)+'R'+(c.length<30?'｜樣本不足 30 單，只能參考':'')+'</div>';
h+=P.orders.filter(function(o){return !isAct(o)}).slice(-10).reverse().map(function(o){var t=o.date+' · '+(o.mode==='long'?'長線':'短線')+' · '+o.sym+' · '+(o.side==='long'?'多':'空')+' '+o.lev+'x '+(o.mm==='CROSS'?'全倉':'逐倉')+' · ';
if(o.status==='CLOSED')return '<details><summary>'+t+RS[o.reason]+' '+sg(o.pnl)+'U</summary>'+(o.review||[]).map(function(x){return '<p>'+x+'</p>'}).join('')+'</details>';
return '<details><summary>'+t+(o.status==='EXPIRED'?'過期未成交':'已取消')+'</summary></details>'}).join('');return h}
function render(){$('pp-live').innerHTML=live();$('pp-hist').innerHTML=hist()}
root.addEventListener('click',function(e){var a=e.target.getAttribute('data-a'),o=active();if(!a||!o)return;
if(a==='cancel'){o.status='CANCELED';save();render();drawChart()}
if(a==='close'&&o.status==='OPEN'){close(o,o.last||o.entry,'MANUAL',Date.now());render();drawChart()}});
var CH=null,CS=null,LN=[],CK='';
function drawChart(){if(document.hidden||!window.LightweightCharts)return;var a=active(),sym=a?a.sym:$('sym').value,tf=CFG[a?a.mode:MODE].tg;
getK(sym,tf,150).then(function(j){var k=j.map(function(x){return {time:Math.floor(x[0]/1000),open:+x[1],high:+x[2],low:+x[3],close:+x[4]}});
if(!CH){CH=LightweightCharts.createChart($('pchart'),{width:$('pchart').clientWidth,height:280,layout:{background:{color:'#181b22'},textColor:'#cbd5e1'},grid:{vertLines:{color:'#262b36'},horzLines:{color:'#262b36'}},timeScale:{timeVisible:true}});CS=CH.addCandlestickSeries({upColor:'#30a46c',downColor:'#ff6369',borderVisible:false,wickUpColor:'#30a46c',wickDownColor:'#ff6369'})}
var key=sym+tf;if(key!==CK){CS.setData(k);CH.timeScale().fitContent();CK=key}else{k.slice(-2).forEach(function(x){CS.update(x)})}
LN.forEach(function(l){CS.removePriceLine(l)});LN=[];
function ln(p,c,t){LN.push(CS.createPriceLine({price:p,color:c,lineWidth:1,lineStyle:2,axisLabelVisible:true,title:t}))}
if(a){var op=a.status==='OPEN',tU=pnl(a,a.tp),sU=pnl(a,a.sl);ln(a.entry,'#4da3ff',(op?'進場 ':'限價 ')+fmt(a.entry));
if(op){var u=pnl(a,a.last||a.entry);ln(a.last,u>=0?'#30a46c':'#ff6369','現在 '+sg(u)+'U ('+sg(u/a.margin*100,1)+'%)')}
ln(a.tp,'#30a46c','止盈 '+sg(tU)+'U ('+sg(tU/a.margin*100,0)+'%)');ln(a.sl,'#ff6369','止損 '+sg(sU)+'U ('+sg(sU/a.margin*100,0)+'%)');ln(a.liq,'#ffb020','強平(估) '+fmt(a.liq))}
var sec=SEC[tf],ms=[],t0=k[0].time;function sn(m){return Math.floor(m/1000/sec)*sec}
P.orders.forEach(function(o){if(o.sym!==sym||!o.filledAt)return;var L=o.side==='long';if(sn(o.filledAt)>=t0)ms.push({time:sn(o.filledAt),position:L?'belowBar':'aboveBar',color:'#4da3ff',shape:L?'arrowUp':'arrowDown',text:'進場'});
if(o.status==='CLOSED'&&sn(o.closedAt)>=t0)ms.push({time:sn(o.closedAt),position:L?'aboveBar':'belowBar',color:o.pnl>0?'#30a46c':'#ff6369',shape:'circle',text:RS[o.reason]+' '+sg(o.pnl,1)+'U'})});
ms.sort(function(x,y){return x.time-y.time});CS.setMarkers(ms);$('pct').textContent=sym+' · '+tf+' · 模擬單標示'}).catch(function(){})}
window.addEventListener('resize',function(){if(CH)CH.applyOptions({width:$('pchart').clientWidth})});
function poll(){try{if(!window.PLAN||!CTX||!CTX.side||!CTX.sym)return;if(!RA[PLAN.ex])return;place(PLAN)}catch(e){}}
render();setInterval(poll,2000);setInterval(update,10000);setTimeout(update,1500);
})();
