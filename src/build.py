import sys, os, json
R=os.path.dirname(os.path.abspath(__file__)); O=os.path.dirname(R); B='https://kprpwd2wgn-ops.github.io/Rakan/'
KIT_JS=['kit/base.js','kit/fx.js','kit/voice.js','kit/hero.js']
APPS={
 'times':dict(file='times',title='أبطال جدول الضرب',short='جدول الضرب',theme='#3b2a78',bg='#f5ead2',
   fonts='family=Baloo+Bhaijaan+2:wght@400;600;800&family=Lalezar&family=Fredoka:wght@500;600',
   js=['times/data.js','kit/clips.js','times/tables.js','times/draw.js','times/map.js','times/battle.js','times/main.js'],css=['times/style.css']),
 'division':dict(file='division',title='قراصنة القسمة',short='قراصنة القسمة',theme='#0f4c75',bg='#d3eefa',
   fonts='family=Baloo+Bhaijaan+2:wght@400;600;800&family=Lalezar&family=Fredoka:wght@500;600',
   js=['division/data.js','kit/clips.js','division/secrets.js','division/draw.js','division/map.js','division/voyage.js','division/main.js'],css=['division/style.css']),
 'talk':dict(file='talk-town',title='مدينة الكلام',short='مدينة الكلام',theme='#3b3f9e',bg='#fff4e4',
   fonts='family=Baloo+Bhaijaan+2:wght@400;600;800&family=Lalezar&family=Fredoka:wght@500;600',
   js=['kit/things.js','kit/sfx.js','kit/enclips.js','talk/data.js','talk/mazes.js','talk/mazecore.js','talk/visits.js','talk/draw.js','talk/mic.js','talk/studio.js','talk/hub.js','talk/maze.js','talk/paint.js','talk/alien.js','talk/main.js'],css=['talk/style.css']),
 'reading':dict(file='reading-rocket',title='صاروخ القراءة',short='صاروخ القراءة',theme='#1e1b4b',bg='#eef0ff',
   fonts='family=Baloo+Bhaijaan+2:wght@400;600;800&family=Lalezar&family=Fredoka:wght@400;500;600',
   js=['kit/things.js','kit/sfx.js','kit/enclips.js','reading/words.js','reading/data.js','reading/tales.js','reading/rooms.js','reading/draw.js','reading/reader.js','reading/pictures.js','reading/hub.js','reading/monsters.js','reading/detective.js','reading/escape.js','reading/story.js','reading/book.js','reading/main.js'],css=['reading/style.css']),
}
def build(name):
    a=APPS[name];rd=lambda f:open(os.path.join(R,f),encoding='utf-8').read()
    css=rd('kit/kit.css')+'\n'+''.join(rd(f) for f in a['css'])
    js="(function(){'use strict';\n"+'\n'.join(rd(f) for f in KIT_JS+a['js'])+"\n})();"
    N=a['file']
    html=f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{a['title']}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="apple-touch-icon" sizes="180x180" href="{B}{N}-icon-v2.png">
<link rel="apple-touch-icon-precomposed" sizes="180x180" href="{B}{N}-icon-v2.png">
<link rel="icon" type="image/png" sizes="32x32" href="{B}{N}-icon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="{B}{N}-icon-192.png">
<link rel="manifest" href="{B}{N}.webmanifest">
<meta property="og:title" content="{a['title']}">
<meta property="og:type" content="website">
<meta property="og:url" content="{B}{N}.html">
<meta property="og:image" content="{B}{N}-icon-v2.png">
<meta name="twitter:card" content="summary">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{a['short']}">
<meta name="theme-color" content="{a['theme']}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{a['fonts']}&display=swap">
<style>{css}</style>
</head><body>
<header class="hdr"><div class="hdr-in"><button class="back" id="back" aria-label="رجوع" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg></button><div class="ttl" id="ttl"></div><button class="gems" id="hgems" aria-label="جواهري"></button><button class="mini" id="hhero" aria-label="بطلي"></button></div></header>
<main class="wrap" id="view"></main>
<div class="toasts" id="toasts" aria-live="polite"></div><canvas id="fx" aria-hidden="true"></canvas>
<script>{js}</script>
</body></html>
'''
    open(os.path.join(O,N+'.html'),'w',encoding='utf-8').write(html)
    print('built',N,len(html))

# ---- Ollie English parts: python3 src/build.py ollie  ->  2.html ... 7.html (parts 1-6) and ollie-7.html ... (parts 7-12) ----
# A part is built once it has both its lessons (src/ollie/data/part<N>.js) and its clip map (ollie/voices/part<N>.json).
# One engine and one stylesheet for the six parts; each part has its own lessons (src/ollie/data/part<N>.js)
# and its own home-screen icon (src/ollie/icons/part<N>.png). Unlike the games above they do not use the kit.
def ollie_parts():
    n=0
    while os.path.exists(os.path.join(R,'ollie','data',f'part{n+1}.js')) and os.path.exists(os.path.join(O,'ollie','voices',f'part{n+1}.json')): n+=1
    return n
def ollie_page(n): return f'{n+1}.html' if n<=6 else f'ollie-{n}.html'
OLLIE_PAGE='''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>أولي · الجزء @N@</title>
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="أولي @N@">
<meta name="theme-color" content="#EDF4F9">

<link rel="apple-touch-icon" sizes="180x180" href="data:image/png;base64,@ICON@">
<link rel="icon" type="image/png" sizes="180x180" href="data:image/png;base64,@ICON@">
<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
</head>
<body>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Baloo+Bhaijaan+2:wght@500;600;700;800&display=swap">
<style>
@CSS@</style>

<div id="app"></div>
<div id="toast" hidden></div>
<canvas id="fx"></canvas>

