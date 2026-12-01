(function(){
'use strict';
var page=location.pathname.split('/').pop();
function start(){
if(page==='hub.html'){
var style=document.createElement('style');style.textContent='#t2>div:not(#isw){flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch}body>nav#nav{height:32px!important;min-height:32px!important;max-height:32px!important;flex:0 0 32px!important;padding:0!important;margin:0!important}body>nav#nav>button{height:31px!important;min-height:0!important;padding:1px 0!important;gap:0!important;line-height:12px!important;justify-content:center!important}body>nav#nav>button svg{width:16px!important;height:16px!important;flex:0 0 16px!important}';document.head.appendChild(style);return;
}
if(window.self===window.top)return;
var config={'exam.html':['header','#tabs'],'prep.html':['header','#tabs'],'course.html':['header','#mods'],'systems.html':['#top','#tfs']};
var selectors=config[page];if(!selectors)return;
var body=document.body,root=document.documentElement,pinned=selectors.map(function(s){return body.querySelector(s);});
if(pinned.some(function(e){return !e;}))return;
if(document.getElementById('learning-scroll-content'))return;
var content=document.createElement('div');content.id='learning-scroll-content';
Array.from(body.children).forEach(function(e){if(pinned.indexOf(e)<0&&!/^(SCRIPT|STYLE|LINK)$/.test(e.tagName))content.appendChild(e);});
pinned.forEach(function(e){body.appendChild(e);e.classList.add('learning-pinned');});body.appendChild(content);
var css=document.createElement('style');css.textContent='html,body{height:var(--learning-frame-height,100% )!important;min-height:0!important;margin:0!important;padding:0!important;overflow:hidden!important}body{display:flex!important;flex-direction:column!important}body>.learning-pinned{position:relative!important;top:auto!important;bottom:auto!important;flex:0 0 auto!important;z-index:15;background:#0b1220;margin-top:0!important;margin-bottom:0!important}body>header.learning-pinned{padding:10px 14px 8px!important;background:#111827}body>#top.learning-pinned{padding:8px 10px 6px!important}body>#learning-scroll-content{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;padding-bottom:12px}';document.head.appendChild(css);
function size(){try{var f=window.frameElement;if(f&&f.clientHeight>0)root.style.setProperty('--learning-frame-height',f.clientHeight+'px');}catch(e){}}
size();window.addEventListener('resize',size);try{if(window.ResizeObserver&&window.frameElement)new ResizeObserver(size).observe(window.frameElement);}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
