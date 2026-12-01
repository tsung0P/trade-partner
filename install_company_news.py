from pathlib import Path
import json, re, subprocess
COMPANIES = [{'k': 'blackrock', 'n': '貝萊德', 'c': '#60a5fa', 'w': '2d', 'q': '(貝萊德 OR BlackRock)'}, {'k': 'goldman', 'n': '高盛集團', 'c': '#93c5fd', 'w': '2d', 'q': '(高盛 OR "Goldman Sachs")'}, {'k': 'nvidia', 'n': '輝達', 'c': '#a3e635', 'w': '2d', 'q': '(輝達 OR NVIDIA OR NVDA)'}, {'k': 'spacex', 'n': 'SpaceX', 'c': '#c4b5fd', 'w': '2d', 'q': 'SpaceX'}, {'k': 'tesla', 'n': 'Tesla／TSLA', 'c': '#f87171', 'w': '2d', 'q': '(特斯拉 OR Tesla OR TSLA)'}]

def main():
    p = Path('headline.js'); text = p.read_text()
    if "CK='hl_cache_news32'" in text:
        return
    assert subprocess.check_output(['git','hash-object','headline.js'],text=True).strip() == '094a7971637f95736192b2f7c23851f56102b8a4', 'Headline changed; review first'
    assert "CK='hl_cache_news31'" in text
    top = re.search(r'var TOP=(\[.*?\]);',text,re.S)
    assert top
    entries = [dict(t,q=t['q']+' -娛樂 -八卦 -明星 -藝人 -體育 -球賽') for t in COMPANIES]
    replacement = top.group(1).rstrip()[:-1]+','+','.join(json.dumps(t,ensure_ascii=False) for t in entries)+']'
    text = text[:top.start(1)]+replacement+text[top.end(1):]
    ft = re.search(r'var FT=(\[.*?\]);',text,re.S)
    assert ft
    replacement = ft.group(1).rstrip()[:-1]+','+','.join(json.dumps([t['k'],t['n']],ensure_ascii=False) for t in COMPANIES)+']'
    text = text[:ft.start(1)]+replacement+text[ft.end(1):]
    assert text.count('return out.slice(0,80)') == 1
    text = text.replace('return out.slice(0,80)','return out.slice(0,1040)',1)
    assert text.count('var key=x.title.toLowerCase()') == 1
    text = text.replace('var key=x.title.toLowerCase()',"var key=x.k+':'+x.title.toLowerCase()",1)
    text = text.replace("CK='hl_cache_news31'","CK='hl_cache_news32'",1)
    text = text.replace('新聞修復版 31','新聞版 32',1)
    text = text.replace('加密貨幣、股市能源）。來源','加密貨幣、股市能源、貝萊德、高盛集團、輝達、SpaceX、Tesla）。來源',1)
    e=Path('events.js'); events=e.read_text()
    assert events.count('headline.js?v=news31') == 1
    events=events.replace('headline.js?v=news31','headline.js?v=news32',1)
    h=Path('hub.html'); hub=h.read_text()
    assert re.search(r'(?:async\s+)?function\s+loadNews\s*\(',hub), 'Unexpected general news function'
    assert hub.count('events.js?v=news31') == 1 and hub.count("var APPV='31'") == 1
    assert hub.count('</body>') == 1 and Path('version.txt').read_text().strip() == '31'
    hub=hub.replace('events.js?v=news31','events.js?v=news32',1).replace("var APPV='31'","var APPV='32'",1)
    hub=hub.replace('</body>','<script src="company-news.js?v=32"></script></body>',1)
    b=Path('update_headlines.py'); backend=b.read_text()
    assert backend.count('assert len(topics) == 8') == 1
    backend=backend.replace('assert len(topics) == 8','assert len(topics) == 13',1)
    old=Path('install_news_fix.py'); oldtext=old.read_text()
    needle='if "CK=\'hl_cache_news31\'" in text:'
    assert oldtext.count(needle) == 1
    oldtext=oldtext.replace(needle,'if "CK=\'hl_cache_news31\'" in text or "CK=\'hl_cache_news32\'" in text:',1)
    for path,content in [(p,text),(e,events),(h,hub),(b,backend),(old,oldtext)]:
        path.write_text(content)
    Path('version.txt').write_text('32\n')
    for path in ('headline.js','events.js','company-news.js'):
        subprocess.run(['node','--check',path],check=True)
    code='const vm=require("vm");let s=require("fs").readFileSync("headline.js","utf8");let a=s.match(/var TOP=(\[.*?\]);/s)[1];let b=s.match(/var FT=(\[.*?\]);/s)[1];console.log(JSON.stringify({top:vm.runInNewContext(a,{NOISE:""}).length,filters:vm.runInNewContext(b).length}));'
    result=json.loads(subprocess.check_output(['node','-e',code],text=True))
    assert result == dict(top=13,filters=12), result
    print('Installed five company categories in both news areas; version 32')
if __name__ == '__main__':
    main()
