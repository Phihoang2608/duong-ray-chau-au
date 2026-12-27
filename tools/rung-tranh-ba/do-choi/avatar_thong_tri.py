# 4 avatar Thống trị: khiên viền vàng, mặt con vật vẽ vector. python3 ve.py <thư mục ra>
import sys; RA=sys.argv[1]
KH="M60 8 C74 17 92 21 108 20 C110 62 101 92 60 114 C19 92 10 62 12 20 C28 21 46 17 60 8Z"
def mat(x1,x2,y,r=5.2,c='#1c1210'): return ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*1.18}" fill="{c}"/><circle cx="{x+1.6}" cy="{y-2}" r="{r*.36}" fill="#fff"/>' for x in (x1,x2))
def may(x1,x2,y,c): return f'<path d="M{x1-6} {y-2} L{x1+7} {y+4}" stroke="{c}" stroke-width="4" stroke-linecap="round"/><path d="M{x2+6} {y-2} L{x2-7} {y+4}" stroke="{c}" stroke-width="4" stroke-linecap="round"/>'
V='stroke="#3a1a0c" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"'
CON={
'fox':(('#ff8a5c','#c22a1c','#7c120f'),f'''
<path d="M27 50 L25 10 L52 29Z" fill="#e8622c" {V}/><path d="M93 50 L95 10 L68 29Z" fill="#e8622c" {V}/>
<path d="M32 38 L31 21 L44 31Z" fill="#4a2418"/><path d="M88 38 L89 21 L76 31Z" fill="#4a2418"/>
<path d="M60 26 C80 26 95 40 97 60 C88 66 82 74 77 84 C72 93 66 97 60 97 C54 97 48 93 43 84 C38 74 32 66 23 60 C25 40 40 26 60 26Z" fill="url(#m)" {V}/>
<path d="M24.500 60 C36 56 47 60 54 71 C56 76 58 79 60 79 C62 79 64 76 66 71 C73 60 84 56 95.500 60 C87 66 81 74 76 83 C71 92 66 95 60 95 C54 95 49 92 44 83 C39 74 33 66 24.500 60Z" fill="#fff6e6"/>
{mat(46,74,58)}{may(45,75,47,'#5a1c0c')}<path d="M52.500 80 C55 77 65 77 67.500 80 C66 86 62 89 60 89 C58 89 54 86 52.500 80Z" fill="#241313"/>''',('#ff8a45','#dd4f1e')),
'rabbit':(('#ffe37a','#dba40e','#8a5f04'),f'''
<path d="M50 40 C36 36 28 14 33 3 C42 -1 56 16 57 38Z" fill="#fbf3e4" {V}/><path d="M70 40 C84 36 92 14 87 3 C78 -1 64 16 63 38Z" fill="#fbf3e4" {V}/>
<path d="M49 33 C42 28 36 16 37 9 C43 10 50 21 52 33Z" fill="#f2a59a"/><path d="M71 33 C78 28 84 16 83 9 C77 10 70 21 68 33Z" fill="#f2a59a"/>
<path d="M60 33 C80 33 92 47 92 64 C92 82 79 95 60 95 C41 95 28 82 28 64 C28 47 41 33 60 33Z" fill="url(#m)" {V}/>
<ellipse cx="51" cy="78" rx="11.500" ry="9.500" fill="#fff"/><ellipse cx="69" cy="78" rx="11.500" ry="9.500" fill="#fff"/>
{mat(45,75,61)}{may(44,76,50,'#8a6a3c')}<path d="M54 70 C57 68 63 68 66 70 C65 75 62 77 60 77 C58 77 55 75 54 70Z" fill="#e0675c" stroke="#7c2f28" stroke-width="1.500"/><path d="M55.500 86 h9 v6.500 q-4.500 2 -9 0Z" fill="#fff" stroke="#7a6248" stroke-width="1.800"/><path d="M60 86 v7" stroke="#7a6248" stroke-width="1.600"/>''',('#fffaf0','#e6d3b2')),
'mouse':(('#ffc06a','#e8761a','#8f3f06'),f'''
<circle cx="29" cy="35" r="20" fill="#9c7d68" {V}/><circle cx="91" cy="35" r="20" fill="#9c7d68" {V}/><circle cx="30" cy="37" r="12" fill="#f4b3a4"/><circle cx="90" cy="37" r="12" fill="#f4b3a4"/>
<path d="M60 31 C80 31 93 44 92 61 C91 77 76 96 60 97 C44 96 29 77 28 61 C27 44 40 31 60 31Z" fill="url(#m)" {V}/>
<path d="M60 66 C71 66 77 73 75 81 C72 91 66 95 60 95.500 C54 95 48 91 45 81 C43 73 49 66 60 66Z" fill="#fbeadb"/>
{mat(45,75,59)}{may(44,76,48,'#5a4032')}<ellipse cx="60" cy="78" rx="7" ry="5.500" fill="#e8736a" stroke="#7c2f28" stroke-width="1.500"/><path d="M40 78 L22 74 M40 83 L24 87 M80 78 L98 74 M80 83 L96 87" stroke="#fff3e2" stroke-width="2.600" stroke-linecap="round"/>''',('#c2a48c','#927260')),
'bird':(('#6fe0c4','#178a86','#0a4550'),f'''
<path d="M52 34 C44 24 42 12 47 2 C52 8 55 12 57 18 C57 10 60 3 66 -1 C67 8 67 13 66 19 C70 13 75 10 81 9 C79 20 75 29 68 35Z" fill="#2f63c8" {V}/>
<path d="M60 28 C82 28 95 43 95 62 C95 82 80 97 60 97 C40 97 25 82 25 62 C25 43 40 28 60 28Z" fill="url(#m)" {V}/>
<path d="M60 47 C68 42 84 44 88 56 C90 68 82 78 72 79 L48 79 C38 78 30 68 32 56 C36 44 52 42 60 47Z" fill="#f2f8ff"/>
{mat(45,75,59,6)}{may(44,76,47,'#173a86')}<path d="M46 72 C52 65 68 65 74 72 C70 84 64 92 60 95 C56 92 50 84 46 72Z" fill="#ffc22e" {V}/><path d="M48 74 C55 78 65 78 72 74" fill="none" stroke="#8a4c06" stroke-width="2.600"/>''',('#5f98f2','#2453b4'))}
for k,((a,b,c),ve,(m1,m2)) in CON.items():
    s=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -6 120 126"><defs>
<radialGradient id="n" cx=".5" cy=".36" r=".75"><stop offset="0" stop-color="{a}"/><stop offset=".55" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>
<linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".45" stop-color="#e9b53a"/><stop offset="1" stop-color="#a86a10"/></linearGradient>
<linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{m1}"/><stop offset="1" stop-color="{m2}"/></linearGradient></defs>
<path d="{KH}" fill="#3a1a0c" stroke="#3a1a0c" stroke-width="7" stroke-linejoin="round"/><path d="{KH}" fill="url(#v)"/><path d="{KH}" fill="url(#n)" transform="translate(60 61) scale(.88) translate(-60 -61)"/>
<g transform="translate(60 57) scale(.95) translate(-60 -57)">{ve}</g></svg>'''
    open(f'{RA}/tt-{k}.svg','w').write('\n'.join(l for l in s.split('\n')))
