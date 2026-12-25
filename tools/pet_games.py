#!/usr/bin/env python3
"""Sinh core/pet-games.json (danh sách game cho Pet gợi ý) từ GAMES và CATS trong index.html.
Chạy lại mỗi khi thêm game: python3 tools/pet_games.py   |   chỉ kiểm tra: python3 tools/pet_games.py --kiem"""
import re,json,sys,os
G=os.path.join(os.path.dirname(__file__),'..'); s=open(G+'/index.html',encoding='utf8').read()
b=s[s.index('const GAMES = ['):]; b=b[:b.index('\n];')]; c=s[s.index('const CATS=['):]; c=c[:c.index('}];')+2]
cat={i:k for k,ids in re.findall(r"k:'(\w+)'.*?ids:\[([^\]]*)\]",c,re.S) for i in re.findall(r"'([^']+)'",ids)}
ra=[]
for d in re.findall(r"\{\s*id:'[^\n]*",b):
    f=lambda k:(re.search(k+r":'((?:[^'\\]|\\.)*)'",d) or [0,''])[1].replace("\\'","'")
    if 'ready:true' not in d: continue
    n=[int(x) for x in re.findall(r'\d+',f('players'))] or [2]
    ra.append({'id':f('id'),'t':f('title'),'a':min(n),'b':max(n),'c':cat.get(f('id'),'khac'),'d':f('desc')})
o=json.dumps(ra,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{')+'\n'; p=G+'/core/pet-games.json'
if '--kiem' in sys.argv: sys.exit(0 if os.path.exists(p) and open(p,encoding='utf8').read()==o else 'core/pet-games.json đã cũ, chạy lại tools/pet_games.py')
open(p,'w',encoding='utf8').write(o); print(len(ra),'game')
