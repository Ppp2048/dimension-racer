"""Metres, Blender Z up. Oriented edges describe one continuous circulation."""
from math import atan2, cos, sin, hypot, pi, ceil
from bisect import bisect_left

HALF = 7
SOCKET = 18
# Position, height, orientation of local Y fork. Flipping the fork makes a merge.
NODES = {
 'Delta':(0,-246,7,1), 'Headwaters':(-12,267,23,-1),
 'Reed':(183,-116,10,1), 'Orchid':(198,119,18,-1),
 'Mist':(-337,238,8,-1), 'Basin':(-352,28,-2,1),
 'Kapok':(-340,-99,-4,-1), 'Cove':(-303,-333,5,1)
}

def socket(name):
    node, branch = name.split('.')
    x, y, z, flip = NODES[node]
    dx, dy = {'L':(-.6,.8), 'R':(.6,.8), 'Stem':(0,-1)}[branch]
    dy *= flip
    return (x+SOCKET*dx,y+SOCKET*dy,z,dx,dy)

# start, end, tangent lengths, internal Bezier knots with handles, extra rise, timber intervals
EDGES = {
 'Temple':('Delta.L','Headwaters.L',63,64,
      [(-94,-129,-6,59),(-54,3,6,51),(-89,151,15,55)],8,[]),
 'Estuary':('Delta.R','Reed.Stem',57,49,[(114,-197,44,12)],-2,[(.32,.8)]),
 'Fig':('Reed.L','Orchid.L',38,40,[(117,-22,7,47)],4.5,[]),
 'Lagoon':('Reed.R','Orchid.R',70,56,[(308,22,-5,66)],-7,[(.18,.68)]),
 'Summit':('Orchid.Stem','Headwaters.R',61,47,[(110,210,-49,9)],5,[]),
 'Ridge':('Headwaters.Stem','Mist.Stem',113,101,[(-127,385,-69,-9),(-253,362,-61,-5)],5,[]),
 'Cloud':('Mist.L','Basin.L',63,54,[(-454,138,-13,-48)],4,[]),
 'Grotto':('Mist.R','Basin.R',48,60,[(-269,146,-4,-44)],-3,[]),
 'Narrows':('Basin.Stem','Kapok.Stem',44,43,[],1,[]),
 'Gorge':('Kapok.L','Cove.L',76,53,[(-479,-220,9,-77)],8,[(.28,.68)]),
 'Fern':('Kapok.R','Cove.R',57,52,[(-226,-200,5,-51)],2,[]),
 'Floodplain':('Cove.Stem','Delta.Stem',87,86,[(-192,-443,74,-4),(-60,-389,49,29)],-6,[])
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
