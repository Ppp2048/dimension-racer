"""Asgard waterfront architecture. Run citadel.py with -- --wards to bake."""
from math import pi, sin, cos

def build(k):
    # Reuse the stone cutters, ornament UVs and AO bake of the main citadel.
    box,cut,turn,at=k.box,k.cutstone,k.turned,k.place
    stone,brass,trim,dark,gilt=k.MASON,k.GOLD,k.RELIEF,k.DARK,k.LIGHT
    light=k.MOLT
    def lantern(x,y,z,size):
        # Brass hood and foot surround a warm cut-glass window.
        with at(x=x,y=y,z=z,scale=(size,size,size)):
            turn([brass,k.DUSK,light,brass,brass],
                 [(-.91,.11),(-.62,.41),(-.49,.34),(.52,.33),(.61,.46),(1.06,.04)],8)
            if not k.low:
                for a in range(4):
                    with k.radial(a*pi/2,.325): box(brass,0,0,0,.067,1.1,.068)

    def arch_trim():
        # Segmented voussoirs with stepped reveals and a projecting keystone.
        n=10 if k.low else 24
        for side in [-1,1]:
            with at(yaw=pi if side<0 else 0):
                for r,b,depth,mat in [(0,.14,.24,gilt),(.15,.62,.19,stone),(.64,.86,.28,brass),(.88,.98,.15,gilt)]:
                    if k.low and r!=.15:continue
                    inner=k.pointed_arch(10.33+r,8+r,n)
                    outer=k.pointed_arch(10.33+b,8+b,n)
                    for j in range(n):
                        a,c=inner[j:j+2]
                        d,e=outer[j:j+2]
                        def inset(a,b):return tuple(.98*u+.02*v for u,v in zip(a,b))
                        k.extrude(k.shade(mat,.79 if j%3==1 else 1.),
                                  [inset(a,c),inset(c,a),inset(e,d),inset(d,e)],2.54,2.54+depth)
                k.extrude(brass,[(-.39,7.39),(.39,7.39),(.91,9.75),(-.91,9.75)],2.66,3.01)
                k.extrude(k.DUSK,[(0,7.61),(.46,8.81),(0,9.6),(-.46,8.81)],3,3.08)
                k.extrude(gilt,[(0,7.85),(.3,8.81),(0,9.41),(-.3,8.81)],3.07,3.16)
                if not k.low:
                    for sign in [-1,1]:
                        # Inset circular bosses over the haunches.
                        with at(x=sign*8,y=7.71,z=2.52):
                            k.band(brass,0,0,1.26,1.5,0,n=24)
                            k.band(trim,0,0,.81,1.21,.02,n=24,repeat=4)
                            k.band(gilt,0,0,.69,.84,.04,n=24)
                            k.extrude(brass,[(0,-.7),(.45,0),(0,.7),(-.45,0)],.03,.34)

    def spire(h,r):
        turn([stone,brass,k.STONE,trim,brass,k.DUSK,brass],
             [(0,r),(h*.07,r),(h*.09,.9*r),(h*.66,r*.81),(h*.71,r*.94),
              (.75*h,r),(.94*h,r*.18),(h,.025)],8,phase=pi/8)
        for i in range(8):
            with k.radial(i*pi/4,r*.82):
                box(brass,0,h*.40,0,r*.13,h*.63,.23*r)
                if not k.low:
                    box(dark,r*.32,h*.44,-r*.07,r*.23,h*.34,r*.12)
                    box(light,r*.32,h*.44,0,.05*r,h*.27,.03)
                    k.line(gilt,[(0,h*.745,r*.14),(0,h*.94,-r*.63)],r*.09,r*.1)
    def hall():
        # Sunken nave, copper gables with standing seams and long swept finials.
        cut(stone,0,3,0,19,6,13,.6)
        cut(dark,0,11,0,15,11,11,.4)
        for side in [-1,1]:
            with at(yaw=side*pi/2):
                for i in range(-2,3):
                    box(brass,i*2.4,10,7.87,.36,10,1.1)
                    box(light,i*2.4+.95,10,7.53,.26,6,.05)
        for y,w,z in [(6,12,10),(15,10,8),(21,6,6)]:
            top=y+w*.64
            k.extrude(k.DUSK,[(-w,y),(w,y),(w*.42,top-1),(0,top+1),(-w*.42,top-1)],-z,z)
            box(gilt,0,y,0,2*w+.5,.45,2*z+.55)
            for side in [-1,1]:
                q=side*w
                for i in range(-4,5,2 if k.low else 1):
                    d=z*i/4
                    k.line(brass,[(q,y,d),(q*.42,top-1,d),(0,top+1,d)],.18,.23)
                k.line(gilt,[(q*1.12,y+1,z),(q*.77,y-1,z),(0,top-1,z)],.46,.33)
            box(brass,0,top+1,0,.51,.6,2*z+1)
        for i in range(-3,4):
            with at(x=i*2.39,z=6.42):
                box(stone,0,10,0,.57,9,1)
                box(gilt,0,10,.53,.19,9,.19)
                box(light,1.1,10,-.89,.36,6,.035)
        with at(z=-1,y=25):spire(12,1.8)

    def solstice():
        # The upper falls have a single sun observatory. Two tiers of dark
        # recessed galleries, convex copper roof and fluted meridian blades.
        k.colonnade(12,0,9,18)
        k.colonnade(9.7,9,10,16)
        turn([brass,trim,k.DUSK,brass,stone,brass],
             [(19,11.2),(20,11.3),(21,10.6),(29,8.2),(35,6.4),
              (44,3.7),(55,.55)],24)
        for j in range(16):
            with k.radial(j*pi/8,0):
                tip=58+6*cos(j*pi/2)
                k.blade([(19.,0,2.25,11.9),(24.,0,2.02,11.36),
                         (33.,0,1.9,8.74),(43.,0,1.24,5.12),
                         (51.,0,.88,2.07),(tip,0,.12,1.1)],1.5,grooves=not k.low)
                k.line(gilt,[(0,19,12.05),(0,24,11.52),(0,33,8.93),
                             (0,43,5.32),(0,51,2.28),(0,tip,1.14)],.29,.29)
        for i in range(8):
            with k.radial(i*pi/4,12,0):spire(23+6*(i%2),1.71)
        with at(y=52):spire(18,1.16)
        with at(y=39,z=-3.7):
            k.band(brass,0,0,19.5,20.4,0,n=96)
            k.band(trim,0,0,20.5,21.3,0,n=96)
            for j in range(16):
                with at(rz=j*pi/8):
                    k.extrude(gilt,[(-.58,20.),(.58,20.),(0,23.)],-.24,.24)
    for name in ['Ward','Solstice']:
        k.section(name)
        cut(k.STONE,0,-18,0,49,36,45,5.5)
        for y,w in [(-16,50),(-6,51),(-1,52)]:
            cut(brass,0,y,0,w,1,w-4,4)
            cut(stone,0,y+.49,0,w+.44,.45,w-3.56,4.1)
        for i in [-1,1]:
            with at(x=i*17,z=-7):
                spire(43+7*i if name=='Ward' else 28,5.5)
            with at(x=i*17,z=12):spire(22,3.3)
            for j in range(3):
                with at(x=i*(10+j*5),y=-4,z=20):
                    spire(12+j*3,1.65)
        with at(z=-5):
                if name=='Solstice':solstice()
                else:hall()
        # A real shadowed arcade below the water spillway.
        for i in range(-4,5):
            with at(x=i*5,y=-8,z=23.3):
                box(dark,0,-5,-.73,5,15,.2)
                if not k.low:k.arches(1.81,2.9,1.29,3.65,5,.28)
                cut(stone,2.49,-6,0,1.38,14,1.89,.23)
                box(brass,2.49,-6,1,.33,13,.19)
        # The spillway lip remains clear across the central sixteen metres.
        for side in [-1,1]:
            with at(x=side*15.62):
                box(brass,0,-.36,24.13,15.18,.64,.71)
                box(gilt,0,-1.82,24.11,15.11,.18,.54)
                k.wall_band(trim,-1.71,24.13,1.02,15.1)
            for j in (10,15,20):
                with at(x=side*j):
                    cut(brass,0,-3.89,24.1,1.57,.33,1.32,.13)
                    lantern(0,-2.9,24.38,.89)
        for i in range(-5,6):
            box(stone,4*i,2.75,14,1,6,1)
            box(brass,4*i,2.75,14.51,.22,6,.13)
            if i<5 and not k.low:
                with at(x=i*4+2,y=4,z=14):k.arches(1.52,1.8,1,2.35,4,.18)
        box(brass,0,6.35,14,41.6,.47,2.15)
        with at(y=5,z=15):k.wall_band(trim,1.55,.14,.94,41.2)
        box(stone,0,7.02,14,41.3,1,2.2)

    k.section('Skywalk')
    for x in [-48,-24,0,24,48]:
        with at(x=x,y=6):
            k.arches(10.33,8,5,9.76,24,.79,True)
            arch_trim()
    for x in [-60,-36,-12,12,36,60]:
        with at(x=x):
            cut(stone,0,-15,0,3.77,43,5.55,.48)
            cut(k.STONE,0,-17,0,5,38,6.1,.58)
            cut(brass,0,5.92,0,4.52,.64,6.34,.46)
            cut(brass,0,1.94,0,5.5,.78,6.59,.54)
            box(brass,0,10,2.82,1.2,12,.91)
            if not k.low:k.tall_panel(0,3.29,4,15,1.04)
            cut(brass,0,6.51,0,4.15,.24,6.13,.36)
            cut(stone,0,5.31,0,4.09,.53,6.05,.46)
            cut(gilt,0,4.91,0,4.22,.19,6.25,.34)
            for sign in [-1,1]:
                with at(yaw=pi if sign<0 else 0):
                    cut(k.DUSK,0,7.47,3.46,1.44,.34,1.88,.21)
                    lantern(0,8.59,3.82,1.17)
                    if not k.low:
                        for dx in [-1,1]:
                            cut(stone,dx*1.19,10.97,2.64,.54,9.25,.69,.15)
                            box(gilt,dx*1.19,10.97,3.01,.17,9.25,.11)
            with at(y=15.72):spire(10 if abs(x)>12 else 17,2.08)
    box(brass,0,16,0,121,.72,5.95)
    box(stone,0,16.87,0,121,1.07,5.5)
    k.wall_band(trim,16.35,2.77,1,121)
    box(gilt,0,17.42,0,121,.16,5.96)
    for sign in [-1,1]:
        with at(yaw=pi if sign<0 else 0):
            box(brass,0,18.74,2.26,121,.22,.38)
            if not k.low:
                for i in range(-59,60):
                    box(stone,i,15.65,2.71,.56,.42,.54)
                    box(k.STONE,i,18.04,2.25,.21,1.27,.29)
    for i in range(-14,15):
        box(brass,i*4,17.99,0,.4,1.74,4.72)
        if i%3:box(light,i*4,19,2,.38,.68,.43)

    k.section('Altar')
    turn([k.STONE,brass,stone,trim,brass,stone,brass],
         [(-45,3),(-9,7.2),(-8,7.7),(-1,7.7),(.52,7.99),(.8,8.2),(2,7.6),(2.4,7.7)],16)
    for i in range(12):
        with k.radial(i*pi/6,7.51):
            cut(brass,0,-4,0,.94,12,1.16,.22)
            if not k.low:k.tall_panel(0,.6,-8,0,.86)
    with at(y=2.4):
        for i in range(4):cut(stone,0,.25+i*.5,0,13-i,.51,13-i,.22)
        cut(brass,0,2.1,0,10.12,.23,10.12,.14)
    # The marble figure includes a plain base. Wrap the base in a stepped
    # bronze shoe, with relief panels on the faces facing the bridge.
    for y,h,w,d,mat in [(4.82,.38,9.64,10.25,brass),(5.11,.21,9.22,10.,stone),
                       (5.89,1.36,8.77,9.79,k.DUSK),(6.64,.17,9.13,9.98,brass),
                       (6.85,.26,9.36,10.2,stone),(7.03,.14,9.55,10.26,gilt)]:
        cut(mat,0,y,-.73,w,h,d,.17)
    for side in [-1,1]:
        with at(z=-.73,yaw=side*pi/2):k.wall_band(trim,5.31,4.41,1.17,9.37)
    k.wall_band(trim,5.31,4.19,1.17,8.44)
    # Disc and chased rays sit just behind the head of the sculpture.
    with at(y=25,z=-3):
        # A turned bronze housing behind the engraved ring gives it
        # a rim in profile and a solid silhouette in the reverse camera.
        with at(rx=pi/2):
            turn([k.DUSK,brass,gilt,k.DUSK,brass,gilt,brass],
                 [(-.52,4.96),(-.52,6.22),(-.37,6.44),(.04,6.44),
                  (.04,6.21),(-.08,5.24),(.04,4.94),(-.52,4.96)],64,cap=False)
        k.band(brass,0,0,4.95,5.25,.06,n=64)
        k.band(trim,0,0,5.29,6.09,.07,n=64,repeat=12)
        k.band(brass,0,0,6.22,6.41,.06,n=64)
        for i in range(32):
            with at(rz=i*pi/16):
                k.extrude(brass,[(-.25,6.25),(.25,6.25),(0,7.43 if i%4 else 8.86)],-.16,.16)
