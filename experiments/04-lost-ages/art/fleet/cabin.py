dash,seat=spec['dash'],spec['seat']
italian=name=='zonda'
race=name in ('amg','zonda')
supercar=name in ('carbon','aventador','daytona')
sportseat=name in ('daytona','amg','zonda','carbon','aventador')
exec((src/'cluster.py').read_text())
dx=.345 if italian else .369
z=.685 if classic else .599 if italian else .62
cap=mat('Carbon leather','#212327',.035,.49)
pad=mat('Seat centre',{'zonda':'#302b2a','carbon':'#24242b','nocturne':'#33353b','fastback':'#272529','daytona':'#0f6eab','hybrid':'#564739','aventador':'#262a30'}.get(name,'#262528'),.035,.54)
bright=mat('Piping','#b5a289' if classic else '#bf3426' if italian else spec['accent'],.2,.38)
facia=mat('Dashboard insert','#784126' if classic else '#c1c1bf' if italian else '#31353a',.21 if classic else .57,.26)
blue=mat('Instrument backlight','#fdf7d6' if classic or italian else '#acf5ff',.08,.19,.92)
copper=mat('Knurled anodised metal','#959898',.84,.3)
ink=mat('Switch legends','#edead9',.07,.32,.26)
gold=mat('Selector amber','#f8ae10',.22,.27,.33)
jade=mat('Selector green','#52c78b',.22,.27,.25)
if classic:
    tree=facia.node_tree
    # Bake periodic burl and growth rings so glTF receives the actual wood colour.
    n=512
    wy,wx=np.mgrid[:n,:n]*(2*pi/n)
    phase=wy*32+3*np.sin(wx+wy*2)+.7*np.sin(wx*5+wy*3)
    bands=.44+.17*np.sin(phase)+.06*np.sin(phase*3)+.13*np.sin(phase*.25)+.085*np.sin(wy*3+wx)
    bands+=np.random.default_rng(1969).normal(0,.032,(n,n))
    pixels=np.ones((n,n,4),dtype=np.float32)
    pixels[:,:,:3]=np.array([.21,.073,.019])+bands[:,:,None]*np.array([.49,.335,.17])
    veneer=bpy.data.images.new('Mach 1 walnut veneer',n,n)
    veneer.pixels.foreach_set(pixels.ravel())
    veneer.pack()
    tex=tree.nodes.new('ShaderNodeTexImage')
    tex.image=veneer
    tree.links.new(tex.outputs[0],tree.nodes['Principled BSDF'].inputs['Base Color'])
display=mat('Smoked LCD','#09121a',.19,.17)
red=mat('Tachometer','#fe3817',.2,.18,.82)
def dial(x,y,h,r):
    rod(steel,(x,y-.02,h),(x,y+.012,h),r,32)
    rod(display,(x,y+.012,h),(x,y+.015,h),r*.918,32)
    for i,t in enumerate(np.linspace(-.65,pi+.65,25)):
        a=V((x,y+.017,h));u=V((cos(t),0,sin(t)))*r
        rod(blue if i>4 else red,a+u*.81,a+u*(.645 if i%4==0 else .74),r*.018,4)
    rod(red,(x,y+.019,h),(x-r*.48,y+.019,h+r*.46),.0018,6)
    rod(steel,(x,y+.016,h),(x,y+.024,h),.006)
box(black,(0,(dash+seat)*.5,.231),(1.405,seat-dash+.701,.045),.012)
# Sculpted binnacle, rolled knee panel and wraparound stitched dashboard.
def crown(t):
    raised=.056*exp(-((t+dx)/.196)**4)
    if classic:raised+=.04*exp(-((t-dx)/.212)**4)
    return raised-.026*t*t
def station(t):return dash+.066*t*t-.011*exp(-((t+dx)/.188)**2)
sections=np.linspace(-.707,.707,61)
loft(cap,[[(t,station(t)+dy,z+h+crown(t)*max(0,min(1,(h+.08)*7))) for dy,h in [
    (-.231,-.10),(-.216,.025),(-.179,.064),(-.126,.081),(-.021,.094),(.079,.09),(.137,.074),(.163,.062),(.16,.046),(.109,.031),(.096,-.09),(.129,-.113),(.128,-.138),(.081,-.166),(-.085,-.167)]] for t in sections])
