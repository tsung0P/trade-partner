(function(){
'use strict';
var page=location.pathname.split('/').pop();
function installAssistantNavigation(){
var overlay=null,frame=null,toggle=null,mode='coach',opener=null;
function close(){if(!overlay)return;overlay.remove();overlay=null;frame=null;toggle=null;if(opener&&opener.isConnected)opener.focus();}
function switchTo(next){mode=next;frame.title=mode==='coach'?'嚴師':'同事';frame.src=mode+'.html';toggle.textContent=mode==='coach'?'Partner':'Coach';toggle.style.background=mode==='coach'?'#1f7a52':'#2b6cff';}
function open(target){if(overlay)return;opener=target;overlay=document.createElement('section');overlay.id='assistant-navigation-overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','嚴師與同事');overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;background:#0f1115;color:#e8eaed;';var bar=document.createElement('div');bar.style.cssText='display:flex;justify-content:space-between;align-items:center;flex:0 0 auto;padding:calc(env(safe-area-inset-top) + 10px) 16px 10px;background:#0f1115;';var back=document.createElement('button');back.type='button';back.textContent='‹ 返回';back.style.cssText='border:0;background:transparent;color:#38bdf8;font-size:15px;padding:10px 0;';back.onclick=close;toggle=document.createElement('button');toggle.type='button';toggle.style.cssText='border:0;border-radius:10px;color:white;font-size:15px;padding:10px 16px;';toggle.onclick=function(){switchTo(mode==='coach'?'partner':'coach');};bar.appendChild(back);bar.appendChild(toggle);frame=document.createElement('iframe');frame.style.cssText='display:block;width:100%;height:100%;min-height:0;flex:1 1 0;border:0;background:#0f1115;';overlay.appendChild(bar);overlay.appendChild(frame);document.body.appendChild(overlay);switchTo('coach');back.focus();}
document.addEventListener('click',function(e){var target=e.target instanceof Element?e.target:null;if(!target||overlay)return;var robot=target.closest('#aiw');if(!robot)return;e.preventDefault();e.stopImmediatePropagation();open(target.closest('button,a,[tabindex]')||robot);},true);
document.addEventListener('keydown',function(e){if(!overlay)return;if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Tab'){var controls=overlay.querySelectorAll('button'),first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();frame.focus();}}});
}
function start(){
if(page==='hub.html'){
installAssistantNavigation();
var style=document.createElement('style');style.textContent='#t2>div:not(#isw){flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch}';document.head.appendChild(style);return;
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
