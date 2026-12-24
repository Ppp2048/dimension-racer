"""Original coachwork tools and Aventador Roadster. All dimensions are metres."""
def stations(n,a=0,b=1):return [mix(a,b,i/n) for i in range(n+1)]
def curve(knots,t):
    i=max(0,min(len(knots)-2,sum(x<=t for x,y in knots)-1))
    def slope(j):
        a,b=knots[max(0,j-1)],knots[min(len(knots)-1,j+1)]
        return (b[1]-a[1])/(b[0]-a[0])
    (x,a),(xx,b)=knots[i:i+2]
    u=clamp((t-x)/(xx-x))
    return mix(a,b,smooth(u))+(xx-x)*u*(1-u)*((1-u)*slope(i)-u*slope(i+1))
def patch(m,f,n=20,k=12):
    loft(m,[[f(t,u) for u in stations(n)] for t in stations(k)],False,False)
def blade(m,outline,axis=Z,depth=.012):
    loft(m,[outline,[V(p)+axis*depth for p in outline]],True,True,False)
def dial(m,x,y,z,r,d=.016):
    rod(m,(x,y,z),(x,y+d,z),r,26)
def pipe(x,y,h,r):
    dial(alloy,x,y-.14,h,r,.15)
    dial(steel,x,y,h,r)
    dial(ink,x,y+.017,h,r*.83,.003)
def winglet(s,x,y,h,size=1):
    a=(s*x,y,h)
    b=(s*(x+.178),y-.085,h+.117)
    rod(black,a,b,.018,10,.012)
    def oval(w,d):
        return [(b[0]+s*size*(.047+.109*w*cos(t)),b[1]+d,b[2]+size*(.021+.043*w*sin(t))) for t in stations(22,0,2*pi)[:-1]]
    loft(paint,[oval(.25,-.089),oval(.87,-.059),oval(1,-.02),oval(.91,.011)])
    loft(mirror,[oval(.85,.012),oval(.81,.016)])