loft(facia,[[(t,station(t)+.106+d,z+h+crown(t)*k) for d,h,k in [(-.018,-.105,0),(.003,-.107,0),(.011,-.098,0),(.014,.021,.66),(-.006,.038,.74)]] for t in sections])
tube(steel,[(t,station(t)+.116,z-.1) for t in sections],.004)
for d in [.101,.113]:
    for t in np.linspace(-.68,.68,90):
        tube(bright,[(v,station(v)+d,z+.087-(d-.079)*.28+.003+crown(v)) for v in (t,t+.009)],.00098,5)
for side in [-1,1]:
    box(cap,(side*.707,(seat+dash)*.5+.09,.458),(.066,seat-dash+.497,.453),.018)
    box(pad,(side*.67,seat-.145,.475),(.024,.607,.205),.007)
    box(cap,(side*.62,seat-.126,.413),(.133,.424,.058),.016)
    rod(steel,(side*.624,seat-.279,.473),(side*.624,seat-.15,.524),.012)
    for x in ([.599,.193] if name in ('carbon','hybrid') else []):
        rod(steel,(side*x,dash+.109,z-.016),(side*x,dash+.161,z-.016),.043,22)
        rod(black,(side*x,dash+.160,z-.016),(side*x,dash+.164,z-.016),.037,22)
        for j in [-2,-1,0,1,2]:box(alloy,(side*x,dash+.166,z-.016+j*.009),(.056,.006,.003),0)
    # Flush door release, window switch pack and lower door speaker.
    box(alloy,(side*.657,seat-.226,.569),(.022,.176,.042),.01)
    box(steel,(side*.636,seat-.216,.568),(.019,.125,.014),.003)
    for j in range(3):
        box(black,(side*.628,seat-.226+j*.035,.446),(.031,.023,.009),.002)
    rod(alloy,(side*.67,dash+.292,.336),(side*.652,dash+.292,.336),.067,32)
    for j in range(-6,7):
        box(black,(side*.65,dash+.292,.336+j*.009),(.005,.118-.0017*j*j,.004),0)
    if side>0 and name=='amg':
        for j in [-1,1]:
            rod(red,(.366+j*.061,seat-.18,.315),(.366+j*.061,seat+.196,.315),.058,24)
            for k in [-.09,.123]:
                rod(steel,(.366+j*.061,seat+k,.315),(.366+j*.061,seat+k+.018,.315),.06,24)
        box(black,(.39,seat+.235,.428),(.27,.141,.253),.01)
        continue
    x=side*dx
    box(cap,(x,seat,.302),(.496,.478,.119),.032)
    for j in [-1,1]:
        bx=x+j*.195
        box(cap,(bx,seat,.375),(.106,.461,.093),.025)
        tube(bright,[(bx,seat-.22,.425),(bx,seat+.173,.425),(bx,seat+.229,.683),(bx,seat+.257,.781)],.004)
    top=min(1.062,H-.142-(.29 if name=='hybrid' else 0))
    def cushion(h,w,y,r):
        return [(x+w*a,seat+y+r*b,h) for a,b in [(-1,0),(-.87,-.66),(-.65,-.24),(0,-.18),(.65,-.24),(.87,-.66),(1,0),(.865,.74),(0,1),(-.865,.74)]]
    loft(cap,[cushion(.314,.226,.163,.08),cushion(.487,.252,.185,.124),cushion(.689,.246,.246,.138),cushion(.776,.244,.27,.114),cushion(.84,.187,.292,.08)])
    # Dished cushions, bolsters and curved lumbar ribs.
    loft(pad,[[(x+t*.151,seat+v,.37+.024*t*t+.012*cos(14*v)) for t in np.linspace(-1,1,13)] for v in np.linspace(-.22,.15,19)],False,False)
    for k in [-1,1]:
        loft(pad if name=='daytona' else bright if italian else cap,[[(x+k*(w+.03*cos(a)),seat+dy+.062*sin(a),h) for a in np.linspace(0,pi*2,17)[:-1]] for w,dy,h in [
            (.166,.069,.379),(.183,.046,.428),(.188,.07,.56),(.203,.108,.687),(.191,.152,.765),(.135,.227,.823)]])
        tube(bright,[(x+k*.161,seat+dy,h) for dy,h in [(-.006,.401),(-.008,.438),(.026,.57),(.061,.697),(.103,.748)]],.0025)

    if name in ('amg','zonda'):
        for k in [-1,1]:
            box(cap if not italian else bright,(x+k*.15,seat+.182,.836),(.097,.229,.156),.041)
            box(black,(x+k*.086,seat+.182,.782),(.072,.019,.033),.008)
    if name in ('carbon','aventador','nocturne','hybrid'):
        for j in range(-3,4):
            curve=[(x+.04*j+(.008*j*cos(t*pi)),seat+.078+.121*t-.002*j*j,.39+t*.408) for t in np.linspace(0,1,10)]
            tube(pad,curve,.024,10)
            if j%2==0:tube(bright,[(a,b-.024,c) for a,b,c in curve],.0012,4)
    for j in ([] if name in ('carbon','aventador','nocturne','hybrid') else range(10)):
        loft(pad,[[(x+t*.15,seat+.116+j*.0109-.033*t*t+.031*cos(a),.409+j*.04+.022*sin(a)) for a in np.linspace(0,2*pi,11)[:-1]] for t in np.linspace(-1,1,9)])
        if classic:box(cap,(x,seat-.195+.035*j,.383),(.27,.007,.006),.001)
    if classic:
        for i in range(3):box(red,(x,seat+.169,.717+.012*i),(.254,.008,.007),.002)
    if sportseat:
        loft(cap if name!='daytona' else pad,[cushion(.724,.214,.283,.076),cushion(.85,.154,.305,.078),cushion(top-.075,.131,.31,.084),cushion(top,.092,.327,.043)])
    for j in ([] if sportseat else [-1,1]):rod(steel,(x+j*.067,seat+.311,.813),(x+j*.067,seat+.311,.909),.011)
    if not sportseat:loft(cap,[cushion(h,w,.31,r) for h,w,r in [(.838,.09,.036),(.857,.118,.06),(top-.034,.126,.064),(top,.088,.039)]])
    # Seat shells and belt guides with separate wear panels.
    if sportseat:
        for j in [-1,1]:
            box(black,(x+j*.07,seat+.194,.793),(.097,.037,.046),.012)
            box(alloy,(x+j*.07,seat+.173,.793),(.075,.008,.026),.002)
    if race or name=="hybrid":
        for k in [-1,1]:
            path=[(x+k*.096,seat+.176,.779),(x+k*.107,seat+.107,.61),(x+k*.124,seat+.047,.452),(x+k*.061,seat-.038,.398)]
            loft(bright,[[(a+v,b,c) for v in [-.019,.019]] for a,b,c in path],False,False)
            box(steel,(x+k*.108,seat+.096,.597),(.05,.01,.048),.006)
        box(cap,(x,seat-.046,.401),(.1,.055,.035),.007)
        rod(red,(x,seat-.07,.419),(x,seat-.07,.424),.021,16)
    for j in [-1,1]:
        tube(bright,[(x+j*.128,seat+.063+.0109*i,.42+i*.04) for i in range(10)],.002)

