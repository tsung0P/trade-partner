import json,re,os,urllib.request,urllib.parse,datetime as dt
import xml.etree.ElementTree as ET
from zoneinfo import ZoneInfo

TPE=ZoneInfo('Asia/Taipei')
FF=['https://nfs.faireconomy.media/ff_calendar_thisweek.json','https://nfs.faireconomy.media/ff_calendar_nextweek.json']
UA={'User-Agent':'Mozilla/5.0 (trade-partner events bot)'}

def get(u,timeout=30):
    req=urllib.request.Request(u,headers=UA)
    return urllib.request.urlopen(req,timeout=timeout).read().decode('utf-8','replace')

ZH={
'Non-Farm Employment Change':'非農就業人數','Unemployment Rate':'失業率','Average Hourly Earnings m/m':'平均時薪月率',
'CPI m/m':'CPI 月率','CPI y/y':'CPI 年率','Core CPI m/m':'核心 CPI 月率','Core CPI y/y':'核心 CPI 年率',
'PPI m/m':'PPI 月率','Core PPI m/m':'核心 PPI 月率','Core PCE Price Index m/m':'核心 PCE 物價月率',
'Federal Funds Rate':'聯邦基金利率（利率決議）','FOMC Statement':'FOMC 聲明','FOMC Press Conference':'FOMC 記者會',
'FOMC Meeting Minutes':'FOMC 會議紀要','FOMC Economic Projections':'FOMC 經濟預測摘要','Beige Book':'褐皮書',
'Prelim GDP q/q':'GDP 季率初值','Advance GDP q/q':'GDP 季率首值','Final GDP q/q':'GDP 季率終值',
'Unemployment Claims':'初請失業金人數','ISM Manufacturing PMI':'ISM 製造業 PMI','ISM Services PMI':'ISM 服務業 PMI',
'JOLTS Job Openings':'JOLTS 職位空缺','ADP Non-Farm Employment Change':'ADP 就業人數','Retail Sales m/m':'零售銷售月率',
'Prelim UoM Consumer Sentiment':'密大消費者信心初值','CB Consumer Confidence':'諮商會消費者信心','Crude Oil Inventories':'EIA 原油庫存',
'Natural Gas Storage':'天然氣庫存','Bank Holiday':'休市','Main Refinancing Rate':'歐洲央行利率決議','ECB Press Conference':'歐洲央行記者會',
'BOJ Policy Rate':'日銀利率決議','BOJ Press Conference':'日銀記者會','Official Bank Rate':'英國央行利率決議','Core Retail Sales m/m':'核心零售銷售月率',
'Core Durable Goods Orders m/m':'核心耐久財訂單月率','Durable Goods Orders m/m':'耐久財訂單月率','Personal Income m/m':'個人所得月率','Personal Spending m/m':'個人支出月率',
}
RULES=[
(r'^FOMC Member (.+) Speaks$',r'FOMC 委員 \1 講話'),
(r'^(Fed Chair .+) Speaks$',r'\1 講話'),
(r'^(.+) Speaks$',r'\1 講話'),
(r'^Flash Manufacturing PMI$','製造業 PMI 初值'),(r'^Flash Services PMI$','服務業 PMI 初值'),
(r'^Final Manufacturing PMI$','製造業 PMI 終值'),(r'^Final Services PMI$','服務業 PMI 終值'),
(r'^(.*)CPI Flash Estimate y/y$',r'\1CPI 年率初值'),
]
LOW_USD=re.compile(r'FOMC|Fed |Powell|Beige|Minutes|Unemployment Claims|Crude Oil|Treasury',re.I)

def zh(t):
    if t in ZH:
        return ZH[t]
    for pat,rep in RULES:
        if re.match(pat,t):
            return re.sub(pat,rep,t)
    return t

def keep(e):
    imp=e.get('impact');c=e.get('country','')
    if imp in ('High','Medium'):
        return True
    if imp=='Holiday':
        return c in ('USD','JPY','CNY','EUR','GBP')
    return c=='USD' and imp=='Low' and bool(LOW_USD.search(e.get('title','')))

def convert(raw):
    out=[]
    for e in raw:
        if not keep(e):
            continue
        try:
            d=dt.datetime.fromisoformat(e['date']).astimezone(TPE)
        except Exception:
            continue
        out.append({'t':d.isoformat(timespec='minutes'),'c':e.get('country',''),'i':e.get('impact',''),
                    'n':zh(e.get('title','')),'en':e.get('title',''),'f':e.get('forecast',''),'p':e.get('previous','')})
    return out

def news():
    q='(聽證會 OR 股東大會 OR 就職 OR 上任 OR 峰會 OR 制裁 OR 關稅) (美國 OR 川普 OR 輝達 OR 特斯拉 OR 加密 OR 聯準會 OR 台灣) when:7d'
    url='https://news.google.com/rss/search?q='+urllib.parse.quote(q)+'&hl=zh-TW&gl=TW&ceid=TW:zh-Hant'
    root=ET.fromstring(get(url))
    items=[]
    for it in root.iter('item'):
        title=(it.findtext('title') or '').strip()
        src=''
        if ' - ' in title:
            title,src=title.rsplit(' - ',1)
        items.append({'title':title,'src':src,'link':it.findtext('link') or '','pub':it.findtext('pubDate') or ''})
        if len(items)>=12:
            break
    return items

def main():
    now=dt.datetime.now(TPE)
    events=[];ok=[]
    for u in FF:
        try:
            events+=convert(json.loads(get(u)));ok.append(u.rsplit('_',1)[-1])
        except Exception as ex:
            print('fail',u,ex)
    seen=set();uniq=[]
    for e in sorted(events,key=lambda x:x['t']):
        k=(e['t'],e['c'],e['en'])
        if k in seen:
            continue
        seen.add(k);uniq.append(e)
    lo=(now-dt.timedelta(hours=36)).isoformat();hi=(now+dt.timedelta(days=21)).isoformat()
    uniq=[e for e in uniq if lo<=e['t']<=hi]
    try:
        nw=news()
    except Exception as ex:
        print('news fail',ex);nw=[]
    prev={}
    if os.path.exists('events.json'):
        try:
            prev=json.load(open('events.json',encoding='utf-8'))
        except Exception:
            prev={}
    if not ok and prev.get('events'):
        uniq=prev['events']
    out={'updated':now.isoformat(timespec='minutes'),'ff':ok,'events':uniq,'news':nw or prev.get('news',[])}
    json.dump(out,open('events.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    print('events',len(uniq),'ff',ok,'news',len(out['news']))

if __name__=='__main__':
    main()
