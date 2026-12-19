"""Revision two. Reuse the common sheet modelling library and first two collections only."""
from pathlib import Path
base=Path(__file__).with_name('bindery.py')
exec(compile(base.read_text(encoding='utf-8').split("family('03")[0],str(base),'exec'))
family('03   •   The crescent')
for manor in [0,1]:
    h=8.7+manor*2.65
    box(0,h*.5-.22,0,7,h+.56,4,.81 if manor else .61)
    for j in range(3+manor):
        y=2.8*j
        box(0,y+.22,0,7.3,.17,4.25,.38)
        box(0,y+.37,0,7.42,.13,4.36,.97)
        # Recessed paired sash windows. Return glazing wraps around the end.
        for side in [-1,1]:
            for z in [-1,1]:
                box(side*3.52,y+1.55,z,.1,1.7,.98,.12)
                box(side*3.59,y+1.58,z,.09,.08,1.1,.93)
                box(side*3.58,y+1.56,z,.1,1.8,.06,.91)
        for x in [-2.36,-1.19,.3,2.23]:
            if not j and x==2.23:continue
            z=2.56 if x<0 else 2.09
            box(x,y+1.54,z-.34,1.2,2.5,.72,.87)
            box(x,y+1.55,z+.06,1,1.72,.12,.35)
            box(x,y+1.55,z+.14,.81,1.53,.06,.073)
            box(x,y+1.56,z+.19,.06,1.64,.045,.99)
            for dy in [1.57,2.02]:box(x,y+dy,z+.19,.86,.054,.042,.98)
            for dy in [.66,2.46]:box(x,y+dy,z+.18,1.25,.14,.4,.93)
            if j==1:
                for k in range(5):box(x-.44+k*.22,y+.98,z+.36,.045,.65,.05,.16)
                box(x,y+1.31,z+.36,1.2,.07,.1,.13)
    for i in range(4):box(2.23,.1+i*.14,3.33-i*.3,2-i*.12,.24,.33,.65+.08*i)
    disk(2.23,2.01,2.11,.78,.24,.94)
    disk(2.23,2.01,2.27,.63,.14,.12)
    box(2.23,1.16,2.18,1.47,1.8,.3,.98)
    box(2.23,1.2,2.34,1.24,1.64,.08,.17)
    for i in range(5):
        a=i*pi/4
        slat((2.23,2.02),(2.23+.63*cos(a),2.02+.63*sin(a)),2.375,.045,.04,.99)
    trim(h,7.73,5.9)
    for x,y,w,d in [(-1.75,h,1.8,3.15),(1.52,h,1.72,2.43)]:
        plate([(x-w,y),(x+w,y),(x,y+2.96)],0,d*2,.8)
        disk(x,h+1,d+.04,.55,.17,.12)
        for a in [0,pi/2]:
            slat((x-.56*cos(a),h+1-.56*sin(a)),(x+.56*cos(a),h+1+.56*sin(a)),d+.15,.06,.06,.97)
        for side in [-1,1]:
            end=(x+side*(w+.29),h-.24)
            slat((x,h+3.2),end,0,.21,2*d+.52,.19)
            slat((x,h+3.2),end,d+.29,.11,.08,.96)
            for i in range(1,9):
                k=i*.11
                disk(x+side*(w+.29)*k,h+3.01-3.44*k,d+.31,.124,.056,.98,6)
        box(x,h+3.25,d+.3,.09,1.18,.1,.28)
    for x in [-2.76,2.71]:
        box(x,h+1.65,-.8,.72,3.6,.91,.55)
        box(x,h+3.42,-.8,.9,.26,1.1,.94)
        for z in [-1.02,-.58]:box(x,h+3.84,z,.34,.72,.34,.21)
    if manor:
        for i in range(8):
            a=i*pi/4;b=a+pi/4
            def corner(a,h):return (2.32+1.21*cos(a),h,1.55+1.21*sin(a))
            panel([corner(a,h),corner(a,h+2),corner(b,h+2),corner(b,h)],.91 if i%2 else .63)
            panel([corner(a,h+2),(2.32,h+6,1.55),corner(b,h+2)],.21 if i%2 else .43)
    finish('Manor' if manor else 'Terrace',10+manor*11,16)