<script>
/* Built by `python3 src/build.py ollie` from src/ollie/. Change the files there, not this page. */
@DATA@
@ENGINE@</script>
</body>
</html>
'''
def ollie_says(engine):
    """Sentences Ollie says outside the lessons (the SAY block of the engine), split the way the page splits them."""
    import re
    block=engine[engine.index('/*SAY-START*/'):engine.index('/*SAY-END*/')]
    out=[]
    for line in re.findall(r'"((?:[^"\\]|\\.)*)"',block):
        out+= [x.strip() for x in re.findall(r"[^.!?]+[.!?]*['\"]?",line) if x.strip()] or [line]
    return out
def build_ollie():
    import base64,hashlib
    S=os.path.join(R,'ollie');rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
    css,engine=rd('style.css'),rd('engine.js');says=ollie_says(engine);V=os.path.join(O,'ollie','voices')
    parts=ollie_parts()
    for n in range(1,parts+1):
        # Ollie's own lines must be in this part's clip map; a line recorded for another part is added here
        mp=os.path.join(V,f'part{n}.json');m=json.load(open(mp,encoding='utf-8'));added=[]
        for t in says:
            if t in m['s']: continue
            cid=hashlib.sha1(t.encode()).hexdigest()[:12]
            if not os.path.exists(os.path.join(V,cid+'.mp3')): sys.exit(f'ollie: no recorded clip for "{t}". Add it to ollie-lines.json and run tools/english-voices.py first.')
            m['s'][t]=cid;added.append(t)
        if added: open(mp,'w',encoding='utf-8').write(json.dumps(m,ensure_ascii=False,separators=(',',':')))
        icon=base64.b64encode(open(os.path.join(S,'icons',f'part{n}.png'),'rb').read()).decode()
        html=OLLIE_PAGE.replace('@N@',str(n)).replace('@ICON@',icon).replace('@CSS@',css).replace('@DATA@',f'const PARTS={parts};\n'+rd(f'data/part{n}.js')).replace('@ENGINE@',engine)
        open(os.path.join(O,ollie_page(n)),'w',encoding='utf-8').write(html)
        print('built',ollie_page(n),'(Ollie part %d)'%n,len(html),('· clip map +%d lines'%len(added)) if added else '')
# ---- Genius Challenge (تحدي العباقرة): python3 src/build.py genius  ->  genius-challenge.html ----
# One page from src/genius/: page.html with style.css, the puzzle files (they also run in node, for
# tools/genius-lines.js) and ui.js inlined. Its voice packs come from tools/voice-packs.py.
GENIUS_DATA=['core.js','visual.js','visual2.js','logic.js','logic2.js','logic3.js','math.js','math2.js']
def build_genius():
    S=os.path.join(R,'genius'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
    data='\n'.join(rd(f) for f in GENIUS_DATA)+"\nif (typeof module !== 'undefined') module.exports = { TYPES, ORDER, SAY, WORLDS, make, hash };\n"
    html=rd('page.html').replace('/*CSS*/',rd('style.css')).replace('/*DATA*/',data).replace('/*UI*/',rd('ui.js'))
    open(os.path.join(O,'genius-challenge.html'),'w',encoding='utf-8').write(html)
    print('built genius-challenge.html',len(html))
# ---- Word Falcon (صقر الكلمات): python3 src/build.py falcon  ->  word-falcon.html and word-falcon-2.html ... -6.html ----
# One engine for six parts. Part 1's data is in src/falcon/ (words1-3.js, say.js, plan.js); a later part's data is in
# src/falcon/parts/p<N>/ (words.js, part.js; arvoice.js is for the voice tool only). Every part gets base.js (the word
# helper), say.js (Hamed's shared lines), parts.js (the parts menu, with the list of built parts) and the program
# (art.js, app.js, quiz.js, talk.js, games.js, plan-app.js). Voice packs come from tools/falcon-voices.js <N>.
FALCON_DATA=['base.js','words1.js','words2.js','words3.js','say.js','plan.js']
FALCON_APP=['art.js','app.js','quiz.js','talk.js','games.js','plan-app.js']
def falcon_parts():
    P=os.path.join(R,'falcon','parts')
    return sorted(int(d[1:]) for d in (os.listdir(P) if os.path.isdir(P) else []) if d[:1]=='p' and d[1:].isdigit() and os.path.exists(os.path.join(P,d,'words.js')))
def build_falcon():
    S=os.path.join(R,'falcon'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
    built=[1]+falcon_parts()
    # the parts menu lists a part only once all its voices are recorded (packs.json says done, see tools/falcon-voices.js)
    def voiced(n):
        try: return json.load(open(os.path.join(O,'word-falcon-%d'%n,'voices','packs.json'),encoding='utf-8')).get('done',False)
        except (OSError,ValueError): return False
    ready=[1]+[n for n in falcon_parts() if voiced(n)]
    parts=rd('parts.js').replace('/*BUILT*/[1]',json.dumps(ready))
    prog='\n'.join(rd(f) for f in FALCON_APP)+'\nboot();\n'
    page=rd('page.html').replace('/*CSS*/',rd('style.css')).replace('/*APP*/',prog)
    AD='٠١٢٣٤٥٦٧٨٩'
    for n in built:
        if n==1:
            data='\n'.join(rd(f) for f in FALCON_DATA)+'\n'+parts; out='word-falcon.html'; html=page
        else:
            d=os.path.join('parts','p%d'%n)
            data='\n'.join(rd(f) for f in ['base.js',os.path.join(d,'words.js'),'say.js',os.path.join(d,'part.js')])+'\n'+parts
            out='word-falcon-%d.html'%n; name='صقر الكلمات '+AD[n]
            html=(page.replace('<title>صقر الكلمات</title>','<title>%s</title>'%name).replace('content="صقر الكلمات"','content="%s"'%name)
                      .replace('word-falcon-icon-','word-falcon-%d-icon-'%n).replace('word-falcon.webmanifest','word-falcon-%d.webmanifest'%n))
        html=html.replace('/*DATA*/',data)
        open(os.path.join(O,out),'w',encoding='utf-8').write(html)
        print('built',out,len(html))
# ---- Level test (اختبار المستوى): python3 src/build.py leveltest  ->  level-test.html ----
# One page from src/leveltest/: items.js (the questions, also read by tools/level-test-voices.js) and app.js,
# with Shaheen's drawings (src/falcon/art.js) and Word Falcon's stylesheet plus extra.css.
def build_leveltest():
    S=os.path.join(R,'leveltest'); F=os.path.join(R,'falcon'); rd=lambda d,f:open(os.path.join(d,f),encoding='utf-8').read()
    css=rd(F,'style.css')+'\n'+rd(S,'extra.css')
    html=rd(S,'page.html').replace('/*CSS*/',css).replace('/*DATA*/',rd(S,'items.js')).replace('/*APP*/',rd(F,'art.js')+'\n'+rd(S,'app.js'))
    open(os.path.join(O,'level-test.html'),'w',encoding='utf-8').write(html)
    print('built level-test.html',len(html))
# ---- روبو يشرح We Can! 3: python3 src/build.py wecan  ->  we-can-3-explain.html ----
# The lessons are plain text in src/wecan/content/*.txt, read by src/wecan/content.py (also used by tools/wecan-voices.py);
# the page is page.html with style.css, art.js, app.js and games.js (stations, games, stickers). Its voices come from
# tools/wecan-voices.py.
def build_wecan():
    S=os.path.join(R,'wecan'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
    sys.path.insert(0,S); import content
    book=content.load()
    data=json.dumps(book,ensure_ascii=False,separators=(',',':'))
    html=rd('page.html').replace('/*CSS*/',rd('style.css')).replace('/*DATA*/',data).replace('/*ART*/',rd('art.js')).replace('/*APP*/',rd('app.js')).replace('/*MIC*/',rd('mic.js')).replace('/*STATIONS*/',rd('stations.js'))
    open(os.path.join(O,'we-can-3-explain.html'),'w',encoding='utf-8').write(html)
    print('built we-can-3-explain.html',len(html),content.stats(book)); build_robo()
# ---- روبو يشرح We Can! 3 — الجزء الثاني: python3 src/build.py wecan2  ->  we-can-3-explain-2.html ----
# The same program as the first part (src/wecan/app.js, mic.js, stations.js, art.js, style.css) with its own lessons, words and
# screens from src/wecan2/ (content/*.txt and words.txt, read by book.py; windows.js, art.js, ph.js and letters.js: the letter
# patterns of a word; style.css). Voices: tools/wecan2-voices.py.
def build_wecan2():
    import re
    S1,S2=os.path.join(R,'wecan'),os.path.join(R,'wecan2'); rd=lambda d,f:open(os.path.join(d,f),encoding='utf-8').read()
    sys.path.insert(0,S2); import book as bk
    b=bk.load(); assert not b['idle'],b['idle']; b.pop('idle')
    data=json.dumps(b,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
    ph="const PH = (() => { const RS = { ph: {} }, U = { esc: s => String(s).replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c])) };\n"+rd(S2,'ph.js').rstrip()+"\nreturn PH; })();"
    html=rd(S2,'page.html')
    for k,v in (('/*CSS*/',rd(S1,'style.css')),('/*CSS2*/',rd(S2,'style.css')),('/*DATA*/',data),('/*ART*/',rd(S1,'art.js')),('/*ART2*/',rd(S2,'art.js')),('/*PH*/',ph),('/*LETTERS*/',rd(S2,'letters.js')),
                ('/*APP*/',rd(S1,'app.js')),('/*MIC*/',rd(S1,'mic.js')),('/*STATIONS*/',rd(S1,'stations.js')),('/*WINDOWS*/',rd(S2,'windows.js'))):
        assert html.count(k)==1,k; html=html.replace(k,v)
    open(os.path.join(O,'we-can-3-explain-2.html'),'w',encoding='utf-8').write(html)
    print('built we-can-3-explain-2.html',len(html),bk.stats(b)); build_robo()
# ---- اختبار We Can! 3: python3 src/build.py wecantest  ->  we-can-3-test.html ----
# The questions are src/wecantest/bank.js (checked by node tools/wecan-test-check.js); the page is page.html with style.css
# and app.js, and the drawings of src/wecan/art.js. It speaks only its listening questions, in Sara's clips (sara/voices/).
def build_wecantest():
    S=os.path.join(R,'wecantest'); rd=lambda f,d=S:open(os.path.join(d,f),encoding='utf-8').read()
    html=rd('page.html').replace('/*CSS*/',rd('style.css')).replace('/*BANK*/',rd('bank.js')).replace('/*ART*/',rd('art.js',os.path.join(R,'wecan'))).replace('/*APP*/',rd('app.js'))
    open(os.path.join(O,'we-can-3-test.html'),'w',encoding='utf-8').write(html)
    print('built we-can-3-test.html',len(html))
# ---- اختبار العلوم: python3 src/build.py sciencetest  ->  science-3-test.html ----
# The page is src/sciencetest/page.html with its style, its questions (bank.js), the drawings of src/science/art.js and
# the labelled ones of src/sciencetest/art.js, and its app. Checked by tools/science-test-check.js.
def build_sciencetest():
    S=os.path.join(R,'sciencetest'); rd=lambda f,d=S:open(os.path.join(d,f),encoding='utf-8').read()
    art=rd('art.js',os.path.join(R,'science'))+'\n'+rd('art.js')
    js=rd('bank.js')+art+rd('app.js')
    assert '</script' not in js.lower()
    html=rd('page.html').replace('/*CSS*/',rd('style.css')).replace('/*BANK*/',rd('bank.js')).replace('/*ART*/',art).replace('/*APP*/',rd('app.js'))
    open(os.path.join(O,'science-3-test.html'),'w',encoding='utf-8').write(html)
    print('built science-3-test.html',len(html))
# ---- اختبار العلوم الورقي: python3 src/build.py sciencepaper  ->  science-3-paper-test.html ----
# The page is src/sciencepaper/page.html with its questions and answer key (paper.js, one list for both) and the drawings
# of src/science/art.js (Robo, the plant, the Earth) with the labelled ones of src/sciencetest/art.js. No voice, no sounds.
# Its PDFs: node tools/paper-pdf.js science-3-paper-test.html science-3-paper-test
def build_sciencepaper():
    S=os.path.join(R,'sciencepaper'); rd=lambda f,d=S:open(os.path.join(d,f),encoding='utf-8').read()
    art=rd('art.js',os.path.join(R,'science'))+'\n'+rd('art.js',os.path.join(R,'sciencetest'))
    page=rd('page.html')
    for k in ('/*ART*/','/*PAPER*/'): assert page.count(k)==1,k
    assert '</script' not in (art+rd('paper.js')).lower()
    html=page.replace('/*ART*/',art).replace('/*PAPER*/',rd('paper.js'))
    open(os.path.join(O,'science-3-paper-test.html'),'w',encoding='utf-8').write(html)
    print('built science-3-paper-test.html',len(html))
# ---- تصميم الحمام: python3 src/build.py bathroom  ->  bathroom.html ----
# الأرقام كلها من src/bathroom/geom.py (يكتبها في geom.json)، ومواضع القياس على الصور من assets.py (في images.json)،
# فالصفحة لا تحتاج إلا هذين الملفين. طريقة صنع الصور وملف الطباعة في src/bathroom/README.md
def room_page(G,I,page,parts,out):      # يملأ أرقام الصفحة {{a.b}} من المقاسات، ويضع فيها الرسوم والبرنامج
    import re
    def num(m):
        v=G
        for k in m[1].split('.'): v=v[int(k)] if isinstance(v,(list,tuple)) else v[k]
        return str(round(v)) if m[2] else f'{v+1e-9:.1f}'.rstrip('0').rstrip('.') if isinstance(v,float) else str(v)
    js={k:v for k,v in G.items() if k!='img'}
    parts={**parts,'/*GEOM*/null':json.dumps(js,ensure_ascii=False,separators=(',',':')),'/*ANCHORS*/null':json.dumps(I['pts'],separators=(',',':'))}
    glue=lambda t:re.sub(r'(عرض|عمق|طول|ارتفاع|عمقها|وارتفاعها|وارتفاعه|قطره|على ارتفاع) (?=[\d{])','\\1&nbsp;',re.sub(r'(?<=[\d}]) (?=سم)','&nbsp;',t))      # الرقم لا ينفصل عن كلمته عند نهاية السطر
    page=glue(page)
    for k,v in parts.items():
        assert page.count(k)==1,(k,page.count(k)); assert '</script' not in v.lower(),k; page=page.replace(k,v)
    html=re.sub(r'\{\{([\w.-]+)(\|0)?\}\}',num,page)
    open(os.path.join(O,out),'w',encoding='utf-8').write(html); print('built',out,len(html))
def build_bathroom():
    S=os.path.join(R,'bathroom'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
    G=json.loads(rd('geom.json')); I=json.loads(rd('images.json')); G['img']=I['img']; G['b_center']=G['L']-G['models']['b']['basin']['c']
    room_page(G,I,rd('page.html'),{'/*SVG*/':rd('svg.css'),'/*DRAW*/':rd('draw.js'),'/*APP*/':rd('app.js'),'/*PANO*/':rd('pano.js')},'bathroom.html')
# ---- الحمام الثاني، مروش مكان الجاكوزي: python3 src/build.py bathroom2  ->  bathroom-2.html ----
# مثل صفحة الحمام الأول: الأرقام من src/bathroom2/geom.py (في geom.json)، والصور من assets.py (في images.json)، والطريقة في README.md هناك
def build_bathroom2():
    S=os.path.join(R,'bathroom2'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
    G=json.loads(rd('geom.json')); I=json.loads(rd('images.json')); G['img']=I['img']
    room_page(G,I,rd('page.html'),{'/*SVG*/':rd('svg.css'),'/*DRAW*/':rd('draw.js'),'/*APP*/':rd('app.js'),'/*PANO*/':rd('pano.js')},'bathroom-2.html')
# ---- حمام بعرض متر: python3 src/build.py smallbath  ->  small-bathroom.html ----
# مثل صفحة الحمام الأول: الأرقام من src/small-bathroom/geom.py (في geom.json)، والصور من assets.py (في images.json)، والطريقة في README.md هناك
def small_bath():        # المقاسات والرسوم التي تشترك فيها الصفحة وورقة الطباعة
    import math
    S=os.path.join(R,'small-bathroom'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
    G=json.loads(rd('geom.json')); I=json.loads(rd('images.json')); G['img']=I['img']; a=G['models']['a']
    G['side_glass']=a['wc']['c']-G['gy']-G['glass']['t']; G['side_sink']=a['basin']['y0']-a['wc']['c']; G['needs_up']=math.ceil(G['needs']); G['hole']=[G['door']['w']+2*G['door']['frame'],G['door']['h']+G['door']['frame']]
    n=lambda v:f'{v+1e-9:.1f}'.rstrip('0').rstrip('.')
    rows=''.join(f"<tr><th scope=\"row\"><i>{i}</i>{p['n']}"+(f"<span class=\"soft\">{p['t']}</span>" if p['t'] else '')+f"</th><td>{n(p['y'])}</td><td>{n(p['x']) if p['x'] else 0}</td><td>{'الأرض' if p['z'] is None else n(p['z'])}</td></tr>\n" for i,p in enumerate(G['points'],1))
    svg=open(os.path.join(R,'bathroom','svg.css'),encoding='utf-8').read()+rd('svg.css')
    return G,I,rd,{'/*SVG*/':svg,'/*DRAW*/':rd('draw.js'),'/*POINTS*/':rows}
def build_smallbath():
    G,I,rd,parts=small_bath()
    page=rd('page.html'); room_page(G,I,page,{**parts,'/*APP*/':rd('app.js'),'/*PANO*/':rd('pano.js')},'small-bathroom.html')
    if os.environ.get('PRINT_OUT'):     # ورقة الطباعة، يطلبها tools/small-bathroom-pdf.js: جدول المقاسات وملاحظته وقائمة «قبل البناء» من الصفحة نفسها
        part=lambda k:page.split('<!--%s-->'%k)[1]
        room_page(G,I,rd('print.html'),{**parts,'/*BASE*/':'file://'+os.path.abspath(O)+'/','/*SIZES*/':part('SIZES'),'/*NOTE*/':part('NOTE'),'/*CHECK*/':part('CHECK')},os.environ['PRINT_OUT'])
# ---- اقرأ مع سارا ورايان Read with Sara & Ryan: python3 src/build.py read  ->  read-with-sara-brian.html ----
# The page is src/read/page.html with its scripts in src/read/js/ (content, stories, voices, engine, mic, app), put inline.
# Its voices: tools/read-voices.py (the lines come from src/read/lines.js).
def build_read():
    import re
    S=os.path.join(R,'read'); html=open(os.path.join(S,'page.html'),encoding='utf-8').read()
    def inline(m):
        js=open(os.path.join(S,m.group(1)),encoding='utf-8').read()
        assert '</script' not in js.lower(), m.group(1)
        return '<script>\n/* '+m.group(1)+' */\n'+js+'\n</script>'
    html,n=re.subn(r'<script src="(js/[a-z]+\.js)"></script>',inline,html)
    assert n==10,n
    open(os.path.join(O,'read-with-sara-brian.html'),'w',encoding='utf-8').write(html)
    print('built read-with-sara-brian.html',len(html))
    # the list for its Cloudflare copy, https://read.almuhimma.workers.dev (src/read/wrangler.jsonc); node tools/read-cloud.js asks the copy to look at once and checks what it shows
    p='read-with-sara-brian'; cloud_list(p+'/site.json',{'':p+'.html'},[p])
# ---- روبو يشرح العلوم: python3 src/build.py science  ->  science-3-explain.html ----
# The lessons are src/science/content/*.txt (read and checked by src/science/content.py); the page is page.html with
# style.css, art.js, app.js and stations.js. Its voices: tools/science-voices.py (Brian, packed per lesson).
def build_science():
    import importlib.util
    S=os.path.join(R,'science'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
    spec=importlib.util.spec_from_file_location('science_content',os.path.join(S,'content.py'))
    content=importlib.util.module_from_spec(spec); spec.loader.exec_module(content)   # not «import content»: wecan has one too
    book=content.load()
    data=json.dumps(book,ensure_ascii=False,separators=(',',':'))
    for k in ('/*CSS*/','/*DATA*/','/*ART*/','/*APP*/','/*STATIONS*/'): assert k in rd('page.html'),k
    html=rd('page.html').replace('/*CSS*/',rd('style.css')).replace('/*DATA*/',data).replace('/*ART*/',rd('art.js')).replace('/*APP*/',rd('app.js')).replace('/*STATIONS*/',rd('stations.js'))
    assert '</script' not in (rd('art.js')+rd('app.js')+rd('stations.js')+data).lower()
    open(os.path.join(O,'science-3-explain.html'),'w',encoding='utf-8').write(html)
    print('built science-3-explain.html',len(html),content.stats(book)); build_robo()
# ---- نداء المهمة: python3 src/build.py mission  ->  mission/ (index.html للجوال، ipad.html للآيباد، sw.js، والملفان app.webmanifest وipad.webmanifest، وsite.json لنسخة كلاودفلير) ----
# The two pages share page.html, base.css, core.js (storage, encryption, the relay), sounds.js, ready.js, art.js and ui.js; the phone adds qr.js,
# phone-media.js, phone.js and phone.css, the iPad adds ipad.js and ipad.css. sw.js is core.js + src/mission/sw.js with the list of files to keep.
# Its voices: tools/mission-lines.js then tools/game-voices.py; its icons: node tools/mission-icons.js. Its test: node tools/mission-play.js.
def build_mission():
    import base64,hashlib,re
    S=os.path.join(R,'mission'); T=os.path.join(O,'mission'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
    b64=lambda f:base64.b64encode(open(os.path.join(S,'font',f),'rb').read()).decode()
    base=rd('base.css').replace('/*FONT_AR*/',b64('arabic.woff2')).replace('/*FONT_LA*/',b64('latin.woff2')); assert 'FONT_' not in base
    shared=['core.js','sounds.js','ready.js','art.js']
    def page(out,manifest,desc,css,js):
        code='\n'.join(rd(f) for f in js); assert '</script' not in code.lower(),out
        html=rd('page.html')
        for k,v in (('/*DESC*/',desc),('/*MANIFEST*/',manifest),('/*STYLE*/',base+rd(css)),('/*CODE*/',code)): assert html.count(k)==1,k; html=html.replace(k,v)
        open(os.path.join(T,out),'w',encoding='utf-8').write(html); print('built mission/'+out,len(html))
    page('index.html','app.webmanifest','أرسلي المهمة من جوالك فيرنّ آيباد طفلك.','phone.css',shared+['qr.js','ui.js','phone-media.js','phone.js'])
    page('ipad.html','ipad.webmanifest','الآيباد يرنّ حين تبدأ المهمة.','ipad.css',shared+['ui.js','ipad.js'])
    icons=[{'src':f'icon-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any'} for n in (192,512)]+[{'src':'icon-mask.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]
    look={'lang':'ar','dir':'rtl','display':'standalone','background_color':'#14173d','theme_color':'#14173d','icons':icons}
    # the iPad's file has no start_url on purpose: Safari then keeps the page's own address, with the pairing code after the #
    for f,m in (('app.webmanifest',{'name':'نداء المهمة','short_name':'نداء المهمة','id':'./','start_url':'./','scope':'./',**look}),('ipad.webmanifest',{'name':'نداء المهمة','short_name':'نداء المهمة','scope':'./',**look})):
        open(os.path.join(T,f),'w',encoding='utf-8').write(json.dumps(m,ensure_ascii=False,indent=1))
    keep=['index.html','ipad.html','app.webmanifest','ipad.webmanifest','icon-180.png','icon-192.png','icon-512.png']+sorted('voices/'+f for f in os.listdir(os.path.join(T,'voices')) if f.endswith('.mp3'))
    h=hashlib.sha1()
    for f in keep: h.update(open(os.path.join(T,f),'rb').read())
    sw=rd('sw.js'); assert sw.count('/*HASH*/')==1 and sw.count('/*FILES*/')==1
    sw=rd('core.js')+'\n'+sw.replace('/*HASH*/',h.hexdigest()[:10]).replace('/*FILES*/',','.join(f"'./{f}'" for f in keep))
    open(os.path.join(T,'sw.js'),'w',encoding='utf-8').write(sw); print('built mission/sw.js',len(sw),len(keep),'files kept')
    # site.json: every file of the program with its SHA-256. The Cloudflare copy (src/mission/relay/worker.js) takes the program from GitHub Pages by this
    # list and shows a file only when its hash is right; node tools/mission-cloud.js asks it to look at once and checks what it shows
    files={f:hashlib.sha256(open(os.path.join(T,f),'rb').read()).hexdigest() for f in sorted(keep+['sw.js','icon-mask.png'])}
    ver=int(re.search(r'const VER = \{ n: (\d+),',rd('ui.js')).group(1)); cid=hashlib.sha256(json.dumps(files).encode()).hexdigest()[:12]
    open(os.path.join(T,'site.json'),'w',encoding='utf-8').write(json.dumps({'v':ver,'id':cid,'files':files},indent=1)); print('built mission/site.json version',ver,cid,len(files),'files')
# ---- روبو يشرح على كلاودفلير: python3 src/build.py robo  ->  robo/site.json ----
# The Cloudflare copy (src/robo/worker.js, https://robo.almuhimma.workers.dev) takes the three programs from GitHub Pages by this list: every
# file with its SHA-256, the short names (go), and the ?v= of each voice pack. It is written again after each build of the three; after new
# voice packs alone, run it by itself. node tools/robo-cloud.js asks the copy to look at once and checks what it shows.
ROBO={'1':'we-can-3-explain','2':'we-can-3-explain-2','science':'science-3-explain','noor':'light-caravan','imla':'robo-imla','verbs':'verbs'}
def build_robo():
    cloud_list('robo/site.json',{'':'robo/index.html',**{k:p+'.html' for k,p in ROBO.items()}},ROBO.values(),['robo/index.html'])
# the list a Cloudflare copy takes its programs by (robo, read and typo): out the list, go the short names, progs the programs (page, icons, voice packs), names other files
def cloud_list(out,go,progs,names=(),icons=('-icon-v2.png','-icon-192.png')):
    import hashlib
    rd=lambda f:open(os.path.join(O,f),'rb').read(); files={}; v={}; names=list(names)
    for p in progs:
        names+=[p+'.html',*[p+i for i in icons]]+[f'{p}/voices/{f}' for f in sorted(os.listdir(os.path.join(O,p,'voices'))) if f.endswith(('.mp3','.json'))]
        for a in json.loads(rd(f'{p}/voices/packs.json'))['packs'].values():
            f,ver=a.split('?v='); f=f'{p}/voices/{f}'; assert hashlib.sha1(rd(f)).hexdigest()[:8]==ver,(f,'is not the pack packs.json tells of: pack the voices again'); v[f]=ver
    import re; bad=[n for n in names if not re.fullmatch(r'[\w-]+(/[\w-]+)*\.(html|json|png|mp3)',n,re.A)]
    if bad or len(names)>400: sys.exit(f'{out}: the Cloudflare service (src/robo/worker.js) would refuse the whole update: {len(names)} files (400 at most), names it does not take: {bad[:4]}')
    for f in names: files[f]=hashlib.sha256(rd(f)).hexdigest()
    cid=hashlib.sha256(json.dumps([go,files,v]).encode()).hexdigest()[:12]
    open(os.path.join(O,out),'w',encoding='utf-8').write(json.dumps({'id':cid,'go':go,'files':files,'v':v},indent=1)+'\n'); print('built',out,cid,len(files),'files')
# ---- صائدو الأخطاء Typo Hunters (برنامج الإملاء): python3 src/build.py typo  ->  typo-hunters.html ----
# Lessons and words: src/typo/content/*.txt, read and checked by src/typo/content.py. The page is page.html with style.css, the
# scripts of src/typo/js/ and the fonts of src/typo/fonts/ (Lilita One, Lexend, Andika, all under the Open Font License), all inline.
# Its voices (Sara and Ryan): tools/typo-voices.py. Check: node tools/typo-check.js, then node tools/typo-play.js.
def build_typo():
    import importlib.util, base64
    S=os.path.join(R,'typo'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read()
    spec=importlib.util.spec_from_file_location('typo_content',os.path.join(S,'content.py'))
    content=importlib.util.module_from_spec(spec); spec.loader.exec_module(content)
    book,errors=content.load(True)
    assert not errors,'\n'.join(errors)
    content.lines(book)                                  # gives every secret the voice of its words and sentences
    data=json.dumps(book,ensure_ascii=False,separators=(',',':'))
    def front(line):                                     # sorted words share their beginnings: 3ing = the first 3 letters of the word before + ing
        out,prev=[],''
        for w in sorted(line.split(' ')):
            n=0
            while n<min(len(w),len(prev),35) and w[n]==prev[n]: n+=1
            out.append((str(n) if n else '')+w[n:]); prev=w
        return ' '.join(out)
    d='\n'.join(front(l) for l in rd('dict.txt').strip().split('\n'))
    face=lambda name,w,f:"@font-face{font-family:'%s';font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%(name,w,base64.b64encode(open(os.path.join(S,'fonts',f),'rb').read()).decode())
    fonts='\n'.join([face('Lilita One',400,'lilita.woff2'),face('Lexend',400,'lexend-400.woff2'),face('Lexend',700,'lexend-700.woff2'),face('Andika',400,'andika-400.woff2'),face('Andika',700,'andika-700.woff2')])
    icon=''
    if os.path.exists(os.path.join(O,'typo-hunters-icon.png')): icon='<link rel="apple-touch-icon" sizes="180x180" href="typo-hunters-icon.png">\n<link rel="icon" type="image/png" href="data:image/png;base64,%s">'%base64.b64encode(open(os.path.join(S,'fonts','favicon.png'),'rb').read()).decode()
    html=rd('page.html')
    parts={'<!--ICON-->':icon,'/*FONTS*/':fonts,'/*CSS*/':rd('style.css'),'/*BOOK*/':data.replace('<','\\u003c'),'/*DICT*/':d,'/*SND*/':rd('sounds.txt').strip(),'/*NET*/':rd('hand.json').strip()}
    for k in ('think','text','hand','voices','art','store','ui','lesson','write','games','app'): parts['/*%s*/'%k.upper()]=rd('js/%s.js'%k)
    for k,v in parts.items():
        assert html.count(k)==1,k
        assert '</script' not in v.lower(),k
    import re
    html=re.sub('|'.join(re.escape(k) for k in parts),lambda m:parts[m.group(0)],html)
    open(os.path.join(O,'typo-hunters.html'),'w',encoding='utf-8').write(html)
    print('built typo-hunters.html',len(html),len(book['zones']),'zones',sum(len(z['secrets']) for z in book['zones']),'secrets')
    # the list for its Cloudflare copy, https://typo.almuhimma.workers.dev (src/typo/wrangler.jsonc); node tools/typo-cloud.js asks the copy to look at once and checks what it shows
    p='typo-hunters'; cloud_list(p+'/site.json',{'':p+'.html'},[p],icons=('-icon.png',))
# ---- قافلة النور (الغزوات والصحابة): python3 src/build.py noor  ->  light-caravan.html ----
# النصوص: src/noor/content/*.txt، يقرؤها ويفحصها src/noor/content.py. الصفحة هي page.html ومعها style.css وخطوط src/noor/fonts/ (رخصة SIL OFL)
# وكل ما في src/noor/js/. الأصوات (حامد وزارية): tools/noor-voices.py. الفحص: node tools/noor-play.js
def build_noor():
    import importlib.util, base64, re
    S=os.path.join(R,'noor'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read(); b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
    spec=importlib.util.spec_from_file_location('noor_content',os.path.join(S,'content.py'))
    content=importlib.util.module_from_spec(spec); spec.loader.exec_module(content)
    book=content.load(); assert not content.errors,'\n'.join(content.errors)
    face=lambda name,w,f:"@font-face{font-family:'%s';font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%(name,w,b64(os.path.join(S,'fonts',f)))
    fonts='\n'.join([face('Rakkas',400,'rakkas.woff2'),face('Noto Naskh Arabic',500,'naskh-500.woff2'),face('Noto Naskh Arabic',700,'naskh-700.woff2'),face('Scheherazade New',400,'quran.woff2')])
    icon=''; p='light-caravan'
    if os.path.exists(os.path.join(O,p+'-icon-192.png')): icon='<link rel="apple-touch-icon" sizes="180x180" href="%s-icon-v2.png">\n<link rel="icon" type="image/png" href="data:image/png;base64,%s">'%(p,b64(os.path.join(S,'fonts','favicon.png')))
    html=rd('page.html'); parts={'<!--ICON-->':icon,'/*FONTS*/':fonts,'/*CSS*/':rd('style.css'),'/*BOOK*/':json.dumps(book,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')}
    for k in re.findall(r'/\*([A-Z0-9]+)\*/',html):
        if '/*%s*/'%k not in parts: parts['/*%s*/'%k]=rd('js/%s.js'%k.lower())
    for k,v in parts.items(): assert html.count(k)==1,k; assert '</script' not in v.lower(),k
    html=re.sub('|'.join(re.escape(k) for k in parts),lambda m:parts[m.group(0)],html)
    open(os.path.join(O,p+'.html'),'w',encoding='utf-8').write(html)
    print('built',p+'.html',len(html.encode())//1024,'KB',len(book['ch']),'chapters',len(book['he']),'companions')
    if os.path.exists(os.path.join(O,p,'voices','packs.json')): build_robo()
# ---- أرض الديناصورات (الضرب والقسمة حتى الإتقان): python3 src/build.py dino  ->  dino.html ----
# الصفحة هي src/dino/page.html ومعها style.css وخط src/dino/fonts/ (Marhey، رخصة SIL OFL) وكل ما في src/dino/js/. كل ما يُقال في js/lines.js
# الأصوات (حامد): python3 tools/dino-voices.py. الفحص: node tools/dino-check.js ثم node tools/dino-play.js
def build_dino():
    import base64, re
    S=os.path.join(R,'dino'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read(); b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
    face=lambda f,u:"@font-face{font-family:Marhey;font-weight:300 700;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(b64(os.path.join(S,'fonts',f)),u)
    fonts=face('marhey-arabic.woff2','U+0600-06FF,U+0750-077F,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE70-FEFC')+'\n'+face('marhey-latin.woff2','U+0000-00FF,U+2000-200B,U+2012-206F,U+2190-22FF')
    icon=''
    if os.path.exists(os.path.join(O,'dino-icon-v2.png')): icon='<link rel="apple-touch-icon" sizes="180x180" href="dino-icon-v2.png">\n<link rel="icon" type="image/png" href="data:image/png;base64,%s">'%b64(os.path.join(S,'fonts','favicon.png'))
    html=rd('page.html'); parts={'<!--ICON-->':icon,'/*FONTS*/':fonts,'/*CSS*/':rd('style.css')}
    for k in re.findall(r'/\*([A-Z0-9]+)\*/',html):
        if '/*%s*/'%k not in parts: parts['/*%s*/'%k]=rd('js/%s.js'%k.lower())
    for k,v in parts.items(): assert html.count(k)==1,k; assert '</script' not in v.lower(),k
    html=re.sub('|'.join(re.escape(k) for k in parts),lambda m:parts[m.group(0)],html)
    open(os.path.join(O,'dino.html'),'w',encoding='utf-8').write(html)
    print('built dino.html',len(html.encode())//1024,'KB')
    if 'dino' in ROBO.values(): build_robo()
# ---- فعلول يحوّل الأفعال: python3 src/build.py verbs  ->  verbs.html ----
# الصفحة هي src/verbs/page.html ومعها style.css وخطوط src/verbs/fonts/ (رخصة SIL OFL)، والأفعال من src/verbs/content.py، وقطع الحروف من glyphs.json (تصنعها tools/verbs-glyphs.py)، وكل ما في src/verbs/js/
# الأصوات (حامد): python3 tools/verbs-voices.py. الفحص: node tools/verbs-check.js ثم node tools/verbs-play.js
def build_verbs():
    import importlib.util, base64, re
    S=os.path.join(R,'verbs'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read(); b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
    spec=importlib.util.spec_from_file_location('verbs_content',os.path.join(S,'content.py'))
    content=importlib.util.module_from_spec(spec); spec.loader.exec_module(content)
    js=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    bank=content.load(); said=content.said(bank); assert not content.errors,'\n'.join(content.errors)
    cuts=json.load(open(os.path.join(S,'cuts.json'),encoding='utf-8'))
    for v in bank: v.update({'h':1} if all(v[k] in cuts for k in 'pma') else {})       # تُسمع صيغه الثلاث: منها فعل اليوم
    AR='U+0600-06FF,U+200C-200F,U+2190-2193'; LA='U+0020-005F,U+00A0-00FF,U+2010-2026'
    face=lambda name,w,f,u:"@font-face{font-family:'%s';font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(name,w,b64(os.path.join(S,'fonts',f)),u)
    fonts='\n'.join(face(n,w,'%s-%d%s.woff2'%(k,w,x),u) for n,k,W in (('Baloo Bhaijaan 2','baloo',(500,700)),('Verbs Naskh','naskh',(700,))) for w in W for x,u in (('',AR),('-p',LA)))
    icon=''; p='verbs'
    if os.path.exists(os.path.join(O,p+'-icon-192.png')): icon='<link rel="apple-touch-icon" sizes="180x180" href="%s-icon-v2.png">\n<link rel="icon" type="image/png" href="data:image/png;base64,%s">'%(p,b64(os.path.join(S,'fonts','favicon.png')))
    html=rd('page.html'); parts={'<!--ICON-->':icon,'/*FONTS*/':fonts,'/*CSS*/':rd('style.css'),'/*BOOK*/':js(bank),'/*SAID*/':js(said),'/*GLYPHS*/':rd('glyphs.json')}
    for k in re.findall(r'/\*([A-Z0-9]+)\*/',html):
        if '/*%s*/'%k not in parts: parts['/*%s*/'%k]=rd('js/%s.js'%k.lower())
    for k,v in parts.items(): assert html.count(k)==1,k; assert '</script' not in v.lower(),k
    html=re.sub('|'.join(re.escape(k) for k in parts),lambda m:parts[m.group(0)],html)
    open(os.path.join(O,p+'.html'),'w',encoding='utf-8').write(html)
    print('built',p+'.html',len(html.encode())//1024,'KB',len(bank),'verbs')
    if p in ROBO.values(): build_robo()
# ---- روبو يشرح الإملاء (الألف والهمزتان والتاء والهاء): python3 src/build.py imla  ->  robo-imla.html ----
# الصفحة هي src/imla/page.html ومعها style.css وخطّا src/imla/fonts/ (Noto Naskh Arabic للكلمات وChanga للشاشة، رخصة SIL OFL) وملفات src/imla/js/ بالترتيب في IMLA.
# الكلمات والشروح كلها في js/words.js وsay.js وlessons.js. الأصوات (براين): python3 tools/imla-voices.py. الفحص: node tools/imla-check.js ثم node tools/imla-play.js
IMLA=['words','letters','say','lessons','glyphs','art','base','sound','ui','scenes','views','quiz','write','play','games','bot','ask','pages','app']
def build_imla():
    import base64, re
    S=os.path.join(R,'imla'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read(); b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
    face=lambda n,f,w,u:"@font-face{font-family:%s;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')%s}"%(n,w,b64(os.path.join(S,'fonts',f)),';unicode-range:'+u if u else '')
    fonts='\n'.join([face('Naskh','naskh.woff2','400 700',''),face('Changa','changa-ar.woff2','200 800','U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFC'),face('Changa','changa-la.woff2','200 800','U+0020-007E,U+00AB,U+00BB,U+00D7,U+2013-2026,U+2212')])
    icon=''; p='robo-imla'
    if os.path.exists(os.path.join(O,p+'-icon-v2.png')): icon='<link rel="apple-touch-icon" sizes="180x180" href="%s-icon-v2.png">\n<link rel="icon" type="image/png" href="data:image/png;base64,%s">'%(p,b64(os.path.join(S,'fonts','favicon.png')))
    code='\n'.join(rd('js/%s.js'%k) for k in IMLA if os.path.exists(os.path.join(S,'js',k+'.js')) or k in IMLA[:11])
    parts={'<!--ICON-->':icon,'/*FONTS*/':fonts,'/*CSS*/':rd('style.css'),'/*CODE*/':code}; html=rd('page.html')
    for k,v in parts.items(): assert html.count(k)==1,k; assert '</script' not in v.lower(),k
    html=re.sub('|'.join(re.escape(k) for k in parts),lambda m:parts[m.group(0)],html)
    open(os.path.join(O,p+'.html'),'w',encoding='utf-8').write(html); print('built',p+'.html',len(html.encode())//1024,'KB')
    if p in ROBO.values(): build_robo()
# ---- مغامرة فنّوك (الضرب والقسمة: عشرة عوالم): python3 src/build.py fannouk  ->  fannouk.html ----
# الصفحة هي src/fannouk/index.html، ويوضع فيها كل ما تطلبه من css/ وjs/ (الخطوط داخل css/fonts.css: Baloo Bhaijaan 2 وMarhey، رخصة SIL OFL).
# رابط التشغيل يأخذ ملفات src/fannouk/ نفسها مفردة، وأصواته في voices/ لا في fannouk/voices/. الأصوات (براين): python3 tools/fannouk-voices.py. الفحص: node tools/fannouk-play.js
def build_fannouk():
    import base64, re
    S=os.path.join(R,'fannouk'); rd=lambda f:open(os.path.join(S,f),encoding='utf-8').read(); p='fannouk'
    def code(m):
        t=rd(m[1]); assert '</script' not in t.lower() and '<!--' not in t,m[1]; return '<script>\n'+t+'</script>'
    html=rd('index.html'); about=re.search(r'name="claude:search" content="([^"]*)"',html)[1].split('. ')[0]+'.'
    html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>\n'+rd(m[1])+'</style>',html)
    html=re.sub(r'<script src="([^"]+)"></script>',code,html); assert not re.search(r'(src|href)="(css|js)/',html)
    old="const DIR = 'voices';"; assert html.count(old)==1; html=html.replace(old,"const DIR = 'fannouk/voices';")
    head='<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="فنّوك">\n'
    head+=''.join('<meta property="og:%s" content="%s">\n'%x for x in (('title','مغامرة فنّوك'),('description',about),('type','website'),('url',B+p+'.html'),('image',B+p+'-icon-192.png')))
    if os.path.exists(os.path.join(S,'favicon.png')): head+='<link rel="apple-touch-icon" sizes="180x180" href="%s-icon-v2.png">\n<link rel="icon" type="image/png" href="data:image/png;base64,%s">\n'%(p,base64.b64encode(open(os.path.join(S,'favicon.png'),'rb').read()).decode())
    at='<meta name="theme-color"'; assert html.count(at)==1; html=html.replace(at,head+at)
    open(os.path.join(O,p+'.html'),'w',encoding='utf-8').write(html); print('built',p+'.html',len(html.encode())//1024,'KB')
for n in (sys.argv[1:] or list(APPS)+['ollie','genius','falcon','leveltest','wecan','wecan2','wecantest','read','science','sciencetest','sciencepaper','mission','typo','noor','dino','verbs','imla','fannouk','bathroom','bathroom2','smallbath']): build_bathroom() if n=='bathroom' else build_bathroom2() if n=='bathroom2' else build_smallbath() if n=='smallbath' else build_ollie() if n=='ollie' else build_genius() if n=='genius' else build_falcon() if n=='falcon' else build_leveltest() if n=='leveltest' else build_wecan() if n=='wecan' else build_wecan2() if n=='wecan2' else build_wecantest() if n=='wecantest' else build_read() if n=='read' else build_science() if n=='science' else build_sciencetest() if n=='sciencetest' else build_sciencepaper() if n=='sciencepaper' else build_mission() if n=='mission' else build_typo() if n=='typo' else build_noor() if n=='noor' else build_dino() if n=='dino' else build_verbs() if n=='verbs' else build_imla() if n=='imla' else build_fannouk() if n=='fannouk' else build_robo() if n=='robo' else build(n)