# Forward bulkhead, tunnel and model specific cockpit switchgear.
x=-dx;y=dash+.318;h=z+(.010 if name in ('amg','carbon','daytona') else -.014)
box(cap,(0,dash+.018,.402),(1.38,.047,.376),.021)
box(cap,(0,seat+.398,.468),(1.391,.102,.42),.017)
box(cap,(0,seat-.165,.334),(.206,.785,.185),.03)
for j in [-1,1]:
    box(black,(j*.362,dash+.211,.253),(.431,.324,.011),.003)
    for l in range(8):box(alloy,(j*.362,dash+.13+l*.018,.26),(.248,.004,.004),0)
    box(cap,(j*.28,seat-.18,.269),(.201,.421,.04),.008)
    box(black,(j*.125,seat+.051,.402),(.027,.074,.052),.007)
    box(red,(j*.125,seat+.046,.431),(.017,.049,.008),.002)
box(black,(0,seat-.206,.436),(.186,.405,.023),.006)
def key(m,p,r=.009):
    a=V(p)
    rod(alloy,a,a+Y*.009,r*1.25,12)
    rod(m,a+Y*.008,a+Y*.015,r,12)
def vent(x,y,z,r):
    rod(copper,(x,y-.029,z),(x,y,z),r,32)
    rod(black,(x,y,z),(x,y+.002,z),r-.004,32)
    for i in range(-2,3):
        box(alloy,(x,y+.004,z+i*r*.295),(r*1.64,.009,.004),.001)
def steelplate(p,w,t):
    box(steel,p,(w,.028,t),.007)
    for k in [-1,1]:
        for j in [-1,1]:key(black,(p[0]+k*(w/2-.009),p[1]+.012,p[2]+j*(t/2-.009)),.0027)