family('04   •   First instruments')
def barrel(a,b,r,q,c,n=12):
    for i in range(n):
        t=i*pi*2/n;u=(i+1)*pi*2/n
        panel([(r*cos(t),a,r*sin(t)),(q*cos(t),b,q*sin(t)),(q*cos(u),b,q*sin(u)),(r*cos(u),a,r*sin(u))],c if i%2 else c*.9)
barrel(0,.61,.006,.135,.049,6)
barrel(.61,2.3,.135,.51,.77,6)
barrel(2.3,12,.51,.51,.29,6)
for i in range(6):barrel(12+i*.18,12.18+i*.18,.532,.532,.23 if i%2 else .97)
barrel(13.08,14,.48,.48,.57);barrel(14,14.11,.48,0,.7)
finish('Pencil',-12,18)
plate([(0,0),(.48,1.41),(.31,2.51),(-.31,2.51),(-.48,1.41)],0,.19,.79)
disk(0,1.38,.12,.136,.048,.05);box(0,.71,.123,.049,1.39,.038,.06)
for a,b,r,q,c in [(2.4,5,.45,.6,.12),(5,5.36,.67,.67,.75),(5.36,11,.63,.52,.058),(11,11.18,.53,.53,.76),(11.18,12,.53,0,.13)]:barrel(a,b,r,q,c)
slat((.53,11),(.76,7.7),.05,.139,.21,.91)
finish('Nib',-15,18)
family('05   •   Toy counter')
for sign in [-1,1]:
    panel([(0,.1,2),(sign*2,.36,-1.7),(sign*.23,.12,-1)],.96)
    panel([(0,.1,2),(sign*.23,.12,-1),(0,-.51,-1.73)],.59)
    panel([(sign*2,.36,-1.7),(sign*1.9,.61,-1.5),(0,.1,2)],.41)
finish('Plane',-7,30)
for sign in [-1,1]:
    panel([(-2,1.16,0),(-1,0,0),(0,.34,sign*.86)],.65)
    panel([(2,1.16,0),(0,.34,sign*.86),(1,0,0)],.77)
    panel([(-1,0,0),(1,0,0),(0,.34,sign*.86)],.43)
    panel([(-2,1.16,0),(0,.34,sign*.86),(2,1.16,0)],.97)
    panel([(-1,1,0),(0,2.31,0),(1,1,sign*.1)],.88 if sign>0 else .53)
finish('Boat',-1,30)
for j in range(4):
    a=j*pi/2
    def turn(x,y,z):return (x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z)
    panel([turn(0,0,0),turn(-1.15,1.15,0),turn(.76,1.06,0)],.85 if j%2 else .52)
    panel([turn(.76,1.06,0),turn(-.21,1.21,.42),turn(0,0,.32)],.98)
    panel([turn(-.21,1.21,.42),turn(-1.15,1.15,0),turn(.76,1.06,0)],.42)
disk(0,0,.39,.19,.16,.14,9)
finish('Pinwheel',4,30)
family('06   •   Kite dragon')
for s in [-1,1]:
    brow=(s*1.17,.6,.18);cheek=(s*.83,-.59,.52);tip=(s*.41,-.26,2.53)
    ridge=(0,1.16,-.44);nose=(0,.17,2.37)
    panel([brow,nose,ridge],.97);panel([tip,nose,brow],.66);panel([cheek,brow,tip],.48)
    panel([cheek,tip,(0,-.52,2.39)],.2)
    panel([brow,ridge,(s*1.98,2.33,-2.23)],.98)
    panel([brow,(s*1.98,2.33,-2.23),(s*1.26,.68,-1.29)],.39)
    panel([brow,cheek,(s*2.43,.34,-1.29)],.82)
    panel([cheek,(s*2.43,.34,-1.29),(s*1.14,-.9,-.49)],.46)
    panel([(s*1.19,.54,.31),(s*.95,.08,1.06),(s*.74,.075,1.51)],.022)
    panel([(s*.6,-.29,2.16),tip,(s*2.67,.13,1.82)],.96)
    panel([(s*.77,-.54,.49),(0,-.87,2.28),(s*.44,-1,2.12)],.82)
    panel([(s*.77,-.54,.49),(s*.44,-1,2.12),(0,-.98,.1)],.31)
