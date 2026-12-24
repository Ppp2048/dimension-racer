"""Wheel and brake design targets in metres, independent of the physical tire model.
Wheel coordinates are local to each hub. Calipers live under a steering pivot only.
The adapted Zonda keeps its own source running gear.
"""
# rim radius, front and rear disc radius, cross drill count per row, caliper
# pairs, finish, tire pitch count, groove centres by fraction of half-width.
gear={
 'nocturne':(.251,.188,.174,24,3,'#b5251d',47,(-.52,-.18,.18,.52)),
 'fastback':(.196,.144,.136,0,1,'#464546',55,(-.58,-.29,0,.29,.58)),
 'carbon':(.262,.204,.189,29,3,'#efbb37',41,(-.41,-.035,.41)),
 'aventador':(.257,.196,.19,26,3,'#bc6018',43,(-.48,-.16,.18,.48)),
 'amg':(.236,.194,.178,0,3,'#3d4247',0,()),
 'hybrid':(.274,.188,.176,0,2,'#b55825',30,(-.43,0,.43)),
 'daytona':(.265,.199,.19,28,3,'#cf9825',44,(-.46,-.12,.24,.51))
}
def radial(a):return V((0,sin(a),cos(a)))
def ring(m,s,profile,count=64):
    lathe(m,V((0,0,0)),[(s*x,r) for x,r in profile],count)
def wheel_surface(s,h,lip):
    _,_,_,_,_,_,pitch,grooves=gear[name]
    offroad=name=='hybrid'
    race=name=='amg'
    depth=.031 if offroad else .005 if pitch else .001
    # Sidewall bulge and continuous shoulder. Tread modules sit in real channels.
    width=R-lip
    side=[(.84*h,lip-.004),(.947*h,lip+.003),(.982*h,lip+.011),(1.002*h,lip+width*.32),
          (1.004*h,lip+width*.57),(.986*h,lip+width*.705),(.936*h,R-depth-.012),(.88*h,R-depth-.004)]
    profile=[(-x,r) for x,r in side]+[(0,R-depth)]+side[::-1]
    ring(rubber,s,profile,72)
    for frac in (.24,.644):
        u=lip+width*frac
        ring(treadmat,s,[(.98*h,u-.002),(1.009*h,u),(1.009*h,u+.0015),(.98*h,u+.0025)])
    if race:
        # Dry slick with small molded wear marks.
        ring(treadmat,s,[(-h*.87,R-.004),(-h*.62,R-.001),(0,R),(h*.62,R-.001),(h*.87,R-.004)])
        ring(trim,s,[(h,lip+width*.595),(h*1.012,lip+width*.61),(h*1.003,lip+width*.63)])
    else:
        boundaries=(-.88,)+grooves+(.88,)
        period=2*pi/pitch
        slope={'nocturne':.36,'fastback':.095,'carbon':.475,'aventador':.38,'hybrid':.45,'daytona':.29}[name]
        for lane,(left,right) in enumerate(zip(boundaries,boundaries[1:])):
            gap=.009 if offroad else .0037
            start=h*left+gap;stop=h*right-gap
            # Wide continuous circumferential ribs on the track compounds.
            if name in ('carbon','daytona','aventador') and lane in (1,2):
                ring(treadmat,s,[(start,R-depth-.002),(start+.001,R-.0007),((start+stop)*.5,R),(stop-.001,R-.0007),(stop,R-depth-.002)])
                continue
            for i in range(pitch):
                a=period*(i+.41*(lane%2))
                half=period*(.38 if offroad else .45)
                rows=[]
                for x in (start,stop):
                    shift=abs(x)*slope/R
                    if name=='fastback':shift=x*slope*(-1)**lane/R
                    if offroad:shift=x*(-1)**lane*slope/R
                    wear=.004*(x/h)**4
                    rows.append([X*s*x+radial(a+shift+t*half)*(R-d-wear)
                                for t,d in [(-1,depth+.003),(-.92,.001),(0,0),(.92,.001),(1,depth+.003)]])
                loft(treadmat,rows,True,True,False)
    # Raised shoulder ribs and two molded SP marks. No third-party tire branding.
    r=lip+width*.46
    for j in range(48):
        a=j*pi/24
        if abs(sin(a))<.26:continue
        u=radial(a);v=radial(a+pi/2)
        if offroad:
            box(treadmat,X*(s*h)+u*(R-.083),(.017,.032,.091),0,X,v,u)
        else:
            box(treadmat,X*(s*h*1.004)+u*r,(.0018,.003,width*.224),0,X,v,u)
    scale=width*.225
    for a in (0,pi):
        u=radial(a);v=radial(a+pi/2)*(-s)
        for path in ([(0,1),(-.8,1),(-.8,.5),(-.04,.5),(-.04,0),(-.8,0)],
                     [(.23,0),(.23,1),(.99,1),(.99,.48),(.23,.48)]):
            tube(steel if race else treadmat,[X*s*h*1.009+u*(r+scale*(z-.5))+v*scale*x for x,z in path],.0015,5)