def shift(px,py):
    loft(cap,[[(px+r*cos(a),py+r*1.14*sin(a),.442+height) for a in np.linspace(0,2*pi,17)[:-1]] for r,height in [(.052,0),(.045,.015),(.035,.021),(.041,.026),(.017,.045)]])
    rod(steel,(px,py,.465),(px,py+.033,.541),.01)
    rod(facia if classic else black,(px,py+.022,.532),(px,py+.032,.586),.026,24,.02)
    box(steel,(px,py+.033,.586),(.023,.031,.004),.001)
if classic:
    for k in [-1,1]:
        tube(cap,[(k*.36+.319*cos(t),dash+.15,z+.014+.139*sin(t)) for t in np.linspace(0,pi,28)],.023)
        box(facia,(k*.36,dash+.143,z+.007),(.568,.027,.142),.006)
        tube(steel,[(k*.36+.295*cos(t),dash+.172,z+.016+.069*sin(t)) for t in np.linspace(0,pi,28)],.003)
        dial(x+k*.075,dash+.177,z+.01,.068)
        dial(x+k*.203,dash+.177,z+.01,.041)
    dial(.375,dash+.173,z+.015,.043)
    box(facia,(0,dash+.16,.49),(.217,.112,.257),.016)
    box(black,(0,dash+.222,.533),(.188,.025,.063),.005)
    for k in [-1,1]:key(steel,(k*.076,dash+.236,.533),.016)
    for i in range(-3,4):
        box(ink,(i*.015,dash+.236,.552),(.006,.003,.002),0)
        box(steel,(i*.015,dash+.239,.523),(.011,.017,.013),.003)
    for j in range(3):
        box(black,(0,dash+.219,.474-j*.022),(.138,.008,.007),0)
        key(steel,(-.047+.031*j,dash+.222,.474-j*.022),.005)
    shift(0,seat-.27)
