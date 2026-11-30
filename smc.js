(function(W){
function f(p){return p>=1000?p.toFixed(1):p>=10?p.toFixed(2):p.toFixed(4)}
function cl(x,a,b){return Math.max(a,Math.min(b,x))}
function atr(c,n){n=n||14;var s=0,k=0;for(var i=Math.max(1,c.length-n);i<c.length;i++){s+=Math.max(c[i].h-c[i].l,Math.abs(c[i].h-c[i-1].c),Math.abs(c[i].l-c[i-1].c));k++}return k?s/k:0}
function pivots(c,n){var r=[];for(var i=n;i<c.length-n;i++){var h=true,l=true;for(var j=1;j<=n;j++){if(c[i].h<=c[i-j].h||c[i].h<c[i+j].h)h=false;if(c[i].l>=c[i-j].l||c[i].l>c[i+j].l)l=false}if(h)r.push({i:i,p:c[i].h,t:'H',ok:i+n});if(l)r.push({i:i,p:c[i].l,t:'L',ok:i+n})}return r}
function structure(c,n){var pv=pivots(c,n),pi=0,H=null,L=null,tr=0,ev=[];
for(var i=0;i<c.length;i++){
while(pi<pv.length&&pv[pi].ok<=i){var p=pv[pi++];if(p.t==='H')H={i:p.i,p:p.p,br:false};else L={i:p.i,p:p.p,br:false}}
if(H&&!H.br&&c[i].c>H.p){H.br=true;ev.push({i:i,dir:1,type:tr===-1?'CHoCH':'BOS',lv:H.p,from:H.i,Hi:H.i,Li:L?L.i:0});tr=1}
if(L&&!L.br&&c[i].c<L.p){L.br=true;ev.push({i:i,dir:-1,type:tr===1?'CHoCH':'BOS',lv:L.p,from:L.i,Hi:H?H.i:0,Li:L.i});tr=-1}}
return {pv:pv,ev:ev,trend:tr}}
function obs(c,S){var out=[];S.ev.forEach(function(e){var up=e.dir===1,s=up?e.Li:e.Hi,m=s,k,j;if(s==null||s>=e.i)return;
for(j=s;j<=e.i;j++){if(up?c[j].l<c[m].l:c[j].h>c[m].h)m=j}
k=m;while(k+1<e.i&&(up?c[k+1].c<c[k+1].o:c[k+1].c>c[k+1].o))k++;
if(up?c[k].c>=c[k].o:c[k].c<=c[k].o){k=-1;for(j=m;j>=s;j--){if(up?c[j].c<c[j].o:c[j].c>c[j].o){k=j;break}}}
if(k<0)return;
var o={i:k,dir:e.dir,top:c[k].h,bot:c[k].l,type:'OB',ev:e.type,touched:false,broken:false};
for(var q=e.i+1;q<c.length;q++){if(up){if(c[q].c<o.bot){o.broken=true;break}if(c[q].l<=o.top)o.touched=true}else{if(c[q].c>o.top){o.broken=true;break}if(c[q].h>=o.bot)o.touched=true}}
out.push(o)});return out}
function fvgs(c,ms){var o=[],i,j;for(i=2;i<c.length;i++){var a=c[i-2],b=c[i];
if(b.l>a.h&&b.l-a.h>=ms)o.push({i:i-1,dir:1,top:b.l,bot:a.h,type:'FVG'});
else if(b.h<a.l&&a.l-b.h>=ms)o.push({i:i-1,dir:-1,top:a.l,bot:b.h,type:'FVG'})}
o.forEach(function(g){g.touched=false;g.filled=false;for(j=g.i+2;j<c.length;j++){if(g.dir===1){if(c[j].l<=g.top)g.touched=true;if(c[j].l<=g.bot){g.filled=true;break}}else{if(c[j].h>=g.bot)g.touched=true;if(c[j].h>=g.top){g.filled=true;break}}}});return o}
function levels(pv,price){var cl2=[];pv.slice(-24).forEach(function(q){var x=cl2.filter(function(y){return Math.abs(y.p-q.p)/q.p<0.003})[0];if(x){x.p=(x.p*x.n+q.p)/(x.n+1);x.n++}else cl2.push({p:q.p,n:1})});
return cl2.filter(function(x){return x.n>=2}).sort(function(a,b){return Math.abs(a.p-price)-Math.abs(b.p-price)}).slice(0,4)}
function fib(S,up){var pv=S.pv,a=null,b=null,k;
if(up===undefined){a=pv[pv.length-1];if(!a)return null;for(k=pv.length-2;k>=0;k--)if(pv[k].t!==a.t){b=pv[k];break}if(!b)return null;up=a.t==='H'}
else{var t1=up?'H':'L',t2=up?'L':'H';for(k=pv.length-1;k>=0;k--){if(pv[k].t===t1){a=pv[k];break}}if(!a)return null;for(k=pv.length-1;k>=0;k--){if(pv[k].t===t2&&pv[k].i<a.i){b=pv[k];break}}if(!b)return null}
var hi=up?a.p:b.p,lo=up?b.p:a.p,r=hi-lo;if(r<=0)return null;
function at(x){return up?hi-x*r:lo+x*r}
return {up:up,hi:hi,lo:lo,i1:Math.min(a.i,b.i),i2:Math.max(a.i,b.i),lv:[0,0.5,0.618,0.705,0.786,1].map(function(x){return {r:x,p:at(x)}}),ote:[at(0.618),at(0.786)],at:at}}
function pats(c,from){var o=[];for(var i=Math.max(1,from);i<c.length;i++){var x=c[i],p=c[i-1],b=Math.abs(x.c-x.o),rg=x.h-x.l||1e-9,up=x.h-Math.max(x.o,x.c),lw=Math.min(x.o,x.c)-x.l;
if(b<=rg*0.1)o.push({i:i,n:'十字',d:0});
else if(lw>=2*b&&up<=b*0.5)o.push({i:i,n:'錘子',d:1});
else if(up>=2*b&&lw<=b*0.5)o.push({i:i,n:'流星',d:-1});
if(p.c<p.o&&x.c>x.o&&x.c>=p.o&&x.o<=p.c)o.push({i:i,n:'多頭吞噬',d:1});
if(p.c>p.o&&x.c<x.o&&x.c<=p.o&&x.o>=p.c)o.push({i:i,n:'空頭吞噬',d:-1})}return o}
function analyze(c,n){n=n||3;var S=structure(c,n),a=atr(c),px=c[c.length-1].c;
return {c:c,S:S,atr:a,price:px,trend:S.trend,ob:obs(c,S).filter(function(x){return !x.broken}).slice(-5),fvg:fvgs(c,a*0.25).filter(function(g){return !g.filled}).slice(-6),lv:levels(S.pv,px),fib:fib(S),pat:pats(c,c.length-40)}}
function nearZone(zs,px,d,wide){var best=null,bd=1e18;zs.forEach(function(z){var w=wide?0.01:0.004,near=d===1?(px<=z.top*(1+w)&&px>=z.bot*0.998):(px>=z.bot*(1-w)&&px<=z.top*1.002);if(!near)return;var dist=Math.abs(px-(z.top+z.bot)/2);if(dist<bd){bd=dist;best=z}});return best}
function sigShort(D){var A4=analyze(D.h4,3),A1=analyze(D.h1,3),A15=analyze(D.m15,2),d=A4.trend,px=D.px||A15.price,i;
if(!d)return {note:'4 小時結構還不明確，短線同事先觀望'};
var zs=[];[[A1,'1h'],[A4,'4h']].forEach(function(x){x[0].ob.concat(x[0].fvg).forEach(function(z){if(z.dir===d)zs.push(Object.assign({},z,{tf:x[1]}))})});
var z=nearZone(zs,px,d,false);
if(!z)return {note:'4 小時偏'+(d===1?'多':'空')+'，但價格附近沒有同向的 OB／FVG'};
var cf=[];
A15.pat.forEach(function(p){if(p.i>=A15.c.length-4&&p.d===d)cf.push('15m '+p.n)});
A1.pat.forEach(function(p){if(p.i>=A1.c.length-2&&p.d===d)cf.push('1h '+p.n)});
A1.lv.forEach(function(l){if(l.p>=z.bot*0.998&&l.p<=z.top*1.002)cf.push('壓力支撐 '+f(l.p))});
var fb=fib(A4.S,d===1);if(fb){var mid=(z.top+z.bot)/2;if(mid>=Math.min(fb.ote[0],fb.ote[1])&&mid<=Math.max(fb.ote[0],fb.ote[1]))cf.push('斐波 OTE 重疊')}
if(!cf.length)return {note:'已在 '+z.tf+' '+z.type+' 附近，但還沒有 K 線型態或其他共振，繼續等'};
var side=d===1?'long':'short',entry,sl,tp,risk,cands;
if(d===1){entry=Math.min(px,z.top);sl=z.bot-0.15*A1.atr;risk=entry-sl;cands=A4.S.pv.filter(function(p){return p.t==='H'&&p.p>entry+1.5*risk}).map(function(p){return p.p}).sort(function(a,b){return a-b});tp=cands.length?cands[0]:entry+2*risk}
else{entry=Math.max(px,z.bot);sl=z.top+0.15*A1.atr;risk=sl-entry;cands=A4.S.pv.filter(function(p){return p.t==='L'&&p.p<entry-1.5*risk}).map(function(p){return p.p}).sort(function(a,b){return b-a});tp=cands.length?cands[0]:entry-2*risk}
var pct=risk/entry;if(pct<0.0015||pct>0.03)return {note:'有訊號但止損距離 '+(pct*100).toFixed(2)+'% 不合適（太近或太遠），跳過'};
return {sig:{side:side,entry:entry,sl:sl,tp:tp,lev:cl(Math.floor(0.10/pct),3,20),zone:z,cf:cf,bias:'4h '+(d===1?'多頭':'空頭')+'結構',key:z.tf+z.type+z.i},note:'有訊號：'+z.tf+' '+z.type+'＋'+cf.join('、')}}
function sigLong(D){var Aw=analyze(D.w1,2),Ad=analyze(D.d1,3),A4=analyze(D.h4,3),d=Aw.trend,px=D.px||A4.price;
if(!d)return {note:'週線結構不明（牛熊未定），長線同事不開單'};
var bias='週線'+(d===1?'牛市：只做多':'熊市：只做空');
var fb=fib(Ad.S,d===1);if(!fb)return {note:bias+'；日線找不到順勢的推動波段'};
var r=fb.hi-fb.lo;if(r/px<0.03)return {note:bias+'；日線波段太小，不值得做'};
var p5=fb.at(0.5),p786=fb.at(0.786),zl=Math.min(p5,p786),zh=Math.max(p5,p786),tol=0.3*Ad.atr;
if(px<zl-tol||px>zh+tol)return {note:bias+'；價格還沒進入 0.5–0.786 回檔區（'+f(zl)+'–'+f(zh)+'）'};
var zs=[];A4.ob.concat(A4.fvg).forEach(function(z){if(z.dir===d&&z.top>=zl-tol&&z.bot<=zh+tol)zs.push(Object.assign({},z,{tf:'4h'}))});
var z=nearZone(zs,px,d,true);
if(!z)return {note:bias+'；價格在回檔區，但 4 小時沒有同向且重疊的 OB／FVG'};
var side=d===1?'long':'short',entry,sl,tp,risk;
if(d===1){entry=Math.min(px,z.top);sl=Math.min(z.bot,p786)-0.4*A4.atr;risk=entry-sl;tp=Math.max(fb.hi,entry+2*risk)}
else{entry=Math.max(px,z.bot);sl=Math.max(z.top,p786)+0.4*A4.atr;risk=sl-entry;tp=Math.min(fb.lo,entry-2*risk)}
var pct=risk/entry;if(pct<0.005||pct>0.08)return {note:bias+'；止損距離 '+(pct*100).toFixed(2)+'% 不合適，跳過'};
return {sig:{side:side,entry:entry,sl:sl,tp:tp,lev:cl(Math.floor(0.15/pct),2,8),zone:z,cf:[bias,'日線斐波 0.5–0.786 回檔區','4h '+z.type+' 重疊'],bias:bias,key:'L'+z.type+z.i+fb.i2},note:'有訊號：'+bias+'，回檔區內有 4h '+z.type}}
function explain(A,tf){var L=[],px=A.price,e=A.S.ev[A.S.ev.length-1],i;
L.push('結構（'+tf+'）：'+(A.trend===1?'多頭，高低點墊高':A.trend===-1?'空頭，高低點壓低':'不明確')+(e?'；最近 '+(e.dir===1?'看漲 ':'看跌 ')+e.type+'，突破 '+f(e.lv):''));
A.ob.slice(-3).forEach(function(o){L.push((o.dir===1?'看漲':'看跌')+' OB：'+f(o.bot)+'–'+f(o.top)+(o.touched?'（已回測過）':'（尚未回測）')+(px>=o.bot&&px<=o.top?'，現價在區內':''))});
A.fvg.slice(-3).forEach(function(g){L.push((g.dir===1?'看漲':'看跌')+' FVG：'+f(g.bot)+'–'+f(g.top)+(g.touched?'（已補一部分）':'（尚未補）'))});
if(A.fib){var pos=(px-A.fib.lo)/(A.fib.hi-A.fib.lo);L.push('斐波：波段 '+f(A.fib.lo)+' ↔ '+f(A.fib.hi)+'，現價在'+(pos>=0.5?'溢價區':'折價區')+'（'+(pos*100).toFixed(0)+'%），OTE '+f(Math.min(A.fib.ote[0],A.fib.ote[1]))+'–'+f(Math.max(A.fib.ote[0],A.fib.ote[1])))}
var ps=A.pat.filter(function(p){return p.i>=A.c.length-6});if(ps.length)L.push('近期 K 線型態：'+ps.map(function(p){return p.n+(p.d===1?'(偏多)':p.d===-1?'(偏空)':'')}).join('、'));
if(A.lv.length)L.push('壓力支撐：'+A.lv.map(function(l){return f(l.p)+'×'+l.n}).join('、'));
return L}
function overlay(A){var c=A.c,it=[],mk=[],T=function(i){return c[Math.max(0,Math.min(c.length-1,i))].time};
A.ob.forEach(function(o){it.push({k:'box',t1:T(o.i),t2:null,p1:o.top,p2:o.bot,col:o.dir===1?'rgba(48,164,108,0.25)':'rgba(255,99,105,0.25)',txt:'OB'+(o.touched?'·已碰':'')})});
A.fvg.forEach(function(g){it.push({k:'box',t1:T(g.i),t2:null,p1:g.top,p2:g.bot,col:g.dir===1?'rgba(77,163,255,0.22)':'rgba(255,176,32,0.22)',txt:'FVG'+(g.touched?'·補中':'')})});
A.lv.forEach(function(l){it.push({k:'line',t1:T(0),t2:null,p:l.p,col:'#8b93a1',dash:true,txt:'S/R×'+l.n})});
A.S.ev.slice(-6).forEach(function(e){it.push({k:'line',t1:T(e.from),t2:T(e.i),p:e.lv,col:e.dir===1?'#30a46c':'#ff6369',dash:false,txt:e.type})});
if(A.fib){var fb=A.fib;it.push({k:'box',t1:T(fb.i1),t2:null,p1:fb.ote[0],p2:fb.ote[1],col:'rgba(245,197,66,0.18)',txt:'OTE'});fb.lv.forEach(function(v){it.push({k:'line',t1:T(fb.i1),t2:null,p:v.p,col:'rgba(245,197,66,0.8)',dash:true,txt:'Fib '+v.r})})}
var lh=null,ll=null;A.S.pv.slice(-12).forEach(function(p){var tx;if(p.t==='H'){tx=lh==null?'H':(p.p>lh?'HH':'LH');lh=p.p;mk.push({time:T(p.i),position:'aboveBar',color:'#8b93a1',shape:'circle',size:0.5,text:tx})}else{tx=ll==null?'L':(p.p<ll?'LL':'HL');ll=p.p;mk.push({time:T(p.i),position:'belowBar',color:'#8b93a1',shape:'circle',size:0.5,text:tx})}});
A.pat.filter(function(p){return p.i>=A.c.length-25}).forEach(function(p){mk.push({time:T(p.i),position:p.d===-1?'aboveBar':'belowBar',color:p.d===1?'#30a46c':p.d===-1?'#ff6369':'#f5c542',shape:p.d===1?'arrowUp':p.d===-1?'arrowDown':'circle',text:p.n})});
return {items:it,markers:mk}}
function Prim(){this.items=[];this.p=null}
Prim.prototype.attached=function(p){this.p=p};
Prim.prototype.detached=function(){this.p=null};
Prim.prototype.updateAllViews=function(){};
Prim.prototype.set=function(a){this.items=a;if(this.p)this.p.requestUpdate()};
Prim.prototype.paneViews=function(){var s=this;return [{zOrder:function(){return 'bottom'},renderer:function(){return {draw:function(t){s.draw(t)}}}}]};
Prim.prototype.draw=function(target){var p=this.p,its=this.items;if(!p)return;var ts=p.chart.timeScale(),sr=p.series;
target.useMediaCoordinateSpace(function(sc){var x=sc.context,w=sc.mediaSize.width;x.font='11px sans-serif';
its.forEach(function(o){var x1=ts.timeToCoordinate(o.t1),x2=o.t2==null?w:ts.timeToCoordinate(o.t2);if(x1==null)x1=0;if(x2==null)x2=w;
if(o.k==='box'){var y1=sr.priceToCoordinate(o.p1),y2=sr.priceToCoordinate(o.p2);if(y1==null||y2==null)return;x.fillStyle=o.col;x.fillRect(x1,Math.min(y1,y2),Math.max(2,x2-x1),Math.abs(y2-y1)||1);x.fillStyle='#cbd5e1';x.fillText(o.txt,Math.max(x1,0)+3,Math.min(y1,y2)+11)}
else{var y=sr.priceToCoordinate(o.p);if(y==null)return;x.strokeStyle=o.col;x.lineWidth=1;x.setLineDash(o.dash?[4,4]:[]);x.beginPath();x.moveTo(x1,y);x.lineTo(x2,y);x.stroke();x.setLineDash([]);x.fillStyle=o.col;x.fillText(o.txt,Math.max(x1,0)+3,y-3)}})})};
W.SMC={analyze:analyze,sigShort:sigShort,sigLong:sigLong,explain:explain,overlay:overlay,Prim:Prim,f:f};
})(window);
