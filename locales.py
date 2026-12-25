"""Compile the offline language packs. Keys and case order follow the Chinese catalog."""
from pathlib import Path
import re, base64, json
from collections import defaultdict

ROOT = Path(__file__).resolve().parent
CODES = ('zh','en','ko','th','vi')

def rows(key):
    path = ROOT/'content/i18n'/(key+'.txt')
    for line in path.read_text(encoding='utf8').splitlines():
        if line:
            fields=line.split('|')
            assert len(fields)==5, (key,line)
            yield fields

def catalog(key,n):
    data={}
    for row in rows(key):
        assert row[0] not in data, row[0]
        data[row[0]]=row[n]
    return data

def compile_packs(source, render):
    packs={}
    for n,lang in enumerate(CODES[1:],1):
        ui=catalog('ui',n)
        video={**catalog('video',n),**catalog('fields',n)}
        guides=catalog('guides',n)
        notes=catalog('notes',n)
        issues=list(rows('issues'))
        logs=catalog('log',n)
        assert set(guides)==set(source['guides'])
        assert len(issues)==len(source['issues'])
        pack=dict(ui=ui,guides={},movies={},posters={},demos=defaultdict(list),
                  notes={},aliases={},issues=[],releases=[],paths=[])
        parts={}
        for key,base in source['guides'].items():
            title,summary,*steps=guides[key].split(';')
            parts[key]=[summary,*steps]
            assert len(steps)>=2 and all(parts[key]) and title,key
            md='## '+ui['操作步骤']+'\n\n'+'\n'.join(f'{i}. {v}' for i,v in enumerate(steps,1))
            body,toc=render(md)
            pack['guides'][key]=dict(base,title=title,summary=summary,body=body,toc=toc,
                                     roles=[ui[v] for v in base['roles']],module=ui[base['module']])
            pack['aliases'][key]=base['title']+' '+source['aliases'].get(key,'')
        for row in rows('steps'):
            key=row[0]
            index=len(pack['demos'][key])
            tab=source['demos'][key][index][0]
            label,caption=row[n].split(':',1)
            pack['demos'][key].append([video[tab],label,caption])
        assert set(pack['demos'])==set(source['demos'])
        for key,steps in pack['demos'].items():
            assert len(steps)==len(source['demos'][key])
            for dest,ext,mime in [('movies','mp4','video/mp4'),('posters','jpg','image/jpeg')]:
                f=ROOT/'src/media'/lang/(key+'.'+ext)
                pack[dest][key]='data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()
        for key,text in notes.items():
            status={'S-07':'需要授权','A-02':'已确认','S-10':'已上线','S-04':'暂缓上线'}.get(key,'核对范围')
            pack['notes'][key]=[ui[status],text]
        for role,name,_,ids,icon in source['paths']:
            summary=' → '.join(pack['guides'][k]['title'] for k in ids.split()[::len(ids.split())-1])
            pack['paths'].append([ui[role],ui[name],summary,ids,icon])
        for i,(date,state,_,__,key) in enumerate(source['releases']):
            title,body=logs[str(i)].split(';')
            pack['releases'].append([date,ui[state],title,notes.get(body,body),key])
        for record,row in zip(source['issues'],issues):
            cat,_,__,key,*rest,owner=record
            assert key==row[0],key
            title,question,y,no=row[n].split(';')
            answer=lambda text:parts[key][int(text)] if text.isdigit() else text
            admin=ui['请先核查角色、业务线、筛选范围与记录时间。']
            pack['issues'].append([ui[cat],title,question,key,question,answer(y),answer(no),admin,ui[owner]])
            pack['aliases'][key]+=' '+title
        check={k:v for k,v in pack.items() if k not in ('aliases','posters','movies','ui')}
        assert not re.search('[一-龥]',json.dumps(check,ensure_ascii=False)),lang
        packs[lang]=pack
    return packs
