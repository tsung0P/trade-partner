from pathlib import Path
import re, subprocess

HELPER = 'var NEWS_DATA=null,NEWS_FETCHED=0,NEWS_ATTEMPT=0;\nfunction fetchTopic(t){\nif(!NEWS_DATA)NEWS_DATA=new Promise(function(resolve,reject){var done=false,ctl=typeof AbortController!==\'undefined\'?new AbortController():null;var timer=setTimeout(function(){if(done)return;done=true;reject(new Error(\'站內新聞檔逾時（15 秒）\'));if(ctl)ctl.abort()},15000);var opts={cache:\'no-store\'};if(ctl)opts.signal=ctl.signal;fetch(\'headlines-data.json?check=\'+Date.now(),opts).then(function(r){if(!r.ok)throw new Error(\'站內新聞檔 HTTP \'+r.status);return r.json()}).then(function(d){if(d.schema!==1||!Array.isArray(d.topics)||!Number.isFinite(d.attemptedAt))throw new Error(\'站內新聞檔格式錯誤\');if(done)return;done=true;clearTimeout(timer);NEWS_ATTEMPT=d.attemptedAt;resolve(d)}).catch(function(e){if(done)return;done=true;clearTimeout(timer);reject(e)})});\nreturn NEWS_DATA.then(function(d){var row=d.topics.filter(function(x){return x.key===t.k&&!!x.en===!!t.en})[0];if(!row||!Array.isArray(row.items))throw new Error(\'缺少分類資料\');var err=row.error?String(row.error):\'\';if(!row.fetchedAt||Date.now()-row.fetchedAt>1800000)err=(err?err+\'；\':\'\')+\'伺服器此分類超過 30 分鐘未成功抓取\';var items=row.items.filter(function(x){return x&&Number.isFinite(x.t)&&typeof x.title===\'string\'&&typeof x.link===\'string\'&&/^https?:\\/\\//i.test(x.link)});if(items.length)NEWS_FETCHED=Math.max(NEWS_FETCHED,Number(row.fetchedAt)||0);return {items:items,error:err?t.n+(t.en?\'（英文）\':\'（中文）\')+\'：\'+err:null}}).catch(function(e){return {items:[],error:t.n+\'：\'+String(e.message||e)}})}\n'
VERSION = '<script>var APPV=\'31\';document.documentElement.dataset.appVersion=APPV;fetch(\'version.txt?\'+Date.now(),{cache:\'no-store\'}).then(function(r){if(!r.ok)throw new Error(\'版本檔 HTTP \'+r.status);return r.text()}).then(function(v){v=v.trim();if(!/^\\d+$/.test(v))throw new Error(\'版本檔格式錯誤\');if(Number(v)<=Number(APPV))return;var key=\'update_retry_\'+APPV+\'_\'+v,n=Number(sessionStorage.getItem(key)||0);if(n>=2)throw new Error(\'版本更新後仍載入舊頁面，請關閉此頁後重開\');sessionStorage.setItem(key,String(n+1));location.replace(\'hub.html?v=\'+encodeURIComponent(v)+\'&reload=\'+Date.now())}).catch(function(e){var box=document.createElement(\'div\');box.setAttribute(\'role\',\'status\');box.style.cssText=\'color:#fbbf24;padding:8px;font-size:12px\';box.textContent=\'版本 \'+APPV+\'：\'+e.message;var host=document.getElementById(\'t0\');if(host)host.insertBefore(box,host.firstChild)});</script>'
def main():
    p = Path('headline.js')
    text = p.read_text()
    if "CK='hl_cache_news31'" in text or "CK='hl_cache_news32'" in text:
        return
    sha = subprocess.check_output(['git','hash-object','headline.js'],text=True).strip()
    assert sha == 'ad0a18a06585bd468c45cebf9ca8fb9572315aec', 'Headline changed; review before patching'
    start, end = text.index('function fetchTopic(t)'), text.index('function merge(a)')
    text = text[:start] + HELPER + text[end:]
    assert text.count("CK='hl_cache_v1'") == 1
    text = text.replace("CK='hl_cache_v1'", "CK='hl_cache_news31'", 1)
    assert text.count('UP=Date.now();') == 1
    text = text.replace('UP=Date.now();', 'UP=NEWS_FETCHED;', 1)
    assert text.count('ATTEMPT=Date.now();') == 1
    text = text.replace('ATTEMPT=Date.now();', 'NEWS_DATA=null;NEWS_FETCHED=0;NEWS_ATTEMPT=0;ATTEMPT=Date.now();', 1)
    text = text.replace("box.textContent=STATUS+", "box.textContent='新聞修復版 31｜伺服器最後嘗試：'+stamp(NEWS_ATTEMPT)+'\\n'+STATUS+", 1)
    text = text.replace('refresh(false);setInterval', 'refresh(true);setInterval', 1)
    text = text.replace("if(+i===3)drawList()", "if(+i===3)refresh(true)", 1)
    text = text.replace("refresh(true);setInterval(function(){refresh(true)},TTL);", "document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-ATTEMPT>60000)refresh(true)});refresh(true);setInterval(function(){refresh(true)},TTL);", 1)
    e = Path('events.js'); events = e.read_text()
    old = "s.src='headline.js?v='+Math.floor(Date.now()/600000);"
    assert events.count(old) == 1, 'Unexpected headline loader'
    events = events.replace(old, "s.src='headline.js?v=news31';", 1)
    h = Path('hub.html'); hub = h.read_text()
    pattern = r"(?<![\w:-])(src\s*=\s*)(['\"])(?:\./)?events\.js(?:\?[^'\"]*)?\2"
    hub, count = re.subn(pattern, lambda m: m[1]+m[2]+'events.js?v=news31'+m[2], hub)
    assert count == 1, 'Expected one events script'
    hub, count = re.subn(r"<script>var APPV='30';fetch\(.*?</script>", lambda m: VERSION, hub, flags=re.S)
    assert count == 1 and Path('version.txt').read_text().strip() == '30', 'Unexpected app version'
    for path, content in [(p,text),(e,events),(h,hub)]:
        path.write_text(content)
    Path('version.txt').write_text('31\n')
    subprocess.run(['node','--check','headline.js'],check=True)
    subprocess.run(['node','--check','events.js'],check=True)
    scripts = re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',hub,re.S)
    for code in scripts:
        subprocess.run(['node','--check'],input=code,text=True,check=True)
    print('Installed news repair 31; syntax checks passed')
if __name__ == '__main__':
    main()
