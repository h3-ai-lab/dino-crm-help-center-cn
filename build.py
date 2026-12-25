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
 return re.sub(r'(?<![A-Za-z0-9])([SGDOMAU]-\d\d)(?![A-Za-z0-9])',r'<a href="#g/\1">\1</a>',t)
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
data={k:jsonfile('content/'+k+'.json') for k in ['demos','paths','releases','notes','aliases']}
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
longscenes={r.split('|')[0] for r in read('content/scenes.txt').splitlines() if r}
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
template=read('src/base.html').replace('__STYLE__',read('src/style.css')).replace('__ART__',read('src/island.svg')).replace('__APP__',read('src/language.js')+'\n'+read('src/learn.js')+'\n'+read('src/player.js')+'\n'+read('src/help.js')+'\n'+read('src/app.js'))
data['license']=read('src/LUCIDE-LICENSE.txt')
(out/'index.tmp').write_text(template.replace('__DATA__',json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')),encoding='utf8')
(out/'index.tmp').replace(out/'index.html')
print('Languages',len(data['packs'])+1,'Guides',len(ids),'issues',len(data['issues']),'demos',len(data['movies']),'paths',len(data['paths']))
