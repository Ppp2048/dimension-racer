"""Nocturne GT. A wide-body sprint coupe drafted from the supplied four-view plate."""
from math import sqrt
from mathutils import Vector
def bez(k,p):
    while len(p)>1:p=[a.lerp(b,k) for a,b in zip(p,p[1:])]
    return p[0]
def path(points,n=24):
    return [bez(i/n,[V(p) for p in points]) for i in range(n+1)]
def g(x):return exp(-x*x)
def hw(y):
    return .93+.062*g((y+1.30)/.62)+.077*g((y-1.28)/.68)-.081*(abs(y)/L)**6-.03*g((y-.3)/.57)
def well(y):
    t=abs(abs(y)-base)
    return .35+sqrt(max(0,.398**2-t*t)) if t<.398 else sill
def deck(y):return .754+.075*y-.107*clamp((-y-1.45)/.88)**2-.082*clamp((y-1.8)/.5)
def edge(y):return max(deck(y)-.033+.167*g((y+1.42)/.72)+.095*g((y-1.16)/.73),well(y)+.057)
def skin(y,u):
    w=hw(y)
    return V((u*w,y,deck(y)+.019*g((abs(u)-.46)/.082)+smooth((abs(u)-.44)/.47)*(edge(y)-deck(y))-.05*smooth((abs(u)-.91)/.09)))
# Aperture around the cockpit, with separate front and aft deck skins.
for lo,hi in [(-L,-.856),(1.425,L)]:
    rows=[]
    for y in np.linspace(lo,hi,54):
        rows.append([skin(y,u) for u in np.linspace(-1,1,53)])
    loft(paint,rows,False,False)
for s in [-1,1]:
    rows=[];sides=[]
    def offset(y,u):return hw(y)-.034-.041*g((y-.14)/.68)*u
    for y in sorted([*np.linspace(-L,L,209),*[k*base+j*t for k in [-1,1] for j in [-1,1] for t in [.3979,.3981]]]):
        w=hw(y);h=edge(y);b=well(y)
        if -.868<=y<=1.464:rows.append([skin(y,s*u) for u in np.linspace(.66,1,18)])
        sides.append([skin(y,s),V((s*(w+.005),y,h-.065)),V((s*(w-.002),y,mix(h-.064,b,.19))),V((s*offset(y,.52),y,mix(h-.07,b,.46))),V((s*(w-.029-.065*g(y/.77)),y,mix(h-.07,b,.73))),V((s*(w-.019),y,b+.012)),V((s*(w-.041),y,b)),V((s*(w-.26),y,b))])
    loft(paint,rows,False,False);loft(paint,sides,False,False)
    for k in [-1,1]:
        archrows=[]
        for angle in np.linspace(-.54,pi+.54,80):
            d=cos(angle);z=sin(angle)
            archrows.append([(s*(hw(k*base+.4*d)+a),k*base+d*r,.35+z*r) for a,r in [(-.13,.399),(-.003,.398),(.004,.407),(-.002,.421),(-.041,.423)]])
        loft(paint,archrows,False,False)
        loft(black,[[row[0],(s*.53,row[0][1],row[0][2])] for row in archrows],False,False)
    # Raised rockers, swept carbon intake and door reveal.
    box(black,(s*.848,.015,.134),(.212,1.84,.088),.022)
    box(alloy,(s*.919,.015,.097),(.111,1.94,.022),.006)
    curve=path([(-.74,.214,0),(.41,.198,0),(.48,.42,0),(.862,.69,0),(1.13,.803,0)])
    loft(black,[[(s*(hw(y)+dx),y,z+h) for dx,h in [(-.08,-.076),(.011,-.041),(.017,.014),(-.085,.055)]] for y,z,_ in curve])
    for pts in [[(-.782,.703),(-.793,.37),(-.71,.246),(-.54,.24)], [(-.54,.24),(.68,.193),(.39,.32),(.937,.778)]]:
        tube(black,[(s*(hw(y)-.021-.043*g(y/.55)),y,z) for y,z,_ in path([(y,z,0) for y,z in pts])],.005,5)
    box(black,(s*.926,.52,.663),(.037,.192,.040),.011)
    box(alloy,(s*.949,.519,.673),(.011,.153,.019),.004)
    for t in range(6):
        y=-1.47+t*.063
        tube(black,[skin(y+(u-.68)*.08,s*u)+Z*.009 for u in np.linspace(.71,.884,9)],.012,6)
    for i in range(3):
        y=-1.34+i*.145
        tube(black,[skin(y+(u-.3)*.17,s*u)+Z*.009 for u in np.linspace(.285,.535,10)],.024,7)
    tube(black,[skin(y,s*(.574+.042*(y+1)))+Z*.002 for y in np.linspace(-2.2,-.86,48)],.005)
    # Continuous side-window aperture, rake into the fastback.
    lower=path([(s*.782,-.79,.724),(s*.87,-.51,.71),(s*.813,.88,.742),(s*.765,1.21,.905)],40)
    upper=path([(s*.782,-.79,.724),(s*.655,-.22,1.212),(s*.641,.613,1.272),(s*.765,1.21,.905)],40)
    loft(glass,[[a,a.lerp(b,.5)+X*(s*.02),b] for a,b in zip(lower,upper)],False,False)
    tube(black,lower,.022);tube(black,upper,.025)
    tube(black,[lower[29],upper[31]],.017)
    loft(paint,[[a,(s*.855,a.y,a.z-.037),skin(a.y,s*.91)] for a in lower],False,False)
    rod(black,(s*.79,-.53,.767),(s*1.008,-.62,.858),.021,12,.034)
    box(paint,(s*1.014,-.616,.89),(.209,.119,.092),.032)
    box(steel,(s*1.02,-.555,.894),(.183,.01,.067),.002)
