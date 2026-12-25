"""Build localized storyboards from the checked guide paths and fields."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
content=root/'content'
l=content/'i18n'
def rows(p):return [r.split('|') for r in p.read_text().splitlines() if r]
scenes=rows(content/'scenes.txt')
dictionary={r[0]:r for f in ['video','fields'] for r in rows(l/(f+'.txt'))}
guides={r[0]:r for r in rows(l/'guides.txt')}
ids={r[0] for r in scenes}
base=json.loads((content/'demos.json').read_text())
steps=[r for r in rows(l/'steps.txt') if r[0] not in ids]
menu='修改试听课等级 更新跟进 重新分配线索 添加会员时长 维护拉新关系 登记社媒推荐 新建好友推荐 创建专属支付链接 退回公海'.split()
for ident,module,section,tab,mode,filters,cols,vals,pos,a,b in scenes:
    col=cols.split(',')
    f,j,k=map(int,pos.split(','))
    assert len(col)==len(vals.split(','))
    labels=[tab,filters.split(',')[f],col[k] if mode!='menu' else tab]
    if mode=='menu':labels=[tab,menu[j],menu[k] if ident!='M-11' else '社媒推荐']
    if mode=='plain':labels[1]=col[j]
    if mode=='bulk':labels[2]='已选 2 条'
    if mode=='columns':labels[2]='自定义列'
    if mode=='queues':labels[1:]=['P0 – P3','P4 – P6']
    if ident=='O-02':labels[2]='支付动态'
    if ident=='D-01':labels[2]='转化明细'
    if ident=='D-02':labels[2]='跟进情况'
    if ident=='S-18':labels[2]='规则设置'
    if mode=='form':labels[2]={'M-03':'规则价格','M-13':'落地页名称','M-08':'有效期','M-06':'有效期'}[ident]
    name=' → '.join(dict.fromkeys([module,section,tab]))
    base[ident]=[[tab,labels[i],text] for i,text in enumerate([name,a,b])]
    for i,key in enumerate(labels):
        def desc(n):
            phrases=guides[ident][n].split(';')
            caption=phrases[i+1]
            return dictionary.get(key,[key]*5)[n]+':'+caption
        steps.append([ident]+[desc(n) for n in range(1,5)])
(content/'demos.json').write_text(json.dumps(base,ensure_ascii=False,indent=1)+'\n')
(l/'steps.txt').write_text('\n'.join('|'.join(r) for r in steps)+'\n')
print(len(base),len(steps))
