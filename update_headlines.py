from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.request import Request, urlopen
from urllib.parse import urlencode
import xml.etree.ElementTree as ET
import subprocess, json, re, time

def parse_feed(raw, topic, now):
    root = ET.fromstring(raw)
    if root.tag != 'rss' or root.find('channel') is None:
        raise ValueError('Not an RSS channel')
    out = []
    for i in root.findall('./channel/item'):
        try:
            title = (i.findtext('title') or '').strip()
            link = (i.findtext('link') or '').strip()
            ts = parsedate_to_datetime(i.findtext('pubDate') or '').timestamp() * 1000
            if not title or not link.startswith(('https://', 'http://')) or not now-36*3600000 <= ts <= now+600000:
                continue
            out.append(dict(t=ts, title=re.sub(r'\s+-\s+[^-]+$', '', title), src=i.findtext('source') or '', link=link, k=topic['k'], n=topic['n'], c=topic['c'], en=bool(topic.get('en'))))
        except (ValueError, TypeError, OverflowError):
            continue
    return sorted(out, key=lambda x: -x['t'])[:80]

def main():
    js = Path('headline.js').read_text()
    expr = re.search(r'var TOP=(\[.*?\]);', js, re.S)
    assert expr, 'Cannot find headline topics'
    code = 'const vm=require("vm");console.log(JSON.stringify(vm.runInNewContext('+json.dumps(expr.group(1))+',{NOISE:" -娛樂 -八卦 -明星 -藝人 -體育 -球賽"},{timeout:1000})));'
    topics = json.loads(subprocess.check_output(['node', '-e', code], text=True))
    assert len(topics) == 13, 'Unexpected topic count'
    path = Path('headlines-data.json')
    try:
        old = json.loads(path.read_text()).get('topics', [])
    except (OSError, ValueError):
        old = []
    now = int(time.time()*1000)
    def fetch(pair):
        idx, t = pair
        params = dict(q=t['q']+' when:'+t['w'], hl='en-US' if t.get('en') else 'zh-TW', gl='US' if t.get('en') else 'TW', ceid='US:en' if t.get('en') else 'TW:zh-Hant')
        error = ''
        for attempt in range(2):
            try:
                req = Request('https://news.google.com/rss/search?'+urlencode(params), headers={'User-Agent':'TradePartnerNews/1.0'})
                with urlopen(req, timeout=20) as r:
                    raw = r.read(5_000_001)
                if len(raw) > 5_000_000:
                    raise ValueError('Feed too large')
                items = parse_feed(raw, t, now)
                return dict(key=t['k'], en=bool(t.get('en')), fetchedAt=int(time.time()*1000), items=items, error='')
            except Exception as e:
                error = type(e).__name__+': '+str(e)[:160]
                if attempt == 0:
                    time.sleep(1)
        prev = old[idx] if idx < len(old) and old[idx].get('key') == t['k'] and bool(old[idx].get('en')) == bool(t.get('en')) else {}
        return dict(key=t['k'], en=bool(t.get('en')), fetchedAt=prev.get('fetchedAt',0), items=[x for x in prev.get('items',[]) if now-36*3600000 <= x.get('t',0) <= now+600000], error=error)
    with ThreadPoolExecutor(max_workers=4) as pool:
        rows = list(pool.map(fetch, enumerate(topics)))
    data = dict(schema=1, attemptedAt=now, topics=rows)
    path.write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')
    print(json.dumps(dict(success=sum(not x['error'] for x in rows), failed=sum(bool(x['error']) for x in rows), items=sum(len(x['items']) for x in rows)), ensure_ascii=False))
    with open(__import__('os').environ['GITHUB_STEP_SUMMARY'], 'a') as f:
        f.write('## RSS collection\n'+json.dumps(dict(attemptedAt=now, sources=[dict(key=x['key'],en=x['en'],fetchedAt=x['fetchedAt'],error=x['error'],count=len(x['items'])) for x in rows]), ensure_ascii=False, indent=2)+'\n')

if __name__ == '__main__':
    main()