# Hood and tail closures. Curved grille inserts and recessed lamp buckets.
for k in [-1,1]:
    loft(paint,[[skin(k*L,u),(u*.87,k*(L+.022),.46),(u*.864,k*(L-.037),.17)] for u in np.linspace(-1,1,58)],False,False)
    box(black,(0,k*L,.115),(1.93,.185,.055),.015)
    for s in [-1,1]:
        box(black,(s*.905,k*(L-.282),.157),(.135,.66,.103),.021)
def panel(m,points,y,t=.02,b=.008):
    loft(m,[[(a,y+dy,z) for a,z in points] for dy in [-t,t]],True,True,False,b)
panel(black,[(-.39,.163),(-.304,.387),(.304,.387),(.39,.163)],-L-.023)
for j in range(-10,11):box(alloy,(j*.028,-L-.046,.265),(.004,.006,.173),0)
for s in [-1,1]:
    panel(black,[(s*x,z) for x,z in [(.385,.165),(.425,.347),(.80,.365),(.742,.149)]],-L-.024)
    panel(black,[(s*x,z) for x,z in [(.26,.414),(.492,.544),(.813,.58),(.792,.438),(.624,.401)]],-L-.024,.026,.009)
    tube(head,[(s*.26,-L-.057,.414),(s*.601,-L-.057,.428),(s*.761,-L-.054,.459)],.008)
    for j in range(5):box(head,(s*(.477+j*.058),-L-.056,.472+j*.009),(.046,.016,.041),.004)
    rod(steel,(s*.587,-L-.092,.136),(s*.48,-L-.059,.33),.005)
    # Four concentric afterburner rings and a high central exhaust pair.
    panel(black,[(s*x,z) for x,z in [(.26,.725),(.722,.801),(.833,.754),(.804,.572),(.421,.568)]],L+.024,.022,.009)
    for j in range(2):
        x=s*(.478+.194*j);h=.655+j*.02;r=.064+.017*j
        rod(black,(x,L+.04,h),(x,L+.062,h),r+.024,32)
        rod(alloy,(x,L+.063,h),(x,L+.065,h),r-.015,28)
        for rad in [r,r-.011]:
            tube(tail,[(x+rad*cos(t),L+.069,h+rad*sin(t)) for t in np.linspace(0,2*pi,38)],.005,6)
    box(black,(s*.849,L+.024,.412),(.071,.089,.405),.02)
    for i in range(5):box(alloy,(s*.85,L+.075,.278+.06*i),(.067,.02,.014),.004)
    rod(steel,(s*.169,L+.025,.402),(s*.169,L+.122,.402),.061,32)
    rod(black,(s*.169,L+.12,.402),(s*.169,L+.124,.402),.051,32)
    box(tail,(s*.576,L+.048,.25),(.236,.027,.018),.006)
    rod(black,(s*.53,1.788,.861),(s*.49,2.065,1.134),.036)
    rod(black,(s*.54,2.048,.853),(s*.49,2.074,1.134),.027)
    panel(black,[(s*.93,1.04),(s*.97,1.04),(s*.97,1.23),(s*.93,1.23)],2.09,.17,.009)
box(black,(0,L+.022,.405),(.628,.078,.152),.02)
box(black,(0,L+.028,.17),(1.522,.202,.118),.021)
for i in range(-4,5):box(black,(i*.153,L+.029,.118),(.015,.41,.118),.004)
for i in range(2):box(black,(0,2.0+i*.165,1.136+i*.039),(1.898,.182,.04),.012)
# Compound windshield, roof and rear hatch.
def section(y,w,h,c):
    return [(u*w,y+.089*u*u,h-c*u*u) for u in np.linspace(-1,1,37)]
def pane(m,rows):
    loft(m,rows,False,False)
    for j in [0,-1]:tube(paint,[row[j] for row in rows],.028)
    for j in [0,-1]:tube(black,rows[j],.016)
front=[section(-.887+.798*t,.793-.171*t,.685+.51*(1-(1-t)**1.48),.067*t) for t in np.linspace(0,1,28)]
roof=[section(-.089+.754*t,.622+.032*sin(pi*t),1.195+.044*sin(pi*t)-.022*t,.067) for t in np.linspace(0,1,25)]
rear=[section(.665+.852*t,.622+.18*t,1.173-.30*t,.067*(1-t)) for t in np.linspace(0,1,24)]
pane(glass,front);pane(paint,roof);pane(glass,rear)
for s in [-1,1]:
    frame=[row[0 if s<0 else -1] for row in front+roof+rear]
    loft(paint,[[a,b] for a,b in zip(frame, path([(s*.782,-.79,.724),(s*.655,-.22,1.212),(s*.641,.613,1.272),(s*.765,1.21,.905)],len(frame)-1))],False,False)
    mesh(paint,[(s*.765,1.21,.905),(s*.842,1.19,.756),(s*.805,1.516,.84),(s*.804,1.606,.873)],[(0,1,2,3)])
box(black,(0,.236,1.249),(.318,.485,.068),.024)
box(alloy,(0,-.012,1.248),(.249,.022,.032),.006)
# Sweep the lamps around the fenders and roll the lower corners under.
for (group,m,sm,b),(vertices,faces) in batches.items():
    if group!=hull:continue
    for i,(x,y,z) in enumerate(vertices):
        q=smooth((abs(y)-1.76)/.48)
        vertices[i]=x,y-(1 if y>0 else -1)*q*(.197 if y>0 else .281)*abs(x)**2.6,z+(.056*q*abs(x) if y>0 and z>.38 else 0)
