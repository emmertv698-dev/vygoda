#!/usr/bin/env python3
"""Дописывает в world.json владельцев, культуры и веры 1356 года. python own1356.py <папка карты>"""
import json, sys, os, re
M = sys.argv[1] + '/world.json'; w = json.load(open(M, encoding='utf8')); by = {}
for p in w['prov']: by.setdefault(p['n'][1], []).append(p)
for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'own1356.txt'), encoding='utf8'):
    l = l.strip()
    if not l or l[0] == '#': continue
    h, names = l.split('|'); h = h.split(); kv = dict(x.split('=') for x in h[1:])
    for n in names.split(','):
        n = n.strip()
        if n not in by: print('нет провинции', h[0], n); continue
        for p in by[n]:
            p['o'][2] = h[0]
            for k in 'cr':
                if k in kv: p[k][2] = kv[k]
json.dump(w, open(M, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('без хозяина в 1356:', ', '.join(f"{p['n'][1]}({p['o'][1]})" for p in w['prov'] if p['o'][2] == '-'))