else:
    # Cluster footprints and surface profiles differ across the road and track cars.
    w,t,dy,dz={
     'carbon':(.155,.084,.229,.084),'nocturne':(.244,.103,.165,.034),
     'zonda':(.143,.092,.168,.047),'amg':(.154,.091,.185,.046),
     'daytona':(.308,.108,.175,.063),'hybrid':(.236,.111,.168,.061),
     'aventador':(.244,.109,.169,.053)}[name]
    if name=='carbon':box(black,(x,dash+.184,z+.071),(.112,.076,.08),.015)
    screen('Driver information',(x,dash+dy,z+dz),(w,t),'race' if race else 'cluster')
    if name=='nocturne':
        screen('Media',(0,dash+.134,z+.121),(.219,.089),'nav')
        box(black,(.222,dash+.162,z+.008),(.84,.022,.047),.005)
        for j in [-1,0,1]:box(copper,(.222,dash+.176,z+.008+j*.011),(.836,.009,.003),0)
        for k in [-1,1]:key(steel,(k*.086,dash+.179,z-.089),.021)
        for j in range(9):box(black,((j-4)*.023,dash+.176,z-.049),(.021,.02,.015),.002)
        shift(-.035,seat-.299)
        rod(steel,(.048,seat-.245,.44),(.048,seat-.245,.46),.035,28)
        rod(black,(.048,seat-.245,.46),(.048,seat-.245,.466),.03,28)
    elif italian:
        steelplate((0,dash+.181,z-.074),.21,.241)
        for k in [-1,1]:
            vent(k*.055,dash+.212,z+.061,.048)
            vent(k*.601,dash+.176,z+.022,.047)
            for j in range(4):key([red,black,steel,jade][j],(k*.053,dash+.199,z-.039-j*.039),.012)
    elif name=='amg':
        vent(.245,dash+.204,z+.009,.059)
        box(black,(0,dash+.17,z-.102),(.304,.086,.201),.012)
        for i in range(-3,4):
            box(red if i==0 else alloy,(i*.036,dash+.224,z-.045),(.026,.024,.033),.003)
            box(ink,(i*.036,dash+.238,z-.054),(.014,.003,.002),0)
        for j in [-1,0,1]:
            for i in [-1,0,1]:key([blue,red,steel][i+1],(i*.054,dash+.215,z-.142+j*.038),.013)
    elif name=='daytona':
        box(black,(.293,dash+.159,z-.002),(.645,.017,.039),.005)
        box(copper,(.293,dash+.168,z-.019),(.646,.009,.003),0)
        for i in range(3):
            box(steel,((i-1)*.043,seat-.301,.457),(.039,.116,.026),.006)
            box(black,((i-1)*.043,seat-.301,.472),(.021,.094,.01),.002)
            box(copper,((i-1)*.043,seat-.28,.483),(.032,.018,.021),.004)
        box(pad,(0,seat-.079,.465),(.218,.262,.096),.026)
    else:
        box(cap,(0,dash+.153,z-.07),(.267,.114,.274),.017)
        if name=='carbon':
            vent(0,dash+.212,z+.103,.05)
            screen('Centre stack',(0,dash+.221,z-.052),(.146,.212),'portrait')
        elif name=='aventador':
            for sign in [-1,1]:
                vx=sign*.058
                box(alloy,(vx,dash+.203,z+.063),(.109,.039,.081),.009)
                box(black,(vx,dash+.224,z+.063),(.096,.008,.067),.002)
                for j in range(-2,3):
                    box(alloy,(vx,dash+.229,z+.063+.011*j),(.088,.008,.003),0)
                for j in range(4):
                    box(steel,(sign*.106,dash+.222,z-.108+j*.028),(.017,.012,.025),.003)
                key(black,(sign*.065,dash+.237,z-.171),.013)
            screen('Navigation',(0,dash+.218,z-.054),(.191,.096),'nav')
            for i in range(7):
                box(copper,((i-3)*.028,dash+.234,z-.14),(.018,.038,.012),.002)
        else:
            screen('Terrain monitor',(0,dash+.217,z+.004),(.218,.144),'nav')
            for k in [-1,1]:key(steel,(k*.084,dash+.217,z-.125),.025)
            shift(0,seat-.222)
    if race or name in ('carbon','aventador'):
        # Faceted shroud under the switch bank; hide the bulkhead seam.
        loft(black,[[(j*w,sy,height+q*.016) for j,q in [(-1,-1),(1,-1),(1,1),(-1,1)]] for sy,w,height in [(dash+.19,.117,z-.163),(dash+.236,.111,.451),(seat-.145,.086,.438)]])
        for k in [-1,1]:tube(copper,[(k*.117,dash+.19,z-.15),(k*.111,dash+.236,.465),(k*.086,seat-.145,.451)],.003,6)
        for i in range(3):
            for j in range(4):
                q=((i-1)*.048,seat-.316+j*.046,.467)
                rod(copper,q,V(q)+Z*.012,.015,12)
                rod(red if i==1 and j==1 else black,V(q)+Z*.012,V(q)+Z*.015,.011,12)
        if name=='aventador':
            box(red,(0,seat-.219,.49),(.045,.065,.021),.006)
            rod(steel,(0,seat-.144,.46),(0,seat-.144,.485),.03,26)
            rod(black,(0,seat-.144,.485),(0,seat-.144,.49),.026,26)
    if race:
        for k in [-1,1]:
            rod(alloy,(k*.65,seat+.386,.273),(k*.589,seat+.386,top),.023)
            rod(alloy,(k*.589,seat+.386,top),(-k*.541,seat+.382,.326),.022)
            rod(alloy,(k*.589,seat+.386,top),(k*.567,dash+.3,top),.021)
            rod(alloy,(k*.567,dash+.3,top),(k*.677,dash+.1,.481),.021)
for j in ([-1,0,1] if race or classic else [0,1]):
    box(steel,(x+j*.097,dash+.096,.317),(.059,.035,.084),.008)
    for i in [-1,0,1]:box(black,(x+j*.097,dash+.116,.317+.019*i),(.05,.01,.006),.002)
# Steering spline with continuous elliptical sections, flat-bottom and racing profiles.
rod(alloy,(x,dash+.083,z-.082),(x,y,h),.035)
# The wheel and all its switchgear share one articulated steering pivot.
pod=parent
steering=parent=mesh.__globals__['parent']=empty('Cockpit Steering')
parent.parent=pod
pivot=V(xyz((x,y,h)))
Rim=.18 if classic else .151 if race else .16
squash=.73 if name=='amg' else .911 if name=='carbon' else 1
degree=3.8 if name=='amg' else 2.8 if name=='carbon' else 2
def rim(a):
    def m(q):return np.sign(q)*abs(q)**(2/degree)
    k=max(-.81 if name in ('daytona','aventador') else -.928 if name=='carbon' else -1,m(sin(a)))
    return V((x+Rim*m(cos(a)),y-.033*k,h+Rim*k*squash))