def friction_ring(s,back,face,r,holes):
    inner=r*.59
    if holes:
        # Two staggered rows, machined through the rotor. Shared vertices at
        # each sector join and around the bore walls avoid internal end caps.
        faces=[];index={}
        def vertex(x,t,d):
            p=(s*x,d*sin(t),d*cos(t))
            return index.setdefault(tuple(round(v,7) for v in p),len(index))
        frame=[(-1,-1),(0,-1),(1,-1),(1,0),(1,1),(0,1),(-1,1),(-1,0)]
        for i in range(holes):
            a=i*2*pi/holes
            for row in range(2):
                mid=inner+(r-inner)*(.25+.5*row)
                rim=[];bore=[]
                for x in (back,face):
                    rim.append([vertex(x,a+u*pi/holes,mid+v*(r-inner)*.25) for u,v in frame])
                    bore.append([])
                    for u,v in frame:
                        delta=.0035/sqrt(u*u+v*v)
                        bore[-1].append(vertex(x,a+(row-.5)*.082+u*delta/mid,mid+(-1)**i*.004+v*delta))
                for j in range(8):
                    n=(j+1)%8
                    bands=[(rim[0],bore[0]),(bore[0],bore[1]),(bore[1],rim[1])]
                    if (row==0 and j<2) or (row==1 and 4<=j<6):bands.append((rim[1],rim[0]))
                    for p,q in bands:faces.append((p[j],p[n],q[n],q[j]))
        mesh(disc,list(index),faces)
    else:
        ring(disc,s,[(face,inner),(face,r-.0015),(face-.002,r),(back,r),(back,inner),(face,inner)],72)
    # Stepped bell, floating fasteners and visible friction track borders.
    ring(alloy,s,[(face-.008,inner+.003),(face+.003,inner+.003),(face+.005,inner-.006),(face+.005,r*.32),(back,r*.32)])
    for i in range(10):
        p=radial(i*pi/5)*(r*.528)
        rod(steel,p+X*s*(face+.004),p+X*s*(face+.009),.0046,6)
    for frac in [.616,.958]:
        ring(alloy,s,[(face+.00034,r*frac),(face+.00034,r*frac+.00091)])
    if name in ('amg','hybrid'):
        for i in range(12):
            a=i*pi/6
            p=X*s*(face+.00046)
            rod(alloy,p+radial(a)*r*.664,p+radial(a+.136)*r*.928,.0014,4)
def brake_pack(s,h,lip,front):
    global parent
    rotating=parent
    _,rf,rr,holes,pairs,_,_,_=gear[name]
    radius=rf if front else rr
    face=h*.22+.019
    back=face-(.032 if front else .027)
    friction_ring(s,back,face,radius,holes)
    parent=fixed
    # Caliper follows steering only. Sculpt a saddle over the disc with
    # clearance for both friction surfaces and separate piston bosses.
    count=pairs if front else max(1,pairs-1)
    mid=pi/2 if front else -pi/2
    span=.265+count*.089
    def casting(t):
        u=radial(mid+t*span)
        shift=.012*t*t
        return [X*s*x+u*(radius-dr) for x,dr in [
            (back-.013,.044-shift),(back-.003,.044-shift),(back-.003,-.004),
            (face+.003,-.004),(face+.003,.061-shift),(face+.012,.064-shift),
            (face+.023,.052-shift),(face+.026,.016),(face+.017,-.009),
            (face+.005,-.014),(back-.009,-.014),(back-.018,-.006),(back-.018,.035-shift)]]
    loft(caliper,[casting(t) for t in np.linspace(-1,1,15)])
    for i in range(count):
        u=radial(mid+(i-(count-1)*.5)*span*.66)
        p=u*(radius-.032)
        rod(caliper,p+X*s*(face+.018),p+X*s*(face+.028),.021,16,.018)
    for side in (-1,1):
        p=radial(mid+side*span*.842)*(radius-.021)
        rod(steel,p+X*s*(face+.022),p+X*s*(face+.029),.0054,6)
    tube(black,[radial(mid+t*span)*(radius-.011)+X*s*(face+.026) for t in np.linspace(-.59,.59,10)],.0018,6)
    parent=rotating

def axle_face(s,h,lip):
    # Fasteners are arranged around the hub or replaced with a single race nut.
    centre=name in ('amg','carbon','daytona')
    rim=trim if name=='carbon' else bronze
    if centre:
        ring(black,s,[(h*.83,.062),(h*.91,.055),(h*.91,.039)],36)
        ring(rim,s,[(h*.87,.049),(h*.94,.047),(h*.98,.04),(h*.98,.022),(h*.94,.021)],6)
        ring(steel,s,[(h*.932,.025),(h*.961,.023),(h*.961,.017)],32)
        rod(black,X*s*h*.929,X*s*h*.946,.019,24)
    else:
        ring(rim,s,[(h*.83,.036),(h*.95,.034),(h*.965,.03),(h*.965,.024)],32)
        rod(black,X*s*h*.83,X*s*h*.965,.024,28)
        for i in range(6 if name=='hybrid' else 5):
            a=2*pi*i/(6 if name=='hybrid' else 5)
            p=radial(a)*(.065 if name=='hybrid' else .052)
            rod(black,p+X*s*h*.83,p+X*s*(h*.83+.007),.014,12)
            rod(steel,p+X*s*(h*.83+.006),p+X*s*(h*.83+.016),.0105,6)
    if name in ('hybrid','nocturne'):
        for i in range(24):
            p=radial(2*pi*i/24)*(lip-.02)
            rod(steel,p+X*s*h*.987,p+X*s*(h*.99+.004),.0055,6)
    p=radial(2.65)*(lip-.016)
    rod(black,p+X*s*h*.963,p+X*s*(h+.01),.005,10)