def skin(specs,glassA,glassB,brim,back,openTop=False,rake=.22,curveback=.11):
    global deck,wall,end,taper,arch
    arch=R+(.073 if name=='hybrid' else .034)
    def interp(i,x):
        return curve([(p[0],p[i]) for p in specs],x)
    def taper(y):return interp(1,y)
    def fold(y,u):
        return y+abs(u)**(2.1 if name=='daytona' else 3.4)*(rake*smooth((-y-L+.76)/.76)-curveback*smooth((y-L+.61)/.61))
    def deck(s,y,u,d=0):
        a=interp(2,y);b=interp(3,y)
        f=smooth((u-.39)/.42) if name!='aventador' else clamp((u-.46)/.36)
        z=mix(a,b,f)+.013*(1-u*u)-.055*smooth((u-.87)/.13)
        return V((s*u*taper(y),fold(y,u),z+d))
    def wall(s,y,v,d=0):
        z=interp(3,y)-.055
        dx=-.072*v+.032*sin(v*pi*2)-.048*sin(pi*v)*exp(-(y/.89)**2)
        return V((s*(taper(y)+dx+d),fold(y,1),mix(z,sill,v)))
    def end(k,s,u,v,d=0):
        p=deck(s,k*L,u)
        return V((p.x*(1-.06*(1-v)),p.y+k*(d-.078*(1-v)),mix(sill,p.z,v)))
    def windowAt(s,u,v):
        y=mix(glassA+.242*u*u,glassB-.148*u*u,v)
        return deck(s,y,u*.805)
    def top(s,u,v):
        y=mix(brim+.088*u*u,back-.053*u*u,v)
        return V((s*u*(.587+.028*sin(pi*v)),y,H-.043*u*u-.018*(1-sin(pi*v))))
    def face(s,k,u,v):
        return windowAt(s,u,k).lerp(top(s,u,k),v)+V((s*u*.012,(k*2-1)*.04,.017))*sin(pi*v)
    positions=sorted(set(stations(112,-L,L)+[base*k+arch*cos(a) for k in [-1,1] for a in stations(47,0,pi)]))
    box(black,(0,0,sill+.054),(1.281,L*1.91,.101),.026)
    for s in [-1,1]:
        for k in [0,1]:
            patch(paint,lambda t,u:deck(s,mix((-1 if k==0 else 1)*L,windowAt(s,u,k).y,t),u*.805),27,28)
            patch(glass,lambda v,u:face(s,k,u,v),26,15)
            for v in (0,1):
                tube(black,[face(s,k,u,v) for u in stations(22)],.012 if not v else .025)
            tube(paint,[face(s,k,1,v) for v in stations(17)],.029)
            patch(paint,lambda v,u:end(k*2-1,s,u,v),42,10)
            innerHeight=min(belt-.073,2*R+.015)
            box(ink,(s*.574,(2*k-1)*base,(innerHeight+sill)*.5),(.032,arch*2,innerHeight-sill),.012)
            rings=[]
            for a in stations(56,0,pi):
                y=base*(2*k-1)+arch*cos(a)
                u=(interp(3,y)-.055-R-arch*sin(a))/(interp(3,y)-.055-sill)
                p=wall(s,y,u)
                rings.append([p,V((s*.566,p.y,min(p.z,innerHeight-.012)))])
            loft(ink,rings,False,False)
        # Wheelhouse closing panels and blended valance returns.
        for sign in (-1,1):
            patch(paint,lambda v,u:wall(s,L*sign,v).lerp(end(sign,s,1,1-v),u),3,14)
            for stop in [-1,1]:
                y=sign*base+stop*arch
                panel=wall(s,y,1)
                loft(ink,[[panel+Z*z,panel+Z*z-X*s*.526] for z in (0,R-sill+.064)],False,False)
        loft(paint,[[deck(s,y,u) for u in stations(12,.805,1)] for y in positions],False,False)
        sides=[]
        for y in positions:
            d=abs(abs(y)-base)
            z=R+sqrt(max(0,arch*arch-d*d)) if d<arch+.00001 else sill
            topZ=interp(3,y)-.055
            sides.append([wall(s,y,min(v,(topZ-z)/(topZ-sill))) for v in stations(16)])
        loft(paint,sides,False,False)
        if openTop:
            tube(paint,[top(s,u,0) for u in stations(17)],.031)
        if not openTop:
            patch(paint,lambda v,u:top(s,u,v),19,13)
            tube(paint,[top(s,1,v) for v in stations(20)],.024)
        def window(t,v):
            return windowAt(s,1,t).lerp(top(s,1,t),v)+X*s*.025*sin(pi*v)
        patch(glass,window,12,25)
        tube(black,[window(t,0) for t in stations(20)],.012)
        if not openTop:tube(black,[window(.789,v) for v in stations(12)],.014)
        # Full-depth sill, door shut lines, handles and inner bulkheads.
        half=base-arch
        for v in [-.76,.61]:
            tube(ink,[wall(s,v*half+.079*sin(pi*u),u,.003) for u in stations(20,0,.848)],.0032)
        tube(ink,[wall(s,y,.848,.003) for y in stations(24,-.72*half,.66*half)],.003)
        tube(black,[wall(s,y,.135,.009) for y in stations(7,.382,.535)],.012)
        loft(black,[[(s*x,y,sill+z) for x,z in [(.59,0),(w+.016,-.011),(w+.026,.02),(w,.062),(.606,.088)]] for y,w in [(y,taper(y)-.018) for y in stations(25,-half,half)]])
        box(ink,(s*.747,(glassA+glassB)*.5,sill+.228),(.05,glassB-glassA,.448),.02)
        # Rear haunch buttress.
        def pillar(t,v):
            a=face(s,1,1,v)
            b=deck(s,glassB-.131+.382*v,.83)
            return a.lerp(b,t)+Z*.026*sin(pi*t)
        patch(paint,pillar,14,14)
    for y in [glassA+.018,glassB-.018]:
        box(black,(0,y,(belt+sill)*.5-.035),(1.435,.035,belt-sill-.104),.008)
