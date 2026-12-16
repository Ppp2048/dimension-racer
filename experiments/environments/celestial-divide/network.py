"""Metres, Blender Z up. Oriented edges describe one continuous circulation."""
from math import atan2, cos, sin, hypot, pi, ceil
from bisect import bisect_left

HALF = 7
SOCKET = 18
# Position, height, orientation of local Y fork. Flipping the fork makes a merge.
NODES = {
    'Atlas': (-320,150,-5,-1),
    'Luna': (-320,-103,-8,1),
    'Dawn': (0, -236, 0, 1),
    'Lyra': (146, -86, 9, 1),
    'Vesper': (146, 86, 16, -1),
    'Zenith': (0, 236, 8, -1),
}

def socket(name):
    node, branch = name.split('.')
    x, y, z, flip = NODES[node]
    dx, dy = {'L':(-.6,.8), 'R':(.6,.8), 'Stem':(0,-1)}[branch]
    dy *= flip
    return (x+SOCKET*dx,y+SOCKET*dy,z,dx,dy)

# Hermite knots use the outgoing cubic Bezier handle as the last two values.
# Descent and rise are smooth at every platform and at the crest of each span.
EDGES = {
    'Aurora': ('Dawn.L','Zenith.L',66,62,
        [(-143,-94,-20,68),(-108,97,27,56)],12,[(.34,.66)]),
    'Sunrise': ('Dawn.R','Lyra.Stem',51,46,
        [(104,-164,31,14)],0,[]),
    'Iris': ('Lyra.L','Vesper.L',32,32,
        [(99,0,0,32)],2.4,[(.10,.90)]),
    'Halo': ('Lyra.R','Vesper.R',39,39,
        [(241,2,0,46)],-4,[]),
    'Twilight': ('Vesper.Stem','Zenith.R',52,44,
        [(93,172,-29,13)],0,[]),
    'Meridian': ('Zenith.Stem','Atlas.Stem',90,78,
        [(-147,365,-91,0)],7,[(.28,.55)]),
    'Solstice': ('Atlas.L','Luna.L',70,62,
        [(-433,0,0,-64)],-7,[]),
    'Eclipse': ('Atlas.R','Luna.R',62,63,
        [(-222,43,0,-59)],7,[(.30,.67)]),
    'Return': ('Luna.Stem','Dawn.Stem',83,92,
        [(-357,-235,3,-76),(-164,-375,95,0)],4,[])
}

def build_edge(spec):
    start,end,reach,tail,knots,rise,bridges = spec
    x,y,z0,u,v = socket(start)
    X,Y,z1,U,V = socket(end)
    knots = [(x,y,u*reach,v*reach),*knots,(X,Y,-U*tail,-V*tail)]
    points=[(x,y)]
    dist=[0.]
    for (a,b,da,db),(c,d,dc,dd) in zip(knots,knots[1:]):
        for j in range(1,301):
            t=j/300
            s=1-t
            def cubic(x,y,v,w):
                return s*s*s*x+3*s*s*t*(x+v)+3*s*t*t*(y-w)+t*t*t*y
            p,q=cubic(a,c,da,dc),cubic(b,d,db,dd)
            dist.append(dist[-1]+hypot(p-points[-1][0],q-points[-1][1]))
            points.append((p,q))
    length=dist[-1]
    def xy(d):
        i=max(1,bisect_left(dist,d))
        k=(d-dist[i-1])/(dist[i]-dist[i-1])
        return tuple(a+(b-a)*k for a,b in zip(points[i-1],points[i]))
    def at(d):
        d=max(0,min(length,d))
        f=d/length
        a,b=xy(max(0,d-.48))
        c,e=xy(min(length,d+.48))
        angle=atan2(v,u) if d==0 else atan2(-V,-U) if d==length else atan2(e-b,c-a)
        return (*xy(d),z0+(z1-z0)*f*f*(3-2*f)+rise*sin(pi*f)**2,angle)
    return length,at

def offset(p,side,dz=0):
    x,y,z,a=p
    return (x-sin(a)*side,y+cos(a)*side,z+dz)

def samples(routes):
    return {name:[at(min(i,length)) for i in range(ceil(length)+1)]
            for name,(length,at) in routes.items()}

def boundary(name):
    # Return the three open 14 m wide edges counterclockwise.
    ends=[]
    for tag in ['Stem','R','L']:
        x,y,z,u,v=socket(name+'.'+tag)
        p=(x,y,z,atan2(v,u))
        ends.append((offset(p,-HALF),offset(p,HALF)))
    if NODES[name][3]<0: ends.reverse()
    return ends
