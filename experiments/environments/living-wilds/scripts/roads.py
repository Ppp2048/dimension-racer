from kit import *

def bridge(name,L,at):
    deck,trim,side,base=Part(),Part(),Part(),Part()
    spans=EDGES[name][-1]
    N=ceil(L/2.8)
    rows=[at(L if i==N else i*L/N) for i in range(N+1)]
    def plank(a,b,u,v,h,m):
        trim.sheet([offset(a,u,h),offset(b,u,h),offset(b,v,h),offset(a,v,h)],m)
    for j,(a,b) in enumerate(zip(rows,rows[1:])):
        t=(j+.5)/N
        rope=any(l<t<r for l,r in spans)
        deck.sheet([offset(a,-7),offset(b,-7),offset(b,7),offset(a,7)],bark if rope else stone)
        deck.sheet([offset(a,7,-1.2),offset(b,7,-1.2),offset(b,-7,-1.2),offset(a,-7,-1.2)],bark if rope else rock)
        if rope:
            for k in range(4):
                u=at((j+k/4+.009)*L/N)
                v=at((j+(k+1)/4-.009)*L/N)
                plank(u,v,-6.35,6.35,.03,timber if j%3!=k else wood)
        else:
            u,v=at((j+.009)*L/N),at((j+.991)*L/N)
            cuts=[-6.22]+[i+(.62 if j%2 else -.62)+R(-.29,.29) for i in (-4,-1.35,1.35,4)]+[6.22]
            for l,r in zip(cuts,cuts[1:]):plank(u,v,l+.016,r-.016,.028,rng.choice(tiles))
            if j%3==1:plank(a,b,-.105,.105,.056,thread)
        for sign in [-1,1]:
            x=7*sign
            panel=[offset(a,x,-1.2),offset(b,x,-1.2),offset(b,x),offset(a,x)]
            deck.sheet(panel if sign<0 else panel[::-1],wood if rope else stone)
            plank(a,b,sign*5.86-.045,sign*5.86+.045,.052,thread if j%11!=0 else moss)
            if rope:
                side.line(offset(a,sign*6.5,-1),offset(a,sign*6.5,1.7),.18,bark)
                for h in [.5,1.39]:
                    side.line(offset(a,sign*6.5,h),offset(b,sign*6.5,h),.104,wood)
            elif j%7!=0:
                pt=at(t*L)
                side.box(*offset(pt,sign*6.64,0),L/N-.055,.7,.63 if j%5 else .95,stone if j%4 else limestone,pt[3])
                if j%4==3:side.box(*offset(pt,sign*6.64,.63),L/N-.14,.66,.09,moss,pt[3])
    for l,r in spans:
        for t in [l,r]:
            pt=at(t*L)
            for sign in [-1,1]:
                for z,w,h,m in [(-1,2.5,2,stone),(1,1.7,8,limestone),(9,2.2,.7,stone),(9.7,1.3,.76,moss)]:
                    side.box(*offset(pt,sign*7.7,z),w,w,h,m,pt[3])
                base.drum(*offset(pt,sign*7.7,0),[(-56,2.8),(0,1.1)],rock,7)
        for sign in [-1,1]:
            pts=[offset(at((l+(r-l)*j/32)*L),sign*7.2,8.5-6*sin(pi*j/32)) for j in range(33)]
            side.tube(pts,[.22]*33,bark,5)
            for j in range(1,32):side.line(pts[j],offset(at((l+(r-l)*j/32)*L),sign*6.62,0),.079,wood)
    count=ceil(L/33)
    for j in range(count):
        t=(j+.5)/count
        if any(l<t<r for l,r in spans):continue
        pt=at(t*L)
        for z,w,h,m in [(-59,6.5,52,rock),(-7,8.2,3,stone),(-4,10,2.6,rock),(-2,11.2,.99,stone)]:
            base.box(*offset(pt,0,z),w,w,h,m,pt[3])
        if name in ('Temple','Fig','Grotto','Floodplain'):
            # Root buttresses follow the rising deck, outside its driving envelope.
            for sign in [-1,1]:
                ps=[offset(at(t*L+q),sign*(6.97+.56*sin(q*.27+j)),-1.38+.8*sin(q*.38+j)) for q in range(-17,18,3)]
                side.tube(ps,[.59]*len(ps),wood,5)
                ps=[offset(at(t*L+q),sign*5.15,-1.45-11*(abs(q)/16)**3) for q in range(-16,17,4)]
                base.tube(ps,[1.05]*len(ps),bark,5)
    for p,l in [(deck,'Deck'),(trim,'Paving'),(side,'Edge'),(base,'Piers')]:
        p.finish(name+' '+l,'01 Roads / '+name,rows[0][:3])
for key,(L,at) in routes.items():bridge(key,L,at)

# Open sides exactly match the span cross sections. Recess each closed corner.
for name,(x,y,z,flip) in NODES.items():
    p=Part()
    edges=boundary(name)
    for i,(a,b) in enumerate(edges):
        c=edges[(i+1)%3][0]
        p.mesh([(x,y,z),a,b],[(0,1,2)],road)
        start=Vector(b);end=Vector(c)
        control=Vector((x,y,z))*.58+(start+end)*.21
        last=start
        for j in range(1,11):
            t=j/10
            point=start*(1-t)**2+control*(2*t*(1-t))+end*t*t
            p.mesh([(x,y,z),last,point],[(0,1,2)],road)
            v=point-last;mid=(last+point)*.5
            p.box(*mid,v.length+.03,.39,.82,stone,atan2(v.y,v.x))
            p.box(mid.x,mid.y,z+.82,v.length+.03,.42,.11,moss,atan2(v.y,v.x))
            last=point
    p.drum(x,y,z,[(-46,16),(-2,19),(-.06,19)],rock,32)
    p.drum(x,y,z,[(.005,2.15),(.02,2.15)],thread,24)
    p.drum(x,y,z,[(.021,1.95),(.028,1.95)],stone,24)
    p.finish('Junction '+name,'02 Junctions',(x,y,z))
