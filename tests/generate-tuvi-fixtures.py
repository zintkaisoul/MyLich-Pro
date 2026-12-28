"""Optional development oracle: pip install --no-deps lasotuvi==0.1.2.
Run python tests/generate-tuvi-fixtures.py from MyLich root.
Reference output from original Python source, not from JavaScript.
Uses synthetic dates only. Upstream license in libs/lasotuvi/LICENSE.
"""
import json
from pathlib import Path
from lasotuvi.App import lapDiaBan
from lasotuvi.DiaBan import diaBan
from lasotuvi.AmDuong import ngayThangNam, timCuc, nguHanh
from datetime import date

def example(d, hour, sex):
    lunar = [int(x) for x in ngayThangNam(d.day,d.month,d.year,True,7)]
    day,month,year,leap = lunar
    board = lapDiaBan(diaBan,day,month,year,hour,sex,False,7)
    can = (year+6)%10+1
    return dict(date=d.isoformat(),hour=hour-1,sex="male" if sex==1 else "female",
                lunar=lunar,menh=board.cungMenh,than=board.cungThan,
                cuc=nguHanh(timCuc(board.cungMenh,can))['cuc'],
                stars=[sorted(s['saoID'] for s in p.cungSao) for p in board.thapNhiCung[1:]],
                dai=[p.cungDaiHan for p in board.thapNhiCung[1:]],
                tieu=[p.cungTieuHan for p in board.thapNhiCung[1:]],
                tuan=[p.cungSo for p in board.thapNhiCung[1:] if getattr(p,'tuanTrung',False)],
                triet=[p.cungSo for p in board.thapNhiCung[1:] if getattr(p,'trietLo',False)])

cases=[]
for i in range(60):
    y=1960+i
    d=date(y,i%12+1,(i*7)%28+1)
    for sex in (1,-1):
        cases.append(example(d,(i*5+(0 if sex==1 else 3))%12+1,sex))
for d in (date(1990,6,1),date(2000,2,29),date(2023,3,22),date(2023,4,10),date(2024,2,9),date(2024,2,10),date(2025,7,25),date(2026,12,28)):
    for sex in (1,-1):
        cases.append(example(d,1,sex))
out=Path(__file__).parent/'fixtures'/'lasotuvi-0.1.2.json'
out.write_text(json.dumps({'source':'lasotuvi==0.1.2 (MIT), Python reference, UTC+7','cases':cases},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print(len(cases),'fixtures',out)
