(function(){
if(window.__cal)return;window.__cal=1;
var KEY='desk_paper_v2',DN={short:'短線同事',long:'長線同事'},WD=['日','一','二','三','四','五','六'];
var off=0,sel=null,last='';
var st=document.createElement('style');st.textContent='.calg{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-top:6px}.calg div{min-height:46px;border-radius:6px;padding:3px;font-size:11px;background:#1c202a;color:#8b93a1;text-align:center}.calg .h{min-height:0;background:none;padding:2px}.calg .cc b{display:block;font-size:12px;margin-top:2px;color:#e8eaed}.calg .sel{outline:2px solid #4da3ff}.calnav button{margin:2px 4px 2px 0}';document.head.appendChild(st);
var hist=document.getElementById('pp-hist'),card=document.createElement('div');card.className='card';card.id='cal-card';card.innerHTML='<div class=t id=cal-t>盈虧月曆</div><div id=cal-bd></div>';
hist.parentNode.parentNode.insertBefore(card,hist.parentNode.nextSibling);
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{orders:[]}}catch(e){return {orders:[]}}}
function pad(n){return n<10?'0'+n:''+n}
function dkey(ts){var d=new Date(ts);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function sg(x,d){return (x>=0?'+':'')+x.toFixed(d==null?2:d)}
function render(){
var desk=window.MODE==='long'?'long':'short',P=load(),cl=(P.orders||[]).filter(function(o){return o.desk===desk&&o.status==='CLOSED'&&o.closedAt}),days={},months={};
cl.forEach(function(o){var k=dkey(o.closedAt);(days[k]=days[k]||[]).push(o);var mk=k.slice(0,7);months[mk]=months[mk]||{p:0,n:0,w:0};months[mk].p+=o.pnl;months[mk].n++;if(o.pnl>0)months[mk].w++});
var now=new Date(),base=new Date(now.getFullYear(),now.getMonth()+off,1),y=base.getFullYear(),m=base.getMonth(),mk=y+'-'+pad(m+1),dim=new Date(y,m+1,0).getDate(),fw=base.getDay();
var mx=0,best=null,worst=null;for(var d=1;d<=dim;d++){var k=mk+'-'+pad(d),a=days[k];if(!a)continue;var s=a.reduce(function(t,o){return t+o.pnl},0);mx=Math.max(mx,Math.abs(s));if(!best||s>best.s)best={k:k,s:s};if(!worst||s<worst.s)worst={k:k,s:s}}
var ms=months[mk]||{p:0,n:0,w:0};
var h='<div class=calnav><button class=g data-nav=-1>‹ 上個月</button><button class=g data-nav=0>本月</button><button class=g data-nav=1>下個月 ›</button></div>';
h+='<div class=big style=margin:4px 0>'+y+' 年 '+(m+1)+' 月　<span class='+(ms.p>=0?'long':'short')+'>'+sg(ms.p)+'U</span></div>';
h+='<div class=dim>'+DN[desk]+'｜本月 '+ms.n+' 單｜勝率 '+(ms.n?Math.round(ms.w/ms.n*100):0)+'%'+(best&&best.s>0?'｜最佳日 '+best.k.slice(8)+' 日 '+sg(best.s)+'U':'')+(worst&&worst.s<0?'｜最差日 '+worst.k.slice(8)+' 日 '+sg(worst.s)+'U':'')+'</div>';
h+='<div class=calg>'+WD.map(function(w){return '<div class=h>'+w+'</div>'}).join('');
for(var i=0;i<fw;i++)h+='<div class=h></div>';
for(var d2=1;d2<=dim;d2++){var k2=mk+'-'+pad(d2),a2=days[k2],bg='',tx='';if(a2){var s2=a2.reduce(function(t,o){return t+o.pnl},0),al=Math.min(0.6,0.15+(mx?Math.abs(s2)/mx*0.45:0));bg=' style="background:'+(s2>=0?'rgba(48,164,108,'+al+')':'rgba(255,99,105,'+al+')')+'"';tx='<b>'+sg(s2,1)+'</b>'}
h+='<div class="cc'+(sel===k2?' sel':'')+'" data-d='+k2+bg+'>'+d2+tx+'</div>'}
h+='</div>';
if(sel&&days[sel])h+='<p><b>'+sel+' 的單</b></p>'+days[sel].map(function(o){var t=new Date(o.closedAt);return '<p>'+pad(t.getHours())+':'+pad(t.getMinutes())+' · '+o.sym+' · '+(o.side==='long'?'多':'空')+' '+o.lev+'x · '+(o.sys||'舊版')+' · '+sg(o.pnl)+'U（'+(o.r!=null?o.r.toFixed(2)+'R':'')+'）</p>'}).join('');
else if(sel)h+='<p class=dim>'+sel+' 沒有已結的單。</p>';
var ks=Object.keys(months).sort().reverse();
if(ks.length)h+='<p><b>各月總結（紀錄都保留，不會刪）</b></p><table>'+ks.slice(0,24).map(function(k){var x=months[k],o2=(+k.slice(0,4)-now.getFullYear())*12+(+k.slice(5)-1-now.getMonth());return '<tr data-off='+o2+'><td>'+k+'</td><td class='+(x.p>=0?'long':'short')+'>'+sg(x.p)+'U｜'+x.n+' 單｜勝率 '+Math.round(x.w/x.n*100)+'%</td></tr>'}).join('')+'</table>';
h+='<p class=dim>日期以單子結束的日子計算。紀錄存在這支手機的瀏覽器裡，建議把 app 加到主畫面，並偶爾按下面按鈕匯出備份。</p><button class=g data-export=1>匯出全部紀錄（JSON）</button>';
$('cal-bd').innerHTML=h;$('cal-t').textContent=DN[desk]+'的盈虧月曆'}
function $(i){return document.getElementById(i)}
card.addEventListener('click',function(e){var c=e.target.closest?e.target.closest('[data-nav],[data-d],[data-off],[data-export]'):e.target;if(!c||!c.getAttribute)return;var n=c.getAttribute('data-nav'),d=c.getAttribute('data-d'),o=c.getAttribute('data-off'),ex=c.getAttribute('data-export');
if(n!=null){off=n==='0'?0:off+(+n);sel=null}
else if(d){sel=sel===d?null:d}
else if(o!=null){off=+o;sel=null}
else if(ex){var blob=new Blob([JSON.stringify({exported:new Date().toISOString(),paper:load(),desk:JSON.parse(localStorage.getItem('desk_v1')||'null')},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='trade-records-'+dkey(Date.now())+'.json';a.click();return}
else return;
last='';render()});
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
setInterval(function(){var raw=localStorage.getItem(KEY)||'',sig=raw.length+'|'+window.MODE;if(sig!==last){last=sig;render();if(raw.length>2)try{localStorage.setItem(KEY+'_bak',raw)}catch(e){}}},1500);
render();
})();
