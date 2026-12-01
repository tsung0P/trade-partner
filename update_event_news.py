from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from email.utils import parsedate_to_datetime
from urllib.request import Request, urlopen
from urllib.parse import urlencode
import json, re, subprocess, time, os
import xml.etree.ElementTree as ET
NOISE=' -娛樂 -八卦 -明星 -藝人 -體育 -球賽'
def evaluate(expr):
    code='const vm=require("vm");console.log(JSON.stringify(vm.runInNewContext('+json.dumps('('+expr+')')+','+json.dumps(dict(NOISE=NOISE))+',{timeout:1000})));'
    return json.loads(subprocess.check_output(['node','-e',code],text=True))
def definitions():
    hub=Path('hub.html').read_text()
    m=re.search(r'const TOPICS=(\[.*?\]);',hub,re.S)
    assert m, 'Missing original topic definitions'
    topics=evaluate(m[1])
    assert 14 <= len(topics) <= 60
    js=Path('headline.js').read_text()
    cyber=re.search(r"TOPICS\.push\((\{n:'資安股',q:.*?\})\);var tp",js,re.S)
    assert cyber, 'Missing cybersecurity topic'
    topics.append(evaluate(cyber[1]))
    m=re.search(r'var companies=(\[.*?\]),original=',Path('company-news.js').read_text(),re.S)
    assert m, 'Missing company topic definitions'
    companies=evaluate(m[1])
    assert len(companies)==5
    topics.extend(companies)
    assert len({t['q'] for t in topics})==len(topics)
    return topics

def parse(raw,now,hours):
    root=ET.fromstring(raw)
    if root.tag!='rss' or root.find('channel') is None:
        raise ValueError('Not RSS')
    out=[]; seen=set()
    for x in root.findall('./channel/item'):
        try:
            title=(x.findtext('title') or '').strip(); link=(x.findtext('link') or '').strip()
            ts=parsedate_to_datetime(x.findtext('pubDate') or '').timestamp()*1000
            if not title or title in seen or not link.startswith(('https://','http://')) or not now-hours*3600000<=ts<=now+600000:
                continue
            seen.add(title)
            out.append(dict(t=ts,title=re.sub(r'\s+-\s+[^-]+$','',title),link=link,src=x.findtext('source') or ''))
        except (ValueError,TypeError,OverflowError,IndexError):
            continue
    return sorted(out,key=lambda x:-x['t'])[:80]

def main():
    topics=definitions(); now=int(time.time()*1000); path=Path('event-news-data.json')
    try: old={x['query']:x for x in json.loads(path.read_text())['topics']}
    except (OSError,ValueError,KeyError,TypeError): old={}
    headlines=json.loads(Path('headlines-data.json').read_text())
    def fetch(t):
        hours=36 if t.get('k') else 168 if 'when:7d' in t['q'] else 72
        row=dict(name=t['n'],query=t['q'],keepHours=hours,attemptedAt=now)
        if t.get('k'):
            matches=[x for x in headlines['topics'] if x['key']==t['k'] and not x.get('en')]
            assert len(matches)==1, 'Missing company snapshot'
            x=matches[0]
            return dict(row,fetchedAt=x.get('fetchedAt',0),error=x.get('error',''),items=x['items'])
        q=t['q']+(' when:3d' if 'when:' not in t['q'] else '')
        url='https://news.google.com/rss/search?'+urlencode(dict(q=q,hl='zh-TW',gl='TW',ceid='TW:zh-Hant'))
        error=''
        for attempt in range(2):
            try:
                with urlopen(Request(url,headers={'User-Agent':'TradePartnerNews/1.0'}),timeout=20) as r: raw=r.read(5000001)
                if len(raw)>5000000: raise ValueError('Feed too large')
                return dict(row,fetchedAt=int(time.time()*1000),error='',items=parse(raw,now,hours))
            except Exception as e:
                error=type(e).__name__+': '+str(e)[:160]
                if attempt==0: time.sleep(1)
        prev=old.get(t['q'],{})
        items=[x for x in prev.get('items',[]) if now-hours*3600000<=x.get('t',0)<=now+600000]
        return dict(row,fetchedAt=prev.get('fetchedAt',0),error=error,items=items)
    with ThreadPoolExecutor(max_workers=4) as pool: rows=list(pool.map(fetch,topics))
    data=dict(schema=1,attemptedAt=now,topics=rows)
    tmp=path.with_suffix('.tmp'); tmp.write_text(json.dumps(data,ensure_ascii=False),encoding='utf-8'); tmp.replace(path)
    summary=dict(attemptedAt=now,sources=[dict(name=x['name'],fetchedAt=x['fetchedAt'],error=x['error'],count=len(x['items'])) for x in rows])
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f: f.write('\n## Event news RSS\n'+json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(summary,ensure_ascii=False))
if __name__=='__main__': main()
