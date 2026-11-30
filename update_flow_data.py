import json, os, csv, io, urllib.request, urllib.parse, datetime as dt

UA = {'User-Agent': 'Mozilla/5.0 (trade-partner flow bot)'}
SYMS = ['SPY', 'QQQ', '0050.TW', 'TLT', 'SHY', 'GLD', 'USO', 'VNQ', 'IBIT']


def get(u, timeout=30):
    req = urllib.request.Request(u, headers=UA)
    return urllib.request.urlopen(req, timeout=timeout).read().decode('utf-8', 'replace')


def yahoo(sym, rng='6mo', need_vol=True):
    u = 'https://query1.finance.yahoo.com/v8/finance/chart/' + urllib.parse.quote(sym) + '?range=' + rng + '&interval=1d'
    j = json.loads(get(u))
    r = j['chart']['result'][0]
    q = r['indicators']['quote'][0]
    o = {'t': [], 'h': [], 'l': [], 'c': [], 'v': [], 'src': 'Yahoo'}
    for i, t in enumerate(r['timestamp']):
        h, l, c, v = q['high'][i], q['low'][i], q['close'][i], q['volume'][i]
        if h is None or l is None or c is None or (need_vol and (v is None or v <= 0)):
            continue
        o['t'].append(t * 1000)
        o['h'].append(h)
        o['l'].append(l)
        o['c'].append(c)
        o['v'].append(v or 0)
    if len(o['t']) < 45:
        raise ValueError('too few bars for ' + sym)
    return o


def fred(sid):
    rows = list(csv.reader(io.StringIO(get('https://fred.stlouisfed.org/graph/fredgraph.csv?id=' + sid))))[1:]
    out = []
    for row in rows:
        try:
            out.append((row[0], float(row[1])))
        except Exception:
            pass
    return out


def at(series, d):
    val = None
    for k, v in series:
        if k <= d:
            val = v
        else:
            break
    return val


def liquidity():
    wal = fred('WALCL')
    tga = fred('WTREGEN')
    rrp = fred('RRPONTSYD')
    t, v = [], []
    for d, x in wal[-80:]:
        g = at(tga, d)
        r = at(rrp, d)
        if g is None or r is None:
            continue
        t.append(d)
        v.append(round(x / 1e6 - g / 1e6 - r / 1e3, 4))
    if len(v) < 15:
        raise ValueError('liquidity too short')
    return {'v': v, 't': t, 'src': 'FRED'}


def jpy():
    o = yahoo('JPY=X', '1y', need_vol=False)
    t = [dt.datetime.utcfromtimestamp(x / 1000).strftime('%Y-%m-%d') for x in o['t']]
    return {'c': o['c'], 't': t, 'src': 'Yahoo'}


def main():
    prev = {}
    if os.path.exists('flow-data.json'):
        try:
            prev = json.load(open('flow-data.json', encoding='utf-8'))
        except Exception:
            prev = {}
    data = dict(prev.get('data', {}))
    macro = dict(prev.get('macro', {}))
    ok = []
    for s in SYMS:
        try:
            data[s] = yahoo(s)
            ok.append(s)
        except Exception as ex:
            print('fail', s, ex)
    for k, fn in (('liq', liquidity), ('jpy', jpy)):
        try:
            macro[k] = fn()
            ok.append(k)
        except Exception as ex:
            print('macro fail', k, ex)
    out = {'updated': dt.datetime.utcnow().isoformat(timespec='seconds'), 'data': data, 'macro': macro}
    json.dump(out, open('flow-data.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('ok', ok)


if __name__ == '__main__':
    main()
