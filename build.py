"""Compile the independent multilingual help center with Python 3.9+."""
from pathlib import Path
import json, re, html, shutil, base64, sys
ROOT=Path(__file__).resolve().parent
def read(path): return (ROOT/path).read_text(encoding='utf8')
def jsonfile(path):return json.loads(read(path))
def inline(t):
 t=html.escape(t)
 t=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',t)
 t=re.sub(r'`([^`]+)`',r'<code>\1</code>',t)
 return re.sub(r'(?<![A-Za-z0-9])([SGDOMAUL]-\d\d)(?![A-Za-z0-9])',r'<a href="#g/\1">\1</a>',t)
def render(s):
 lines=s.splitlines();o=[];kind='';toc=[]
 for line in lines+['']:
  t=line.strip()
  k='table' if t.startswith('|') else 'ol' if re.match(r'^\d+\. ',t) else 'ul' if t.startswith('- ') else ''
  if line.startswith('   ') and kind in ['ol','ul'] and not k:
   o[-1]=o[-1][:-5]+' '+inline(t)+'</li>';continue
  if k!=kind:
   if kind:o.append('</tbody></table></div>' if kind=='table' else '</'+kind+'>')
   if k:o.append('<div class="table"><table>' if k=='table' else '<'+k+'>')
   kind=k
  if not t:continue
  if k=='table':
   if re.fullmatch(r'[ :|-]+',t):continue
   header=o[-1].endswith('<table>');tag='th' if header else 'td'
   o.append(('<thead>' if header else '')+'<tr>'+''.join('<'+tag+'>'+inline(cell.strip())+'</'+tag+'>' for cell in t.strip('|').split('|'))+'</tr>'+('</thead><tbody>' if header else ''))
  elif k:o.append('<li>'+inline(t.split(' ',1)[1])+'</li>')
  elif t.startswith('## '):
   toc.append(t[3:]);o.append('<h2 id="h'+str(len(toc))+'">'+inline(t[3:])+'</h2>')
  elif t.startswith('### '):o.append('<h3>'+inline(t[4:])+'</h3>')
  elif t.startswith('> '):o.append('<blockquote>'+inline(t[2:])+'</blockquote>')
  else:o.append('<p>'+inline(t)+'</p>')
 return ''.join(o),toc
data={k:jsonfile('content/'+k+'.json') for k in ['demos','paths','releases','notes','aliases','landing','intents','feedback']}
assert set(data['feedback'])=={'zh','en','ko','th','vi'}
assert len(set(data['feedback'].values()))==5
for form in data['feedback'].values():
 assert re.fullmatch(r'https://qjphu5vphyf4[.]jp[.]larksuite[.]com/share/base/shr[a-zA-Z0-9]+',form)
data['icons']=jsonfile('src/icons.json')
data['guides']={}
for f in sorted((ROOT/'content/guides').glob('*.md')):
 _,top,s=f.read_text().split('---',2)
 d=dict(r.split(': ',1) for r in top.strip().splitlines())
 assert d['id']==f.stem
 d['roles']=[x.strip() for x in d['roles'].split(',')]
 d['body'],d['toc']=render(s)
 d['minutes']=max(1,round(len(s)/380))
 data['guides'][f.stem]=d
data['issues']=[s.split('|') for s in read('content/issues.txt').strip().splitlines() if s.strip()]
ids=set(data['guides'])
for k in ['notes','aliases','demos']: assert set(data[k])<=ids
for row in data['issues']:assert len(row)==9 and row[3] in ids,row
for p in data['paths']:assert set(p[3].split())<=ids
for p in data['releases']:assert p[-1] in ids
for d in data['guides'].values():
 assert set(re.findall(r'#g/([A-Z]-\d+)',d['body']))<=ids,d['id']
 assert d['toc'],d['id']
 assert d['body'].count('<table>')==d['body'].count('</table>')
out=ROOT/('web' if '--web' in sys.argv else 'dist' if '--hosted' in sys.argv else 'offline');out.mkdir(exist_ok=True)
data['movies']={}
data['posters']={}
for id,steps in data['demos'].items():
 f=ROOT/'src/media'/(id+'.mp4')
 assert f.stat().st_size>1000 and all(len(s)==3 for s in steps)
 data['posters'][id]='data:image/jpeg;base64,'+base64.b64encode(f.with_suffix('.jpg').read_bytes()).decode('ascii')
 data['movies'][id]='data:video/mp4;base64,'+base64.b64encode(f.read_bytes()).decode('ascii')