angles=np.linspace(0,2*pi,89)
rows=[]
for a in angles:
    tangent=(rim(a+.004)-rim(a-.004)).normalized();n=tangent.cross(Y).normalized();b=tangent.cross(n)
    thickness=.011 if classic else .017+.005*max(0,cos(a*2))**4
    rows.append([rim(a)+thickness*(n*cos(t)+b*sin(t)) for t in np.linspace(0,2*pi,13)[:-1]])
loft(facia if classic else cap,rows,True,False)
if name in ('carbon','hybrid','aventador'):
    box(bright,(x,y-.034,h+Rim*squash),(.012,.038,.039),.003)
for k in [-1,1]:
    if not classic:
        box(alloy,(x+k*.121,y-.055,h+.016),(.032,.011,.137),.003)
        box(ink,(x+k*.121,y-.048,h+.065),(.013,.002,.002),0)
        if k>0:box(ink,(x+k*.121,y-.048,h+.065),(.002,.002,.013),0)
        box(black,(x+k*.095,y,h),(.103,.047,.063),.012)
    if race:
        for j in range(3 if italian else 4):
            key([red,blue,jade,gold][(j+int(k))%4],(x+k*(.055+.022*j),y+.023,h+.012*(j-1)),.007)
        if not italian:
            for j in [-1,1]:key(gold if j==1 else red,(x+k*.081,y+.023,h+j*.053),.016)
    elif not classic:
        for j in [-1,0,1]:
            for l in [-1,1]:
                bx=x+k*(.094+.018*j)
                box(alloy,(bx,y+.025,h+l*.011),(.016,.005,.019),.001)
                box(ink,(bx,y+.028,h+l*.011),(.007,.001,.002),0)
        if name=='daytona':key(red if k<0 else gold,(x+k*.091,y+.022,h-.051),.017)
if classic or name in ('nocturne','hybrid','daytona','aventador'):
    for a in ([.087,pi-.087,1.5*pi] if classic else [1.5*pi]):
        u=V((cos(a),-.168*sin(a),sin(a))).normalized()
        end=Rim*(.85 if not classic else 1)
        p=V((x,y,h))
        box(steel if classic or name=='daytona' else alloy,p+u*end*.5,(end,.017,.032),.004,u,Y,u.cross(Y).normalized())
        for j in range(3):
            q=p+u*(.076+j*.026)
            rod(black,q+Y*.008,q+Y*.011,.007,14)
r=.039 if race or classic else .051
rod(cap,(x,y-.024,h),(x,y+.039,h),r,40,r*.86)
for j in range(3):
    rod(steel if classic else alloy,(x,y+.035+j*.001,h),(x,y+.036+j*.001,h),r*(.97-.05*j),40)
if race:
    for k in [-1,1]:
        box(black,(x+k*.055,y+.001,h),(.064,.026,.045),.006)
        if not italian:
            box(black,(x+k*.082,y+.002,h),(.048,.025,.127),.009)
if name=='carbon':
    for k in [-1,1]:
        tube(steel,[(x+k*u,y+.019,h+v) for u,v in [(.03,-.029),(.079,-.065),(.105,-.073),(.12,-.065)]],.005,10)

if not classic and not race:
    parent=mesh.__globals__['parent']=pod
    for j in [-1,1]:
        # Stalks behind the rim and fluted selector ends
        rod(black,(x,y-.082,h),(x+j*.17,y-.073,h+.033),.007)
        rod(cap,(x+j*.142,y-.075,h+.026),(x+j*.181,y-.073,h+.035),.012)
parent=mesh.__globals__['parent']=steering
if name=='daytona':
    for j in range(-4,5):
        box(red if abs(j)>2 else ink,(x+j*.012,y-.016,h+.15-.0005*j*j),(.007,.008,.003),.0006)
rod(copper,(x,y+.04,h),(x,y+.043,h),.025,32)
rod(gold if name=='daytona' else black,(x,y+.043,h),(x,y+.045,h),.022,32)
if name=='amg':
    for j in range(3):rod(steel,(x,y+.045,h),(x+.021*sin(j*2*pi/3),y+.046,h+.021*cos(j*2*pi/3)),.0021,6)
parent=mesh.__globals__['parent']=pod
exec((src/'trim.py').read_text())
