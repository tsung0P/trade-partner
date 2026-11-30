(function(){
if(window.__pp2)return;window.__pp2=1;
var KEY='desk_paper_v2',OLD='desk_paper_v1',MK=0.0002,TK=0.0005,MMR=0.005,START=100,MAXDAY=6,SYMS=['BTC','ETH','SOL'];
var DN={short:'短線同事',long:'長線同事'},RS={TP:'止盈',SL:'止損',LIQ:'被強平',MANUAL:'手動平倉',TIME:'時間到平倉'};
var TFS=['1m','5m','15m','1h','4h','1d','1w'],TL={'1m':'1m','5m':'5m','15m':'15m','1h':'1h','4h':'4h','1d':'1d','1w':'1W'};
var SEC={'1m':60,'5m':300,'15m':900,'1h':3600,'4h':14400,'1d':86400,'1w':604800};
var EXP={short:43200000,long:259200000},HOLD={short:259200000,long:2592000000};
var f=SMC.f,P=load(),AN={short:{},long:{}},cur={desk:'short',sym:'BTC',tf:'1h'};
function load(){var s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(s&&s.orders)return s;s={orders:[],keys:{}};
try{var o=JSON.parse(localStorage.getItem(OLD));if(o&&o.orders)o.orders.forEach(function(x){x.desk='short';x.mode='short';s.orders.push(x)})}catch(e){}return s}
function save(){localStorage.setItem(KEY,JSON.stringify(P))}
function $(i){return document.getElementById(i)}
function sg(x,d){return (x>=0?'+':'')+x.toFixed(d==null?2:d)}
function isAct(o){return o.status==='PENDING'||o.status==='OPEN'}
function acts(d){return P.orders.filter(function(o){return isAct(o)&&(!d||o.desk===d)})}
function active(d,s){return acts(d).filter(function(o){return o.sym===s})[0]||null}
function wallet(d){return START+P.orders.reduce(function(a,o){return a+(o.desk===d&&o.status==='CLOSED'?o.pnl:0)},0)}
function dir(o){return o.side==='long'?1:-1}
function pnl(o,p){return (p-o.entry)*o.qty*dir(o)}
function fm(m){return m<60?m+' 分鐘':m<2880?(m/60).toFixed(1)+' 小時':(m/1440).toFixed(1)+' 天'}
var st=document.createElement('style');st.textContent='#pp-t{position:fixed;top:calc(env(safe-area-inset-top) + 8px);left:12px;right:12px;z-index:99999;pointer-events:none}.pp-m{pointer-events:auto;margin-bottom:8px;padding:12px 14px;border-radius:14px;background:#1f2a44;color:#fff;box-shadow:0 6px 20px #0008;border-left:4px solid #4da3ff;font-size:14px;line-height:1.5;transform:translateY(-130%);transition:transform .3s}.pp-m.show{transform:none}.pp-m.win{border-color:#30a46c}.pp-m.lose{border-color:#ff6369}.pp-m b{display:block}#pchart{height:340px}details{padding:6px 0;border-bottom:1px solid #262b36}summary{font-size:13px;color:#8b93a1}details p{font-size:13px;margin:4px 0}.ptf button{padding:6px 10px;margin:2px;font-size:13px;background:#2a2f3b}.ptf button.on{background:#2b6cff}.ord{border-top:1px solid #262b36;padding-top:8px;margin-top:8px}';document.head.appendChild(st);
var tb=document.createElement('div');tb.id='pp-t';document.body.appendChild(tb);
function toast(t,b,c){var e=document.createElement('div');e.className='pp-m '+(c||'');e.innerHTML='<b>'+t+'</b>'+b;var x=0;function cl(){e.classList.remove('show');setTimeout(function(){e.remove()},300)}e.onclick=cl;e.ontouchstart=function(v){x=v.touches[0].clientX};e.ontouchend=function(v){if(Math.abs(v.changedTouches[0].clientX-x)>60)cl()};tb.appendChild(e);requestAnimationFrame(function(){e.classList.add('show')});setTimeout(cl,7000)}
var root=document.createElement('div');
root.innerHTML='<div class=card><div class=tabs><button id=dS class=on>短線同事</button><button id=dL>長線同事</button></div><div class=dim id=dd-desc></div><div id=pp-live></div></div><div class=card><div class=t id=pct>走勢</div><div style=display:flex;gap:6px;align-items:center><select id=pp-sym style=width:90px;margin:0><option>BTC</option><option>ETH</option><option>SOL</option></select><div class=ptf id=pp-tf></div></div><div id=pchart></div><div class=dim>圖上：綠/紅方塊＝OB，藍/橘方塊＝FVG，金色＝斐波與 OTE，灰虛線＝壓力支撐，實線＝BOS/CHoCH，HH/HL/LH/LL＝高低點。</div></div><div class=card><div class=t>同事的分析</div><div id=pp-an></div></div><div class=card><div class=t>戰績與復盤（各自統計）</div><div id=pp-hist></div></div>';
var anchor=$('pcard');anchor.parentNode.insertBefore(root,anchor.nextSibling);
function getK(sym,iv,n){return fetch('https://fapi.binance.com/fapi/v1/klines?symbol='+sym+'USDT&interval='+iv+'&limit='+n).then(function(r){return r.json()}).then(function(j){if(!Array.isArray(j)||!j.length)throw 0;return j}).catch(function(){return fetch('https://data-api.binance.vision/api/v3/klines?symbol='+sym+'USDT&interval='+iv+'&limit='+n).then(function(r){return r.json()})})}
function cds(j){return j.map(function(x){return {time:Math.floor(x[0]/1000),t:+x[0],o:+x[1],h:+x[2],l:+x[3],c:+x[4]}})}
function liqP(o,w){var n=o.qty*o.entry,cap=(o.mm==='CROSS'?w:o.margin)-MMR*n,d=cap/o.qty;return o.side==='long'?o.entry-d:o.entry+d}
function place(desk,sym,s){var w=wallet(desk);if(w<MARGIN||active(desk,sym))return;var key=desk+'|'+sym+'|'+s.side+'|'+s.key;if(P.keys[key])return;var td=ymd(new Date());
if(P.orders.filter(function(o){return o.desk===desk&&o.date===td}).length>=MAXDAY)return;
P.keys[key]=1;var ks=Object.keys(P.keys);if(ks.length>300)delete P.keys[ks[0]];
var mm=(desk==='long'&&s.lev<=5)?'CROSS':'ISOLATED';
var o={id:'p'+Date.now()+sym,desk:desk,mode:desk,date:td,sym:sym,side:s.side,entry:s.entry,sl:s.sl,tp:s.tp,lev:s.lev,mm:mm,margin:MARGIN,qty:MARGIN*s.lev/s.entry,status:'PENDING',createdAt:Date.now(),checked:Math.floor(Date.now()/60000)*60000,fee:0,mfe:0,mae:0,last:s.entry,setup:{bias:s.bias,cf:s.cf,zone:{type:s.zone.type,tf:s.zone.tf,top:s.zone.top,bot:s.zone.bot}}};
o.liq=liqP(o,w);P.orders.push(o);save();
toast((o.side==='long'?'📈 ':'📉 ')+DN[desk]+'掛了模擬限價單','<br>'+sym+' '+(o.side==='long'?'做多':'做空')+' 限價 '+f(o.entry)+'，止盈 '+f(o.tp)+'，止損 '+f(o.sl)+'，'+o.lev+'x '+(mm==='CROSS'?'全倉':'逐倉')+'<br>依據：'+s.cf.join('、'),o.side==='long'?'win':'lose');render();drawChart()}
function step(o,hi,lo,ts){if(o.status==='PENDING'){var hit=o.side==='long'?lo<=o.entry:hi>=o.entry;if(!hit)return;o.status='OPEN';o.filledAt=ts;o.fee=o.entry*o.qty*MK;toast('✅ '+DN[o.desk]+'限價單成交','<br>'+o.sym+' 進場 '+f(o.entry));return}
if(o.status!=='OPEN')return;var L=o.side==='long',w=L?lo:hi,b=L?hi:lo;
o.mfe=Math.max(o.mfe,pnl(o,b));o.mae=Math.min(o.mae,pnl(o,w));
var hl=L?lo<=o.liq:hi>=o.liq,hs=L?lo<=o.sl:hi>=o.sl,ht=L?hi>=o.tp:lo<=o.tp;
if(hl&&hs){if(Math.abs(o.entry-o.sl)<=Math.abs(o.entry-o.liq))hl=false;else hs=false}
if(hl)return close(o,o.liq,'LIQ',ts);if(hs)return close(o,o.sl,'SL',ts);if(ht)return close(o,o.tp,'TP',ts)}
function close(o,p,r,ts){var wb=wallet(o.desk),g=pnl(o,p);o.exit=p;o.reason=r;o.closedAt=ts;o.status='CLOSED';
o.fee+=r==='LIQ'?0:p*o.qty*(r==='TP'?MK:TK);
o.pnl=r==='LIQ'?-(o.mm==='CROSS'?wb:o.margin):g-o.fee;
o.roe=o.pnl/o.margin*100;o.r=o.pnl/(Math.abs(o.entry-o.sl)*o.qty);o.review=review(o);save();
toast((o.pnl>0?'🎉 ':'⚠️ ')+DN[o.desk]+'：'+RS[r],'<br>'+o.sym+' '+sg(o.pnl)+'U（'+sg(o.roe,0)+'%），已自己復盤',o.pnl>0?'win':'lose')}
function review(o){var ls=[],gU=Math.abs(o.tp-o.entry)*o.qty,lU=Math.abs(o.entry-o.sl)*o.qty,held=Math.round((o.closedAt-(o.filledAt||o.createdAt))/60000),mf=o.mfe/gU,ma=-o.mae/lU,su=o.setup;
ls.push('結果：'+RS[o.reason]+'，淨 '+sg(o.pnl)+'U（保證金 '+sg(o.roe,0)+'%，'+o.r.toFixed(2)+'R，含手續費估算），持倉 '+fm(held)+'。');
if(su)ls.push('進場依據：'+(su.bias||'')+'；'+su.cf.join('、')+'；反應區 '+su.zone.tf+' '+su.zone.type+' '+f(su.zone.bot)+'–'+f(su.zone.top)+'。');
ls.push('過程：最大浮盈 '+sg(o.mfe)+'U（曾到止盈距離的 '+Math.round(mf*100)+'%），最大浮虧 '+sg(o.mae)+'U（曾到止損距離的 '+Math.round(ma*100)+'%）。');
if(o.reason==='TP')ls.push('判斷：反應區有效，方向正確。'+(ma>0.6?'但中途差點被止損，進場偏不利，下次可等更深的回測或更明確的 K 線確認。':'進場後沒有明顯逆行。'));
else if(o.reason==='SL'){var zf=su&&(o.side==='long'?o.exit<su.zone.bot:o.exit>su.zone.top);
if(mf>=0.5)ls.push('判斷：方向一度對了（曾到止盈距離的 '+Math.round(mf*100)+'%）後反轉。可考慮走到一半把止損移到成本價，或分批出場。');
else if(mf<0.15)ls.push('判斷：進場後幾乎沒往有利方向走。'+(zf?'反應區被完整穿越，區塊失效，下次這類區塊要加確認條件。':'價格沒有在區內反應，可能是進場太早，下次等 K 線收出反轉型態再進。'));
else ls.push('判斷：有小幅順勢但力道不足，止損被掃到。');}
else if(o.reason==='LIQ')ls.push('判斷：槓桿 '+o.lev+' 倍過高，強平先於止損，下次要降槓桿。');
else if(o.reason==='TIME')ls.push('判斷：持倉超過上限仍未到止盈止損，代表行情沒有按預期展開，這類單的時間成本也要計入。');
else ls.push('判斷：手動平倉，和原計畫比較提早出場是否合理，要自己判斷。');
ls.push('單筆樣本不能代表策略好壞，各同事累積 30 單以上再看勝率。');return ls}
function update(){var list=acts();if(!list.length){render();drawChart();return}
Promise.all(list.map(function(o){return getK(o.sym,'1m',120).then(function(j){return {o:o,j:j}}).catch(function(){return null})})).then(function(rs){var now=Date.now();
rs.forEach(function(x){if(!x)return;var o=x.o,j=x.j;
if(o.status==='PENDING'&&now-o.createdAt>EXP[o.desk]){o.status='EXPIRED';toast('⌛ '+DN[o.desk]+'限價單過期','<br>'+o.sym+' 沒有成交，已取消');return}
for(var i=0;i<j.length&&isAct(o);i++){var t=+j[i][0];if(t>o.checked&&t+60000<=now){step(o,+j[i][2],+j[i][3],t);o.checked=t}}
var last=+j[j.length-1][4];o.last=last;if(isAct(o))step(o,last,last,now);
if(o.status==='OPEN'&&now-o.filledAt>HOLD[o.desk])close(o,last,'TIME',now)});
save();render();drawChart()})}
function scan(desk){var need=desk==='short'?{h4:['4h',200],h1:['1h',200],m15:['15m',150],m1:['1m',2]}:{w1:['1w',120],d1:['1d',200],h4:['4h',200],m1:['1m',2]};
SYMS.forEach(function(sym){var ks=Object.keys(need);Promise.all(ks.map(function(k){return getK(sym,need[k][0],need[k][1]).then(cds)})).then(function(rs){var D={};
ks.forEach(function(k,i){if(k==='m1')D.px=rs[i][rs[i].length-1].c;else D[k]=rs[i].slice(0,-1)});
var r=desk==='short'?SMC.sigShort(D):SMC.sigLong(D);AN[desk][sym]=r;if(r.sig)place(desk,sym,r.sig);if(desk===cur.desk&&sym===cur.sym)renderAn()}).catch(function(){})})}
function liveOne(o){var L=o.side==='long',p=o.last||o.entry,op=o.status==='OPEN',u=op?pnl(o,p):0,pc=(p-o.entry)/o.entry*100*dir(o),roe=u/o.margin*100;
var tU=pnl(o,o.tp),sU=pnl(o,o.sl),tP=(o.tp-o.entry)/o.entry*100*dir(o),sP=(o.sl-o.entry)/o.entry*100*dir(o);
var h='<div class=ord><div class=big style=color:'+(L?'#30a46c':'#ff6369')+'>'+(L?'做多 ':'做空 ')+o.sym+' · '+(op?'持倉中':'限價單等成交')+'</div><table>';
h+='<tr><td>'+(op?'進場價':'限價')+'</td><td>'+f(o.entry)+'</td></tr><tr><td>現價</td><td>'+f(p)+'</td></tr>';
if(op)h+='<tr><td>目前盈虧</td><td class='+(u>=0?'long':'short')+'>'+sg(u)+'U（價格 '+sg(pc)+'%／保證金 '+sg(roe,1)+'%）</td></tr>';
h+='<tr><td>止盈 '+f(o.tp)+'</td><td class=long>'+sg(tU)+'U（價格 '+sg(tP)+'%／保證金 '+sg(tU/o.margin*100,0)+'%）</td></tr>';
h+='<tr><td>止損 '+f(o.sl)+'</td><td class=short>'+sg(sU)+'U（價格 '+sg(sP)+'%／保證金 '+sg(sU/o.margin*100,0)+'%）</td></tr>';
h+='<tr><td>強平價（估）</td><td>'+f(o.liq)+'</td></tr><tr><td>保證金／槓桿／模式</td><td>'+o.margin+'U · '+o.lev+'x · '+(o.mm==='CROSS'?'全倉':'逐倉')+'</td></tr>';
if(o.setup)h+='<tr><td>進場依據</td><td>'+o.setup.cf.join('、')+'</td></tr>';
h+='</table>'+(op?'<button class=r data-a=close data-id='+o.id+'>手動平倉</button>':'<button class=g data-a=cancel data-id='+o.id+'>取消限價單</button>')+'</div>';return h}
function live(){var d=cur.desk,l=acts(d);var h='<div class=dim>模擬錢包 '+wallet(d).toFixed(2)+'U（起始 '+START+'U）</div>';
if(!l.length)return h+'<div class=dim>目前沒有持倉。同事會自己判斷時機，用 15U 掛限價單，不管你有沒有要做。</div>';return h+l.map(liveOne).join('')}
function hist(){var d=cur.desk,all=P.orders.filter(function(o){return o.desk===d}),c=all.filter(function(o){return o.status==='CLOSED'}),w=c.filter(function(o){return o.pnl>0}).length,tot=c.reduce(function(a,o){return a+o.pnl},0),ar=c.length?c.reduce(function(a,o){return a+o.r},0)/c.length:0;
var h='<div class=dim>'+DN[d]+'｜已結 '+c.length+' 單｜勝率 '+(c.length?Math.round(w/c.length*100):0)+'%｜總損益 '+sg(tot)+'U｜平均 '+ar.toFixed(2)+'R'+(c.length<30?'｜樣本不足 30 單，只能參考':'')+'</div>';
h+=all.filter(function(o){return !isAct(o)}).slice(-10).reverse().map(function(o){var t=o.date+' · '+o.sym+' · '+(o.side==='long'?'多':'空')+' '+o.lev+'x '+(o.mm==='CROSS'?'全倉':'逐倉')+' · ';
if(o.status==='CLOSED')return '<details><summary>'+t+RS[o.reason]+' '+sg(o.pnl)+'U</summary>'+(o.review||[]).map(function(x){return '<p>'+x+'</p>'}).join('')+'</details>';
return '<details><summary>'+t+(o.status==='EXPIRED'?'過期未成交':'已取消')+'</summary></details>'}).join('');return h}
var DESC={short:'短線：看 4h／1h 結構，找 OB、FVG、壓力支撐、K 線型態，進場看 15m／1h。持倉時間自己決定（1 小時到 3 天內）。',long:'長線：看週線／日線定牛熊，牛市只做多、熊市只做空，等價格回到斐波 0.5–0.786 並有 4h OB／FVG 重疊才進場。'};
function renderAn(){var d=cur.desk,r=AN[d][cur.sym],h='<div class=dim>'+DESC[d]+'</div>';
h+='<p><b>'+DN[d]+' · '+cur.sym+' 現況：</b>'+(r?r.note:'分析中…')+'</p>';
var A=curA;if(A)h+='<div class=dim>以下是圖上目前週期（'+TL[cur.tf]+'）的程式判斷：</div>'+SMC.explain(A,TL[cur.tf]).map(function(x){return '<p>'+x+'</p>'}).join('');$('pp-an').innerHTML=h}
function render(){$('dd-desc').textContent=DESC[cur.desk];$('pp-live').innerHTML=live();$('pp-hist').innerHTML=hist();$('dS').className=cur.desk==='short'?'on':'';$('dL').className=cur.desk==='long'?'on':'';
$('pp-tf').innerHTML=TFS.map(function(t){return '<button data-tf='+t+(t===cur.tf?' class=on':'')+'>'+TL[t]+'</button>'}).join('');renderAn()}
root.addEventListener('click',function(e){var a=e.target.getAttribute('data-a'),id=e.target.getAttribute('data-id'),tf=e.target.getAttribute('data-tf');
if(tf){cur.tf=tf;render();drawChart();return}
if(a){var o=P.orders.filter(function(x){return x.id===id})[0];if(!o)return;if(a==='cancel'&&o.status==='PENDING'){o.status='CANCELED';save()}if(a==='close'&&o.status==='OPEN')close(o,o.last||o.entry,'MANUAL',Date.now());render();drawChart()}});
$('dS').onclick=function(){cur.desk='short';cur.tf='1h';render();drawChart()};$('dL').onclick=function(){cur.desk='long';cur.tf='4h';render();drawChart()};
$('pp-sym').onchange=function(){cur.sym=this.value;render();drawChart()};
var CH=null,CS=null,PR=null,LN=[],CK='',curA=null;
function drawChart(){if(document.hidden||!window.LightweightCharts)return;var d=cur.desk,sym=cur.sym,tf=cur.tf;
getK(sym,tf,300).then(function(j){var cs=cds(j),k=cs.map(function(x){return {time:x.time,open:x.o,high:x.h,low:x.l,close:x.c}});
if(!CH){CH=LightweightCharts.createChart($('pchart'),{width:$('pchart').clientWidth,height:340,layout:{background:{color:'#181b22'},textColor:'#cbd5e1'},grid:{vertLines:{color:'#262b36'},horzLines:{color:'#262b36'}},timeScale:{timeVisible:true}});CS=CH.addCandlestickSeries({upColor:'#30a46c',downColor:'#ff6369',borderVisible:false,wickUpColor:'#30a46c',wickDownColor:'#ff6369'});
if(CS.attachPrimitive){PR=new SMC.Prim();CS.attachPrimitive(PR)}}
var key=sym+tf;if(key!==CK){CS.setData(k);CH.timeScale().fitContent();CK=key}else{k.slice(-2).forEach(function(x){CS.update(x)})}
var A=SMC.analyze(cs.slice(0,-1),tf==='1w'||tf==='1d'?2:3);curA=A;var ov=SMC.overlay(A);if(PR)PR.set(ov.items);
LN.forEach(function(l){CS.removePriceLine(l)});LN=[];
function ln(p,c,t){LN.push(CS.createPriceLine({price:p,color:c,lineWidth:1,lineStyle:2,axisLabelVisible:true,title:t}))}
var a=active(d,sym);
if(a){var op=a.status==='OPEN',tU=pnl(a,a.tp),sU=pnl(a,a.sl);ln(a.entry,'#4da3ff',(op?'進場 ':'限價 ')+f(a.entry));
if(op){var u=pnl(a,a.last||a.entry);ln(a.last,u>=0?'#30a46c':'#ff6369','現在 '+sg(u)+'U ('+sg(u/a.margin*100,1)+'%)')}
ln(a.tp,'#30a46c','止盈 '+sg(tU)+'U ('+sg(tU/a.margin*100,0)+'%)');ln(a.sl,'#ff6369','止損 '+sg(sU)+'U ('+sg(sU/a.margin*100,0)+'%)');ln(a.liq,'#ffb020','強平(估) '+f(a.liq))}
var sec=SEC[tf],mk=ov.markers.slice(),t0=k[0].time;function sn(m){return Math.floor(m/1000/sec)*sec}
P.orders.forEach(function(o){if(o.desk!==d||o.sym!==sym||!o.filledAt)return;var L=o.side==='long';if(sn(o.filledAt)>=t0)mk.push({time:sn(o.filledAt),position:L?'belowBar':'aboveBar',color:'#4da3ff',shape:L?'arrowUp':'arrowDown',text:'進場'});
if(o.status==='CLOSED'&&sn(o.closedAt)>=t0)mk.push({time:sn(o.closedAt),position:L?'aboveBar':'belowBar',color:o.pnl>0?'#30a46c':'#ff6369',shape:'circle',text:RS[o.reason]+' '+sg(o.pnl,1)+'U'})});
mk.sort(function(x,y){return x.time-y.time});CS.setMarkers(mk);$('pct').textContent=DN[d]+' · '+sym+' · '+TL[tf]+(PR?'':'（此版本圖表不支援方塊，僅顯示線）');renderAn()}).catch(function(){})}
window.addEventListener('resize',function(){if(CH)CH.applyOptions({width:$('pchart').clientWidth})});
render();setInterval(update,10000);setTimeout(update,1500);
setTimeout(function(){scan('short');scan('long')},2500);setInterval(function(){scan('short');scan('long')},60000);
})();
