(function(){
if(window.__acct)return;window.__acct=1;
var KEY='desk_paper_v2',START=100,MARGIN=15,DN={short:'短線同事',long:'長線同事'},RS={TP:'止盈',SL:'止損',LIQ:'被強平',MANUAL:'手動平倉',TIME:'時間到平倉'};
var $=function(i){return document.getElementById(i)},sel=null,box=null,curId='',last='';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{orders:[]}}catch(e){return {orders:[]}}}
function sg(x,d){return (x>=0?'+':'')+x.toFixed(d==null?2:d)}
function pad(n){return n<10?'0'+n:''+n}
function fp(p){return p>=1000?p.toFixed(1):p>=10?p.toFixed(2):p.toFixed(4)}
function desk(){return window.MODE==='long'?'long':'short'}
var pd=$('pdesc');
if(pd){var c0=pd.parentNode;box=document.createElement('div');box.className='card';box.id='acct-card';c0.parentNode.insertBefore(box,c0);
box.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('[data-topup]'):null;if(!b)return;var d=b.getAttribute('data-topup');
if(!window.PPX||!window.PPX.topup){alert('同事程式還沒載入完，請稍後再試');return}
if(window.confirm('確定要再給'+DN[d]+' 100U 嗎？（這是你的決定，不會自動補）')){window.PPX.topup(d);render()}})}
var tf=$('pp-tf');
if(tf){var w=document.createElement('div');w.style.cssText='margin:0 0 6px';w.innerHTML='<div class=dim style="margin-bottom:4px">選擇要看哪一單（會切到那一單的幣種）</div>';sel=document.createElement('select');sel.id='ord-sel';sel.style.cssText='width:100%';w.appendChild(sel);tf.parentNode.insertBefore(w,tf);
sel.onchange=function(){var id=this.value;curId=id;if(!id)return;var o=(load().orders||[]).filter(function(x){return x.id===id})[0];if(!o)return;
var s=$('sym');if(s&&s.value!==o.sym){s.value=o.sym;s.dispatchEvent(new Event('change',{bubbles:true}))}
var po=$('pp-ord');if(po){po.value=id;if(po.value===id)po.dispatchEvent(new Event('change'))}}}
function lab(o){var L=o.side==='long',base=o.sym+' '+(L?'多':'空')+' '+o.lev+'x';
if(o.status==='PENDING')return '⏳ '+base+' 掛單中 @'+fp(o.entry);
if(o.status==='OPEN')return '🟢 '+base+' 持倉中 @'+fp(o.entry);
var t=o.closedAt?new Date(o.closedAt):null;return '✔ '+base+' '+(RS[o.reason]||'')+' '+sg(o.pnl)+'U'+(t?'（'+(t.getMonth()+1)+'/'+t.getDate()+' '+pad(t.getHours())+':'+pad(t.getMinutes())+'）':'')}
function render(){var d=desk(),P=load(),all=(P.orders||[]).filter(function(o){return o.desk===d}),deps=(P.deposits||[]).filter(function(x){return x.desk===d}),dsum=deps.reduce(function(a,x){return a+x.amt},0);
var act=all.filter(function(o){return o.status==='PENDING'||o.status==='OPEN'}),cl=all.filter(function(o){return o.status==='CLOSED'}).sort(function(a,b){return (b.closedAt||0)-(a.closedAt||0)});
var realized=cl.reduce(function(a,o){return a+(o.pnl||0)},0),bal=START+dsum+realized,locked=act.reduce(function(a,o){return a+(o.margin||0)},0),unreal=act.reduce(function(a,o){return a+(o.status==='OPEN'?((o.last||o.entry)-o.entry)*o.qty*(o.side==='long'?1:-1):0)},0),brk=!act.length&&bal<MARGIN;
if(box)box.innerHTML='<div class=t>'+DN[d]+'的帳戶（模擬）</div><div class=big>'+bal.toFixed(2)+' U</div><table><tr><td>起始保證金</td><td>'+START+' U'+(dsum?'（你另外追加 '+dsum+' U，共 '+deps.length+' 次）':'')+'</td></tr><tr><td>已實現損益（單子結束後才更新）</td><td class='+(realized>=0?'long':'short')+'>'+sg(realized)+' U（已結 '+cl.length+' 單）</td></tr><tr><td>占用保證金（'+act.length+' 張未結）</td><td>'+locked.toFixed(2)+' U</td></tr><tr><td>可用餘額</td><td>'+(bal-locked).toFixed(2)+' U</td></tr><tr><td>含浮動盈虧的淨值</td><td class='+(unreal>=0?'long':'short')+'>'+(bal+unreal).toFixed(2)+' U（浮動 '+sg(unreal)+'）</td></tr></table>'+(brk?'<p style=color:#ff6369>💸 餘額 '+bal.toFixed(2)+'U，不夠開一張 '+MARGIN+'U 的單，這位同事已停止開單。要不要再給他 100U，由你決定（不會自動補）：</p><button class=g data-topup='+d+'>再給 '+DN[d]+' 100U</button>':'')+'<div class=dim>每位同事各自一個 '+START+'U 的帳戶，單子結束時，賺賠會加減到餘額。每單保證金 '+MARGIN+'U，槓桿 10～50 倍。</div>';
if(sel){var items=act.concat(cl.slice(0,8)),sig=d+'|'+items.map(function(o){return o.id+o.status+(o.pnl||'')}).join(',');
if(sig!==last){last=sig;var cur=curId;sel.innerHTML='<option value="">依上方幣種顯示（BTC／ETH／SOL）</option>'+items.map(function(o){return '<option value='+o.id+'>'+lab(o)+'</option>'}).join('');sel.value=items.some(function(o){return o.id===cur})?cur:'';curId=sel.value}
var s=$('sym');if(curId){var o2=items.filter(function(o){return o.id===curId})[0];if(!o2||(s&&s.value!==o2.sym)){curId='';sel.value=''}}}}
setInterval(render,1500);render();
})();