finish('Dragon',11,32)
for i in range(6):
    a=i*pi/3;b=(i+1)*pi/3
    p=(cos(a),sin(a),.44);q=(cos(b),sin(b),.44)
    panel([p,q,(0,0,1.6)],.79 if i%2 else .98)
    panel([q,p,(0,0,-1.85)],.48 if i%2 else .71)
panel([(0,.5,.34),(0,1.96,-1.39),(.3,.68,-.77)],.81)
panel([(0,.5,.34),(0,1.96,-1.39),(-.3,.68,-.77)],.28)
finish('Fold',16,31)
# Two separately hinged, mountain/valley pleated wings, common elbow at (3,0,.7).
for distal in [False,True]:
    tip=(0,0,0)
    path=([(5.48,.14,2.14),(4.6,.48,.53),(4.91,-.36,-1.72),(3.22,.51,-1.69),(3.41,-.42,-3.45),(1.65,.45,-2.67),(1.22,-.61,-4.76),(0,.16,-3.23),(-1.31,-.04,-4.43)] if distal else
          [(0,0,.12),(1.21,.35,1.05),(3,0,.7),(3,.16,-2.53),(1.69,-.04,-3.73),(.49,.24,-2.54)])
    if not distal:tip=(.16,-.16,-.89)
    for i in range(len(path)-1):
        a,b=path[i:i+2]
        k=tuple(.1*t+.9*p for t,p in zip(tip,a))
        j=tuple(.1*t+.9*p for t,p in zip(tip,b))
        panel([tip,k,j],.99 if i%2 else .54)
        panel([k,a,b,j],.34 if i%2 else .2)
    finish('Sail' if distal else 'Fan',26 if distal else 20,32)
family('07   •   Last leaf')
for s in [-1,1]:
    for i in range(5):
        x=s*(7.03+i*1.29);h=14.8-i*1.24
        box(x,h*.5,0,1.23,h,3.1,.49+i*.075)
        for y in [.43,1.16,h-1.28,h-.41]:
            box(x,y,0,1.38,.29,3.54,.97)
        for j in range(3):
            box(x,3+j*2.1,1.6,.78,1.81,.13,.13)
            slat((x-.4,2.14+j*2.1),(x+.4,3.86+j*2.1),1.7,.09,.17,.89)
        plate([(x-.78,h),(x+.78,h),(x,h+2.8)],0,3.4,.38)
    for i in range(18):
        a=pi*.5*i/18;b=a+.082
        def ring(a,r):return (s*r*cos(a),5.5+r*sin(a))
        plate([ring(a,6.37),ring(a,8.3),ring(b,8.3),ring(b,6.37)],0,3.4,.54 if i%2 else .89)
    for i in range(10):
        a=.15+i*.093
        slat((s*2.8,16),(s*16*cos(a),16+10*sin(a)),0,1.14,1.12,.4 if i%2 else .94)
trim(14.31,17,4)
clock(17.75,2.01,4.44)
for i in range(36):
    a=i*pi/18
    slat((4.38*cos(a),17.75+4.38*sin(a)),(4.96*cos(a),17.75+4.96*sin(a)),2.06,.42,.6,.41)
finish('Clockgate',51,29)
bpy.ops.wm.save_as_mainfile(filepath=str(here/'Folio.blend'))
bpy.ops.export_scene.gltf(filepath=str(here/'folio.glb'),export_format='GLB',export_yup=True)
