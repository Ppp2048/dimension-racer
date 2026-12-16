"""Metres, Blender Z up. Oriented edges describe one continuous circulation."""
from math import atan2, cos, sin, hypot, pi, ceil
from bisect import bisect_left

HALF = 7
SOCKET = 18
# Position, height, orientation of local Y fork. Flipping the fork makes a merge.
NODES = {
    'Nib':(0,-300,0,1), 'Quill':(156,-155,3,1),
    'Spire':(154,156,11,-1), 'Crown':(0,300,6,-1),
    'Mill':(-315,175,-4,-1), 'Bind':(-343,-102,-9,1)
}

def socket(name):
    node, branch = name.split('.')
    x, y, z, flip = NODES[node]
    dx, dy = {'L':(-.6,.8), 'R':(.6,.8), 'Stem':(0,-1)}[branch]
    dy *= flip
    return (x+SOCKET*dx,y+SOCKET*dy,z,dx,dy)

# Hermite knots use the outgoing cubic Bezier handle as the last two values.
# Descent and rise are smooth at every platform and at the crest of each span.
# The last list specifies the blank / emerging linework intervals.
EDGES = {
    'Skyline':('Nib.L','Spire.L',62,58,
        [(-119,-157,0,74),(7,8,56,45)],15,[(.16,.42)]),
    'Margin':('Nib.R','Quill.Stem',53,49,
        [(87,-235,29,15)],0,[]),
    'Underlay':('Quill.L','Crown.L',61,75,
        [(-10,-5,-64,47),(-112,139,0,64)],-12,[(.59,.86)]),
    'Folio':('Quill.R','Spire.R',67,61,
        [(322,-52,19,57),(278,78,-46,20)],11,[(.35,.87)]),
    'Chapter':('Spire.Stem','Crown.R',46,51,
        [(96,241,-26,11)],0,[]),
    'Fold':('Crown.Stem','Mill.Stem',79,74,
        [(-125,423,-84,0),(-287,318,-18,-43)],8,[(.12,.34)]),
    'Viaduct':('Mill.L','Bind.L',55,52,
        [(-452,51,-28,-59),(-449,-66,39,-16)],7,[]),
    'Spiral':('Mill.R','Bind.R',65,67,
        [(-269,42,-12,-47)],-6,[(.26,.68)]),
    'Tail':('Bind.Stem','Nib.Stem',56,72,
        [(-288,-233,4,-69),(-192,-388,69,0),(-62,-402,39,22)],9,[(.26,.48)])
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