from locales import compile_packs
data['packs']=compile_packs(data,render)
practices=[line.split('|') for line in read('content/practice.txt').splitlines() if line]
assert {r[0] for r in practices}==ids and len(practices)==len(ids)
from locales import catalog
for n,pack in enumerate([data,*data['packs'].values()]):
 brief=catalog('practice',n) if n else None
 if brief: assert set(brief)==ids
 for key,q,tip,check,link in practices:
  assert link in ids and link!=key
  page=pack['guides'][key]
  page['practice']=['',brief[key],'',link] if n else [q,tip,check,link]
 pack['decisions']={'stage':[],'action':[],'intent':[]}
 for line in read('content/decisions.txt').splitlines():
  category,label,advice,*translations=line.split('|')
  assert len(translations)==4
  pair=translations[n-1].split('^') if n else [label,advice]
  assert len(pair)==2 and all(pair)
  pack['decisions'][category].append(pair)
 assert [len(a) for a in pack['decisions'].values()]==[10,13,3]
 pack['journey']=[]
 for block in read('content/journey.txt').strip().split('\n\n'):
  meta,*versions=block.splitlines()
  first,second,answer=meta.split()
  assert len(versions)==5 and {first,second}<=ids and answer in ('0','1')
  fields=versions[n].split('|')
  assert len(fields)==7 and all(fields)
  if n:assert not re.search('[一-龥]',''.join(fields))
  pack['journey'].append([[first,second],int(answer),*fields])
 assert len(pack['journey'])==6
 pack['stories']=[]
 for line in read('content/stories.txt').splitlines():
  links,*translations=line.split('|')
  links=links.split()
  fields=translations[n].split('^')
  assert len(links)==4 and set(links)<=ids and len(translations)==5 and len(fields)==8
  pack['stories'].append([links,*fields])
 assert len(pack['stories'])==5
 if n:
  assert not re.search('[一-龥]',json.dumps([pack['stories'],pack['decisions'],brief],ensure_ascii=False))
 for key,guide in pack['guides'].items():
  extra=' '.join(guide['practice'][:3])
  if key=='S-03':extra+=' '+ ' '.join(' '.join(x) for arr in pack['decisions'].values() for x in arr)
  guide['minutes']=max(1,round((len(re.sub('<[^>]+>','',guide['body']))+len(extra))/(380 if n==0 else 620)))
longscenes={'L-02','L-03'}|{r.split('|')[0] for r in read('content/scenes.txt').splitlines() if r}
for key,pattern,*detail in data['intents']:
 assert key in ids and pattern
 if detail:
  field,i=detail[0].split('-')
  assert key=='S-03' and int(i)<len(data['decisions'][field])
lp=data['landing']
for goal in ['lead','pay']:
 plan=lp[goal]
 assert len(plan['steps'])==6 and len(plan['check'])==5
 assert all(set(row[1:])<=ids for row in plan['steps'])
 assert all(data['issues'][n][0]=='渠道与投放' for n in plan['issues'])
 assert all(k in pack['ui'] for pack in data['packs'].values() for k in plan['check']+[row[0] for row in plan['steps']])
assert set(lp['films'])<=set(data['demos'])
data['seconds']={key:(6 if key in longscenes else 4) for key in data['demos']}
if '--web' in sys.argv or '--hosted' in sys.argv:
 # Load only the current movie on the hosted site. The default build stays portable.
 for locale,pack in [('zh',data),*data['packs'].items()]:
  for key in pack['movies']:
   for field,ext in [('movies','mp4'),('posters','jpg')]:
    path=Path('media')/(locale if locale!='zh' else '')/(key+'.'+ext)
    (out/path).parent.mkdir(exist_ok=True,parents=True)
    shutil.copyfile(ROOT/'src'/path,out/path)
    pack[field][key]=path.as_posix()
template=read('src/base.html').replace('__STYLE__',read('src/style.css')).replace('__ART__',read('src/island.svg')).replace('__APP__',read('src/language.js')+'\n'+read('src/learn.js')+'\n'+read('src/player.js')+'\n'+read('src/feedback.js')+'\n'+read('src/help.js')+'\n'+read('src/scenarios.js')+'\n'+read('src/landing.js')+'\n'+read('src/journey.js')+'\n'+read('src/app.js'))
data['license']=read('src/LUCIDE-LICENSE.txt')
(out/'index.tmp').write_text(template.replace('__DATA__',json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')),encoding='utf8')
(out/'index.tmp').replace(out/'index.html')
print('Languages',len(data['packs'])+1,'Guides',len(ids),'issues',len(data['issues']),'demos',len(data['movies']),'paths',len(data['paths']))