def setup():
    global ink,mirror,lac,ruby
    ink=mat('Grille void','#08090b',.02,.61)
    mirror=mat('Silvered glass','#d9dfe0',.96,.08)
    lac=mat('Polished trim','#16171b',.59,.146)
    ruby=mat('Lens reflector','#610603',.31,.15,.19)
def vent(s,k,low,high,a,b,c,d):
    patch(ink,lambda t,u:end(k,s,mix(mix(a,c,t),mix(b,d,t),u),mix(low,high,t),.012),14,5)
    for j in stations(5):
        tube(alloy,[end(k,s,mix(mix(a,c,j),mix(b,d,j),u),mix(low,high,j),.019) for u in stations(10)],.0027,5)
def fins(s,k,count):
    for x in stations(count-1,.168,.761):
        blade(black,[(s*x,k*y,h) for y,h in [(L-.47,sill+.026),(L-.012,sill+.168),(L+.023,sill+.073),(L-.109,sill-.009),(L-.407,sill-.014)]],X*s,.014)
    tube(black,[end(k,s,u,0,.105) for u in stations(22)],.022)
setup()
if name=='aventador':
    skin([(-L,.859,.439,.475),(-2,.966,.543,.699),(-1.349,1.006,.654,.846),(-.785,.95,.735,.834),(-.1,.908,.78,.824),(.534,.947,.832,.889),(1.34,W,.84,.934),(2.08,.992,.811,.89),(L,.963,.805,.861)],-1.178,.531,-.343,.372,True,.23,.122)
    for s in (-1,1):
        winglet(s,.811,-.555,.815)
        vent(s,-1,.043,.468,0,.476,0,.334)
        vent(s,-1,.032,.681,.532,.995,.452,.838)
        vent(s,1,.333,.667,.077,.975,.223,.859)
        fins(s,1,5);fins(s,-1,3)
        def lamp(u,v,d):
            return deck(s,-2.25+.437*u+v*(.173+.213*u),mix(.434,.949,u),d)
        patch(lac,lambda v,u:lamp(u,v,.008),24,6)
        for path in [[(.12,.25),(.532,.435),(.86,.128)],[(.532,.435),(.826,.818)]]:
            tube(head,[lamp(u,v,.021) for u,v in path],.011)
        for y in [1.05,1.245,1.44,1.635,1.83]:
            blade(black,[deck(s,y+o,u,.014) for o,u in [(0,.238),(.13,.331),(.136,.636),(.012,.57)]])
        for j in range(3):
            a=.182+j*.225
            tube(ruby,[end(1,s,u,.816,.024) for u in stations(10,a,a+.216)],.051)
            for path in [[(a,.816),(a+.131,.816),(a+.208,.882)],[(a+.131,.816),(a+.208,.734)]]:
                tube(tail,[end(1,s,u,v,.079) for u,v in path],.013)
        # Faceted side cooling ducts and twin roll hoops.
        blade(ink,[wall(s,y,v,.021) for y,v in [(-.657,.935),(.481,.343),(.934,.077),(.885,.593),(.451,.868)]],X*s)
        tube(paint,[wall(s,y,v,.052) for y,v in [(-.62,.926),(.412,.767),(.877,.245)]],.033)
        loft(paint,[[(s*x,y,h) for x,h in [(.22,.804),(.27,z-.014),(.437,z+.012),(.616,z-.036),(.79,.766)]] for y,z in [(.344,1.084),(.504,1.116),(.667,1.077),(1.192,.89),(1.328,.849)]])
        tube(ink,[deck(s,y,.367+.173*(y+2.23),.004) for y in stations(30,-2.233,-1.13)],.0035)
        for j in range(2):pipe(s*(.052+j*.104),L-.051,.322,.053)
    box(lac,(0,L-.015,.257),(.47,.094,.066),.017)
