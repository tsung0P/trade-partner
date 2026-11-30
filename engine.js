(function(W){
var LP=null,LPERR='';
function f(p){return p>=1000?p.toFixed(1):p>=10?p.toFixed(2):p.toFixed(4)}
function loadLP(){if(LP)return Promise.resolve(true);return fetch('systems.html?'+Date.now()).then(function(r){return r.text()}).then(function(t){var a=t.indexOf('function atrArr'),b=t.indexOf('const $=id=>document.getElementById(id);');if(a<0||b<a)throw new Error('format');LP=new Function(t.slice(a,b)+'\nreturn {analyze:analyze};')();return true}).catch(function(e){LPERR=String(e);return false})}
function T(c,i){return c[Math.max(0,Math.min(c.length-1,i))].time}
function bx(c,i,p1,p2,col,txt){return {k:'box',t1:T(c,i),t2:null,p1:p1,p2:p2,col:col,txt:txt}}
function ln(c,i0,i1,p,col,dash,txt){return {k:'line',t1:T(c,i0),t2:i1==null?null:T(c,i1),p:p,col:col,dash:dash,txt:txt}}
function pl(c,pts,col){return {k:'poly',pts:pts.map(function(q){return {t:T(c,q[1].i),p:q[1].p,txt:q[0]}}),col:col}}
function cpat(c,n){var o=[];for(var i=Math.max(1,c.length-n);i<c.length;i++){var x=c[i],p=c[i-1],b=Math.abs(x.c-x.o),rg=x.h-x.l||1e-9,up=x.h-Math.max(x.o,x.c),lw=Math.min(x.o,x.c)-x.l;
if(b<=rg*0.1)o.push({i:i,n:'十字',d:0});else if(lw>=2*b&&up<=b*0.5)o.push({i:i,n:'錘子',d:1});else if(up>=2*b&&lw<=b*0.5)o.push({i:i,n:'流星',d:-1});
if(p.c<p.o&&x.c>x.o&&x.c>=p.o&&x.o<=p.c)o.push({i:i,n:'多頭吞噬',d:1});
if(p.c>p.o&&x.c<x.o&&x.c<=p.o&&x.o>=p.c)o.push({i:i,n:'空頭吞噬',d:-1})}return o}
function tgt(side,entry,risk,A){var m=1.5*risk,cs=[];
if(side==='long'){(A.lq||[]).forEach(function(z){if(z.t==='EQH'&&z.p>entry+m)cs.push(z.p)});((A.sr&&A.sr.above)||[]).forEach(function(z){if(z.lo>entry+m)cs.push(z.lo)});cs.sort(function(a,b){return a-b});return cs.length?cs[0]:entry+2*risk}
(A.lq||[]).forEach(function(z){if(z.t==='EQL'&&z.p<entry-m)cs.push(z.p)});((A.sr&&A.sr.below)||[]).forEach(function(z){if(z.hi<entry-m)cs.push(z.hi)});cs.sort(function(a,b){return b-a});return cs.length?cs[0]:entry-2*risk}
function sSMC(A,c,x){var zs=[],best=null,bd=1e18;
(A.obs||[]).forEach(function(z){zs.push({k:'OB',dir:z.dir,lo:z.lo,hi:z.hi,i:z.i})});
((A.fvg&&A.fvg.bull)||[]).concat((A.fvg&&A.fvg.bear)||[]).forEach(function(z){zs.push({k:'FVG',dir:z.dir,lo:z.lo,hi:z.hi,i:z.i})});
zs.forEach(function(z){if(x.bias&&z.dir!==x.bias)return;var near=z.dir>0?(x.px<=z.hi*1.003&&x.px>=z.lo*0.998):(x.px>=z.lo*0.997&&x.px<=z.hi*1.002);if(!near)return;var d=Math.abs(x.px-(z.lo+z.hi)/2);if(d<bd){bd=d;best=z}});
if(!best)return {note:'附近沒有同向的 OB／FVG'};
var side=best.dir>0?'long':'short',entry,sl,risk;
if(best.dir>0){entry=Math.min(x.px,best.hi);sl=best.lo-0.25*A.A;risk=entry-sl}else{entry=Math.max(x.px,best.lo);sl=best.hi+0.25*A.A;risk=sl-entry}
var tp=tgt(side,entry,risk,A),it=[bx(c,best.i,best.hi,best.lo,best.dir>0?'rgba(48,164,108,0.28)':'rgba(255,99,105,0.28)',best.k)];
((A.st&&A.st.ev)||[]).slice(-1).forEach(function(e){it.push(ln(c,e.i0,e.i1,e.level,e.dir>0?'#30a46c':'#ff6369',false,e.type))});
return {s:{side:side,entry:entry,sl:sl,tp:tp,kb:best.k+best.i,zone:{lo:best.lo,hi:best.hi},why:[x.tf+' '+best.k+' '+f(best.lo)+'–'+f(best.hi),'結構'+(A.st.trend>0?'多頭':A.st.trend<0?'空頭':'未定')],ev:{tf:x.tf,items:it,markers:[]}}}}
function sFib(A,c,x){var fz=A.fib;if(!fz)return {note:'找不到可用的波段'};var a=fz[0],b=fz[1],up=b.p>a.p,size=Math.abs(b.p-a.p),dir=up?1:-1;
if(size<3*A.m)return {note:'波段太小'};if(x.bias&&dir!==x.bias)return {note:'波段方向和大方向不同'};if(b.i<c.length-200)return {note:'波段太舊'};
function P(l){return b.p-(b.p-a.p)*l}
var zlo=Math.min(P(0.5),P(0.786)),zhi=Math.max(P(0.5),P(0.786)),tol=0.15*A.A;
if(x.px<zlo-tol||x.px>zhi+tol)return {note:'價格不在 0.5–0.786 回檔區（'+f(zlo)+'–'+f(zhi)+'）'};
if(up&&x.px<a.p||!up&&x.px>a.p)return {note:'已跌破／突破波段起點'};
var side=up?'long':'short',entry=up?Math.min(x.px,P(0.5)):Math.max(x.px,P(0.5)),sl=up?a.p-0.2*A.A:a.p+0.2*A.A,risk=Math.abs(entry-sl),tp=b.p;
if(Math.abs(tp-entry)<1.5*risk)tp=P(-0.272);
var it=[pl(c,[['起',a],['終',b]],'rgba(226,232,240,.7)'),bx(c,Math.min(a.i,b.i),P(0.618),P(0.786),'rgba(245,197,66,0.2)','OTE')];
[0.5,0.618,0.786].forEach(function(l){it.push(ln(c,Math.min(a.i,b.i),null,P(l),'rgba(245,197,66,0.85)',true,'Fib '+l))});
return {s:{side:side,entry:entry,sl:sl,tp:tp,kb:'F'+a.i+'_'+b.i,zone:{lo:zlo,hi:zhi},why:[x.tf+' 斐波回檔 0.5–0.786（波段 '+f(a.p)+' → '+f(b.p)+'）'],ev:{tf:x.tf,items:it,markers:[]}}}}
function sSR(A,c,x){var zs=[];((A.sr&&A.sr.below)||[]).forEach(function(z){zs.push({z:z,d:1})});((A.sr&&A.sr.above)||[]).forEach(function(z){zs.push({z:z,d:-1})});((A.sr&&A.sr.inside)||[]).forEach(function(z){zs.push({z:z,d:1});zs.push({z:z,d:-1})});
var ps=cpat(c,3),best=null,bp=null,bd=1e18;
zs.forEach(function(q){if(x.bias&&q.d!==x.bias)return;var z=q.z;if(x.px<z.lo-0.3*A.A||x.px>z.hi+0.3*A.A)return;var pt=ps.filter(function(p){return p.d===q.d})[0];if(!pt)return;var d=Math.abs(x.px-z.p);if(d<bd){bd=d;best=q;bp=pt}});
if(!best)return {note:'價格不在支撐／壓力區，或沒有同向 K 線型態'};
var z=best.z,side=best.d>0?'long':'short',entry,sl,risk;
if(best.d>0){entry=Math.min(x.px,z.hi);sl=z.lo-0.3*A.A;risk=entry-sl}else{entry=Math.max(x.px,z.lo);sl=z.hi+0.3*A.A;risk=sl-entry}
var tp=tgt(side,entry,risk,A),it=[bx(c,Math.max(0,c.length-80),z.hi,z.lo,'rgba(250,204,21,0.2)','S/R×'+z.n)];
return {s:{side:side,entry:entry,sl:sl,tp:tp,kb:'S'+Math.round(z.p),zone:{lo:z.lo,hi:z.hi},why:[x.tf+' '+(best.d>0?'支撐':'壓力')+'區 '+f(z.lo)+'–'+f(z.hi)+'（×'+z.n+'）','K 線型態：'+bp.n],ev:{tf:x.tf,items:it,markers:[{time:T(c,bp.i),position:best.d>0?'belowBar':'aboveBar',color:best.d>0?'#30a46c':'#ff6369',shape:best.d>0?'arrowUp':'arrowDown',text:bp.n}]}}}}
function sPat(A,c,x){var out=null;
(A.pats||[]).forEach(function(p){if(out||p.bull==null)return;var d=p.bull?1:-1;if(x.bias&&d!==x.bias)return;var side=d>0?'long':'short',entry,sl,tp,height,low,high;
if(p.cat==='harm'){if(Math.abs(x.px-p.prz)>0.12*p.rng)return;entry=x.px;sl=p.inv;tp=entry+d*0.5*p.rng;
out={side:side,entry:entry,sl:sl,tp:tp,kb:p.name+p.pts[p.pts.length-1][1].i,zone:{lo:p.prz-0.06*p.rng,hi:p.prz+0.06*p.rng},why:[x.tf+' 諧波 '+p.name+'（'+p.det+'）','PRZ '+f(p.prz)],items:[pl(c,p.pts,'rgba(192,132,252,.8)'),bx(c,p.pts[p.pts.length-1][1].i,p.prz+0.06*p.rng,p.prz-0.06*p.rng,'rgba(192,132,252,0.2)','PRZ')]};return}
if(p.neck){var ys=p.pts.map(function(q){return q[1].p});low=Math.min.apply(null,ys);high=Math.max.apply(null,ys);
if(d>0){height=p.neck-low;if(!(String(p.status).indexOf('已突破')>=0)||x.px<p.neck||x.px>p.neck+1.2*A.A)return;entry=p.neck;sl=low-0.2*A.A;tp=p.neck+height}
else{height=high-p.neck;if(!(String(p.status).indexOf('已跌破')>=0)||x.px>p.neck||x.px<p.neck-1.2*A.A)return;entry=p.neck;sl=high+0.2*A.A;tp=p.neck-height}
out={side:side,entry:entry,sl:sl,tp:tp,kb:p.name+p.pts[p.pts.length-1][1].i,zone:{lo:Math.min(entry,sl),hi:Math.max(entry,sl)},why:[x.tf+' '+p.name.split(' ')[0]+'（'+p.status+'）','回測頸線 '+f(p.neck)],items:[pl(c,p.pts,'rgba(250,204,21,.8)'),ln(c,p.pts[0][1].i,null,p.neck,'rgba(250,204,21,.9)',true,'頸線')]}}});
if(!out)return {note:'沒有符合進場位置的諧波／經典型態'};
var s={side:out.side,entry:out.entry,sl:out.sl,tp:out.tp,kb:out.kb,zone:out.zone,why:out.why,ev:{tf:x.tf,items:out.items,markers:[]}};return {s:s}}
var VAR=[{id:'A',slMul:1,tp:'S',lf:0.7,mm:'ISOLATED'},{id:'B',slMul:1.3,tp:'S',lf:0.5,mm:'CROSS'},{id:'C',slMul:1,tp:'1.5',lf:0.7,mm:'ISOLATED'},{id:'D',slMul:1.3,tp:'2',lf:0.5,mm:'CROSS'}];
function expand(desk,s){var out=[],lim=desk==='short'?[0.0015,0.04]:[0.005,0.10],risk0=Math.abs(s.entry-s.sl);if(!(risk0>0))return out;var d=s.side==='long'?1:-1;
VAR.forEach(function(v){var risk=risk0*v.slMul,sl=s.entry-d*risk,tp=v.tp==='S'?s.tp:s.entry+d*risk*(v.tp==='1.5'?1.5:2),pct=risk/s.entry,rr=Math.abs(tp-s.entry)/risk;
if(pct<lim[0]||pct>lim[1])return;if(d>0&&!(tp>s.entry&&sl<s.entry))return;if(d<0&&!(tp<s.entry&&sl>s.entry))return;if(rr<1.4)return;
var lev=Math.floor(v.lf/pct);if(lev<10)return;lev=Math.min(lev,50);
var o={};for(var k in s)o[k]=s[k];o.sl=sl;o.tp=tp;o.rr=rr;o.lev=lev;o.mm=v.mm;o.v=v.id;out.push(o)});return out}
var CFG={short:{tfs:['15m','1h','4h'],bias:'4h',need:{'4h':300,'1h':300,'15m':300,'1m':2}},long:{tfs:['4h','1d'],bias:'1w',need:{'1w':150,'1d':300,'4h':300,'1m':2}}};
function evalDesk(desk,D,stats){var cfg=CFG[desk],res={notes:[],cands:[],best:null,bias:0};
if(!LP)return {note:'學習頁的分析程式還沒載入'+(LPERR?'（'+LPERR+'）':''),notes:[],cands:[]};
var Ab=LP.analyze(D[cfg.bias]);if(!Ab)return {note:'資料不足',notes:[],cands:[]};var bias=Ab.st.trend;
if(desk==='long'&&!bias)return {note:'週線結構不明（牛熊未定），長線同事不開單',notes:[],cands:[]};
res.bias=bias;var sys=[['SMC',sSMC],['斐波',sFib],['支撐壓力＋K線',sSR],['型態',sPat]];
cfg.tfs.forEach(function(tf){var c=D[tf],A=tf===cfg.bias?Ab:LP.analyze(c);if(!A)return;
sys.forEach(function(sy){var r=sy[1](A,c,{px:D.px,bias:bias,tf:tf});
if(r.s){r.s.sys=sy[0];r.s.tf=tf;r.s.bias=(desk==='long'?'週線'+(bias>0?'牛市只做多':'熊市只做空'):'4h '+(bias>0?'多頭':bias<0?'空頭':'未定'));var vs=expand(desk,r.s);if(vs.length)vs.forEach(function(s){res.cands.push(s)});else res.notes.push(tf+' '+sy[0]+'：有機會，但止損距離、風報比或槓桿（至少 10 倍）不合格')}
else res.notes.push(tf+' '+sy[0]+'：'+r.note)})});
var arms=(stats&&stats.arms)||{},tot=(stats&&stats.total)||0,cc=0.8*Math.max(0.25,1-tot/90);
res.cands.forEach(function(s){var st=arms[s.sys+'|'+s.v]||{n:0,sumR:0};s.score=(st.n?st.sumR/st.n:0)+cc/Math.sqrt(st.n+1)+0.03*s.rr});
res.cands.sort(function(a,b){return b.score-a.score});res.best=res.cands[0]||null;
res.note=res.best?'有機會：'+res.best.sys+'（'+res.best.tf+'，方案 '+res.best.v+'，'+res.best.lev+' 倍）'+res.best.why.join('；')+(res.cands.length>1?'；另有 '+(res.cands.length-1)+' 個選項，依自己的歷史成績選了這個':''):'目前沒有符合的機會';
return res}
function Prim(){this.items=[];this.p=null}
Prim.prototype.attached=function(p){this.p=p};
Prim.prototype.detached=function(){this.p=null};
Prim.prototype.updateAllViews=function(){};
Prim.prototype.set=function(a){this.items=a;if(this.p)this.p.requestUpdate()};
Prim.prototype.paneViews=function(){var s=this;return [{zOrder:function(){return 'bottom'},renderer:function(){return {draw:function(t){s.draw(t)}}}}]};
Prim.prototype.draw=function(target){var p=this.p,its=this.items;if(!p)return;var ts=p.chart.timeScale(),sr=p.series;
target.useMediaCoordinateSpace(function(sc){var x=sc.context,w=sc.mediaSize.width;x.font='11px sans-serif';
its.forEach(function(o){
if(o.k==='poly'){x.strokeStyle=o.col;x.lineWidth=1.5;x.setLineDash([]);x.beginPath();var st=false;o.pts.forEach(function(q){var X=ts.timeToCoordinate(q.t),Y=sr.priceToCoordinate(q.p);if(X==null||Y==null)return;if(!st){x.moveTo(X,Y);st=true}else x.lineTo(X,Y)});x.stroke();x.fillStyle=o.col;o.pts.forEach(function(q){var X=ts.timeToCoordinate(q.t),Y=sr.priceToCoordinate(q.p);if(X!=null&&Y!=null)x.fillText(q.txt||'',X+3,Y-4)});return}
var x1=ts.timeToCoordinate(o.t1),x2=o.t2==null?w:ts.timeToCoordinate(o.t2);if(x1==null)x1=0;if(x2==null)x2=w;
if(o.k==='box'){var y1=sr.priceToCoordinate(o.p1),y2=sr.priceToCoordinate(o.p2);if(y1==null||y2==null)return;x.fillStyle=o.col;x.fillRect(x1,Math.min(y1,y2),Math.max(2,x2-x1),Math.abs(y2-y1)||1);x.fillStyle='#cbd5e1';x.fillText(o.txt||'',Math.max(x1,0)+3,Math.min(y1,y2)+11)}
else{var y=sr.priceToCoordinate(o.p);if(y==null)return;x.strokeStyle=o.col;x.lineWidth=1;x.setLineDash(o.dash?[4,4]:[]);x.beginPath();x.moveTo(x1,y);x.lineTo(x2,y);x.stroke();x.setLineDash([]);x.fillStyle=o.col;x.fillText(o.txt||'',Math.max(x1,0)+3,y-3)}})})};
W.ENG={loadLP:loadLP,evalDesk:evalDesk,Prim:Prim,f:f,CFG:CFG,VAR:VAR,_setLP:function(x){LP=x}};
})(window);
