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

def run(count,ap,rng,frag=9):
    boards=[mask(BODY)]*count
    ammo=[ap,frag,12]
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

if __name__=="__main__":
    print("hunters,AP,FRAG,cleared,runs,min_left,mean_left")
    for count,ap,frag in [(4,12,9),(5,12,9),(5,16,9),(5,20,9),(5,16,10),(5,16,12),(5,12,12),(4,16,12)]:
        rng=Random(7)
        left=[run(count,ap,rng,frag) for _ in range(3000)]
        print(count,ap,frag,left.count(0),len(left),min(left),round(sum(left)/len(left),3),sep=",",flush=True)
