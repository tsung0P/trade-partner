from pathlib import Path
import re, subprocess

def main():
    p=Path('hub.html'); hub=p.read_text()
    if "var APPV='33'" in hub:
        assert 'event-news.js?v=33' in hub
        assert 'company-news.js?v=32' not in hub
        return
    assert "var APPV='32'" in hub and Path('version.txt').read_text().strip()=='32'
    assert subprocess.check_output(['git','hash-object','hub.html'],text=True).strip()=='ffa885ad52027cbcd21fce47f13d2f3cc343ab57', 'Hub changed; review first'
    hub,n=re.subn(r'async function loadNews\(t\)\{.*?(?=\nconst MK=)',lambda m:"function loadNews(t){window.__pendingEventTopic=t;document.getElementById('news').textContent='事件新聞載入中…';}\n",hub,flags=re.S)
    assert n==1, 'Unexpected old news loader'
    assert hub.count('<script src="company-news.js?v=32"></script>')==1
    hub=hub.replace('<script src="company-news.js?v=32"></script>','<script src="event-news.js?v=33"></script>',1)
    hub=hub.replace("var APPV='32'","var APPV='33'",1)
    for script in re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',hub,re.S):
        subprocess.run(['node','--check'],input=script,text=True,check=True)
    subprocess.run(['node','--check','event-news.js'],check=True)
    p.write_text(hub)
    Path('version.txt').write_text('33\n')
    print('Replaced original RSS2JSON loader for event news; app version 33')
if __name__=='__main__': main()
