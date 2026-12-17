"""ELIS demo ammunition audit. Python 3.11, standard library only.
The greedy search measures resource feasibility under a policy, not human wins.
"""
from functools import lru_cache
from random import Random

# Damage masks relative to X, in tie-breaking order.
HEADS = [
    (".#./#X#/.#.", 9), ("#/X/#/#", 6), ("X#/##", 6),
    ("#...#/.#.#./..X..", 4), ("###/#X#/###", 4),
    ("#/#/X/#/#", 4), ("..#../..#../##X##/..#../..#..", 3),
    ("#####/##X##", 3),
]
BODY = ".##../#####/#####/####./.###."
METAL = "B1 C1 B2 D2 C3 E3 C4".split()
CERAMIC = "C2 B3 D3 C5".split()

def mask(pattern, x=0, y=0):
    return sum(1 << (5*(j+y)+i+x) for j,row in enumerate(pattern.split("/"))
               for i,ch in enumerate(row) if ch in "#X" and 0<=i+x<5 and 0<=j+y<5)

def targets(pattern):
    dx,dy = next((x,y) for y,row in enumerate(pattern.split("/"))
                 for x,ch in enumerate(row) if ch=="X")
    return [mask(pattern,x-dx,y-dy) for x in range(5) for y in range(5)]

def armor(cells):
    return sum(1 << (ord(c[0])-65+5*(int(c[1])-1)) for c in cells)

SHAPES = [targets(pattern) for pattern,_ in HEADS]
SPECIAL = [armor(METAL), armor(CERAMIC), 0]
NORMAL = mask(BODY) & ~(SPECIAL[0] | SPECIAL[1])

@lru_cache(None)
def choices(grid):
    options=[]
    for h,shapes in enumerate(SHAPES):
        for s,material in enumerate(SPECIAL):
            available = grid & (NORMAL | material)
            hits = max((area & available for area in shapes),key=int.bit_count)
            if hits:
                extra = (hits & material).bit_count()
                penalty = 1.5 if s != 2 and not extra else 0
                options.append((h,s,hits,hits.bit_count(),2*extra,penalty))
    return options

def run(count,ap,rng,frag=9,std=12):
    boards=[mask(BODY)]*count
    ammo=[ap,frag,std]
    heads=[qty for _,qty in HEADS]
    while any(boards):
        best=-10
        for i,grid in enumerate(boards):
            for h,s,hits,n,bonus,cost in choices(grid):
                if heads[h] and ammo[s]:
                    score=n+rng.uniform(0,2)+bonus-cost
                    if score>best:
                        best=score
                        shot=i,h,s,hits
        if best<0:
            return sum(board.bit_count() for board in boards)
        i,h,s,hits=shot
        boards[i]^=hits
        heads[h]-=1
        ammo[s]-=1
    return 0

# (hunter, head index, shell index, aim). Column A to E, row 1 to 5.
PLAN = [
    (1, 4, 0, 'D3'),
    (1, 6, 1, 'D5'),
    (1, 4, 1, 'B3'),
    (1, 0, 0, 'B1'),
    (2, 0, 1, 'C5'),
    (2, 7, 0, 'C2'),
    (2, 0, 1, 'C3'),
    (2, 7, 0, 'C4'),
    (3, 4, 0, 'D3'),
    (3, 6, 1, 'D5'),
    (3, 0, 1, 'B2'),
    (3, 2, 0, 'B1'),
    (3, 2, 2, 'A3'),
    (4, 0, 0, 'B1'),
    (4, 0, 0, 'B4'),
    (4, 0, 1, 'C3'),
    (4, 0, 1, 'D5'),
    (4, 7, 0, 'C3'),
    (5, 0, 0, 'D4'),
    (5, 5, 0, 'B3'),
    (5, 6, 1, 'C3'),
    (5, 4, 0, 'D2'),
    (5, 5, 2, 'A2'),
]

def verify():
    ammo = [12, 9, 12]
    heads = [qty for _,qty in HEADS]
    boards = [mask(BODY)]*5
    assert len(PLAN)==23
    for n,h,s,aim in PLAN:
        idx=(ord(aim[0])-65)*5+int(aim[1])-1
        hits=SHAPES[h][idx] & boards[n-1] & (NORMAL | SPECIAL[s])
        assert hits and heads[h]>0 and ammo[s]>0
        heads[h]-=1
        ammo[s]-=1
        boards[n-1]^=hits
    assert not any(boards) and ammo==[0,0,10]
    return ammo

if __name__=="__main__":
    print("23-shot replay: shells left",verify())
    print("hunters,AP,FRAG,STD,cleared,runs,min_left,mean_left")
    original=[(4,12,9),(5,12,9),(5,16,9),(5,20,9),(5,16,10),(5,16,12),(5,12,12),(4,16,12)]
    controls=[(5,16,9,8),(5,17,9,7),(5,16,10,7),(5,15,10,8),(5,15,11,7)]
    for count,ap,frag,std in [(*v,12) for v in original]+controls:
        rng=Random(7)
        left=[run(count,ap,rng,frag,std) for _ in range(3000)]
        print(count,ap,frag,std,left.count(0),len(left),min(left),round(sum(left)/len(left),3),sep=",",flush=True)

    print("Reverse aim tie order (E5 to A1)")
    for shapes in SHAPES:
        shapes.reverse()
    choices.cache_clear()
    for ap,frag,std in [(12,9,12),(16,10,7),(15,11,7)]:
        rng=Random(7)
        left=[run(5,ap,rng,frag,std) for _ in range(3000)]
        print(5,ap,frag,std,left.count(0),len(left),min(left),round(sum(left)/len(left),3),sep=",",flush=True)
