"""Carbon edition. Widthwise, fore-aft and vertical coordinates are in metres."""
from math import acos
dark=mat('Recess','#08090b',.17,.55)
lac=mat('Piano black','#11141b',.5,.142)
mirror=mat('Mirror','#c4d2d7',.96,.065)
def steps(n):return [i/n for i in range(n+1)]
def gau(y,center,b):return exp(-((y-center)/b)**2)
def width(y):
    return .89+.123*gau(y,-1.34,.643)+.126*gau(y,1.39,.886)-.121*smooth((-y-1.874)/.43)-.076*smooth((y-1.9)/.39)
def hood(y):
    return .709+.043*y-.22*smooth((-y-1.227)/1.12)+.046*gau(y,1.26,.78)-.039*gau(y,2.28,.32)
def shoulder(y):
    return .736+.088*gau(y,-1.36,.397)+.145*gau(y,1.31,.697)-.281*smooth((-y-1.595)/.759)+.05*smooth((y-1.6)/.66)
def shape(y,u):
    return y+(.242*smooth((-y-1.58)/.67)-.163*smooth((y-1.829)/.441))*abs(u)**2.9
def deck(s,u,y,lift=0):
    z=mix(hood(y),shoulder(y),smooth((abs(u)-.31)/.56))-.047*smooth((abs(u)-.903)/.097)
    z-=.075*gau(y,-1.474,.274)*gau(abs(u),.329,.173)
    z+=.013*gau(y,-1.755,.394)*gau(abs(u),.517,.044)
    return (s*width(y)*u,shape(y,u),z+lift)
def floor(y):
    d=abs(abs(y)-base)
    if d>.396:return .138+.101*smooth((y-1.7)/.52)
    return .34+sqrt(max(0,.392**2-d*d))
def wall(s,y,z,off=0):
    high=shoulder(y)-.047
    v=clamp((high-z)/.53)
    a=smooth((.992-abs(y))/.258)
    dx=.018*sin(pi*v*2.45)-.081*smooth((v-.22)/.57)
    dx-=a*(.067*gau(y,.421,.498)*gau(z,.43,.134)+.045*v)
    return (s*(width(y)+dx*(1-.94*gau(abs(y),base,.4))+off),shape(y,1),z)
def patch(m,fn,n=12,k=6):loft(m,[[fn(u,v) for u in steps(n)] for v in steps(k)],False,False)
def plate(m,pts,w,delta=.004):
    loft(m,[pts,[V(p)+w*delta for p in pts]],True,True,False)
def windbase(u):return -1.063+.44*u*u
def backbase(u):return .891-.213*u*u
def wing(s,u,v):
    return (s*u*1.056,1.822+v*.342+.128*u**1.6,1.108+.095*v-.023*sin(pi*v)+.043*u**1.9)
box(black,(0,.012,.14),(1.28,4.17,.087),.028)
box(dark,(0,-1.444,.256),(1.291,1.13,.186),.037)
box(dark,(0,1.333,.452),(1.319,1.327,.546),.03)
for s in [-1,1]:
    # The windscreen is cut into the bonnet and wraps back to the A-pillar.
    patch(paint,lambda u,v:deck(s,u*.83,mix(-2.221,windbase(u),v)),25,38)
    patch(paint,lambda u,v:deck(s,u*.83,mix(backbase(u),2.256,v)),25,34)
    ys=sorted(set([-2.221+(2.256+2.221)*v for v in steps(92)]+[k*base+.392*cos(pi*v) for v in steps(36) for k in [-1,1]]+[k*base+d for k in (-1,1) for d in [-.398,-.396,.396,.398]]))
    loft(paint,[[deck(s,.83+.17*u,y) for u in steps(9)] for y in ys],False,False)
    loft(paint,[[wall(s,y,mix(shoulder(y)-.047,floor(y),u)) for u in steps(12)] for y in ys],False,False)
    loft(dark,[[wall(s,y,floor(y)),(s*.652,shape(y,1),floor(y)-.012)] for y in ys],False,False)
    for k in [-1,1]:
        arc=[k*base+.392*cos(pi*u) for u in steps(34)]
        tube(black,[wall(s,y,floor(y),.002) for y in arc],.009)
        tube(paint,[wall(s,y,floor(y)+.013,.002) for y in arc],.008)
    # Panoramic glass, exposed carbon pillars and removable roof.
    def crown(u):return 1.17-.047*u**2-.041*u**8
    def wind(u,v):
        x,y,z=deck(s,.83*u,windbase(u))
        return (mix(x,s*.594*u,v),mix(y,-.159+.159*u*u,v),mix(z,crown(u),v)+.047*sin(pi*v))
    def rear(u,v):
        x,y,z=deck(s,.83*u,backbase(u))
        return (mix(x,s*.594*u,v),mix(y,.513-.053*u*u,v),mix(z,crown(u),v)+.016*sin(pi*v))
    def roof(u,v):return (s*.594*u,mix(-.159+.159*u*u,.513-.053*u*u,v),crown(u)+.013*sin(pi*v))
    patch(glass,wind,24,11)
    patch(glass,rear,19,6)
    patch(paint,roof,22,8)
    tube(trim,[roof(.015,v) for v in steps(18)],.004)
    tube(trim,[roof(u,.025) for u in steps(24)],.004)
    for v in [0,1]:
        tube(black,[wind(u,v) for u in steps(19)],.016)
        tube(black,[rear(u,v) for u in steps(15)],.018)
    def sidepan(u,v):
        y=mix(windbase(1),backbase(1),u)
        return (mix(.83*width(y),.594,v)+.011*sin(pi*v),mix(y,.46*u,v),mix(deck(s,.83,y)[2],crown(1),v)+(.047-.031*u)*sin(pi*v))
    def window(u,v):
        x,y,z=sidepan(u,v)
        return (s*x,y,z)
    patch(glass,window,19,9)
    tube(lac,[window(0,v) for v in steps(10)],.029)
    tube(black,[window(1,v) for v in steps(10)],.054)
    tube(black,[window(u,0) for u in steps(19)],.019)
    tube(lac,[window(u,1) for u in steps(13)],.023)
    tube(paint,[(x+s*.021,y,z-.002) for x,y,z in [window(u,1) for u in steps(13)]],.008)
    tube(black,[window(.74,v) for v in steps(10)],.009)
    # Flying buttress over the engine deck.
    loft(paint,[[ (s*(.598+.083*v+d),.424+1.259*v,mix(1.119,.81,v)+z-.037*sin(pi*v) ) for d,z in [(-.024,-.03),(-.019,-.008),(.008,0),(.045,-.017),(.038,-.184),(-.017,-.169)]] for v in steps(17)])
    for j in range(7):
        y=1.025+.106*j
        patch(lac,lambda u,v:deck(s,.034+.543*u,y+.082*v+.07*u,.011+v*.015),14,2)
    patch(lac,lambda u,v:deck(s,.569+.061*u,mix(.805,2.21,v),.004),3,20)
    # Roof intake, rear engine spine and dual wing support.
    loft(lac,[[(s*u*w,y,h-.057*u*u) for u in steps(9)] for w,y,h in [(.116,-.046,1.215),(.128,.027,1.222),(.138,.491,1.211),(.135,.588,1.188),(.116,.832,1.127),(.101,1.074,1.064),(.091,1.29,1.018),(.088,1.512,1.003),(.087,1.74,1.064),(.089,1.924,1.148)]],False,False)
    patch(dark,lambda u,v:(s*.116*u,-.046,mix(1.161,1.215-.057*u*u,v)),12,2)
    plate(black,[(s*.085,y,z) for y,z in [(.39,1.147),(.491,1.183),(.868,1.092),(1.26,.991),(1.524,.971),(1.713,1.011),(1.947,1.14),(1.97,1.108),(1.71,.945),(1.568,.794),(.891,.789),(.454,1.117)]],X*s,.019)
    loft(paint,[[wing(s,u,v) for v in steps(9)]+[(x,y,z-.012-.017*sin(pi*v)) for v in steps(9)[::-1] for x,y,z in [wing(s,u,v)]] for u in steps(23)])
    tube(trim,[wing(s,u,1) for u in steps(23)],.005)
    plate(trim,[(s*1.054,y,z) for y,z in [(1.91,1.131),(1.964,1.163),(2.296,1.264),(2.317,1.24),(2.259,1.077),(2.155,1.048),(1.949,1.098)]],X*s,.016)
    tube(trim,[(s*1.07,1.966,1.164),(s*1.07,2.296,1.263),(s*1.07,2.309,1.241)],.007)
    # Side cooling path and exposed lower sill.
    def sidepatch(m,st,off=.007):
        rows=[]
        for (a,b,c),(d,e,f) in zip(st,st[1:]):
            for t in steps(4)[:-1]:
                rows.append([wall(s,mix(a,d,t),mix(mix(b,e,t),mix(c,f,t),v),off) for v in steps(11)])
        loft(m,rows,False,False)
    sidepatch(lac,[(.024,.27,.27),(.183,.253,.342),(.34,.248,.456),(.492,.255,.596),(.633,.266,.716),(.72,.29,.711),(.81,.339,.693),(.881,.37,.642),(.906,.404,.601)],.019)
    tube(black,[wall(s,y,z,.023) for y,z in [(.023,.27),(.183,.342),(.34,.456),(.492,.596),(.633,.716),(.802,.697),(.9,.603)]],.014)
    sidepatch(trim,[(.506,.384,.385),(.61,.465,.514),(.69,.516,.572),(.732,.558,.58)],.041)
    tube(lac,[wall(s,y,z,.021) for y,z in [(.054,.266),(.343,.244),(.541,.255),(.74,.296),(.844,.356)]],.009)
    for i in range(5):
        y=.632+i*.044
        tube(alloy,[wall(s,y-.061,.342,.022),wall(s,y,.485,.023),wall(s,y+.027,.658,.022)],.007)
    for line in [[(-.608,.725),(-.707,.615),(-.747,.41),(-.765,.305),(-.665,.246),(-.342,.244),(-.036,.252),(.187,.356),(.373,.523),(.55,.717)],[(-.874,.197),(-.789,.412),(-.748,.635),(-.672,.714)]]:
        pts=[]
        for (a,b),(c,d) in zip(line,line[1:]):
            pts.extend([wall(s,mix(a,c,v),mix(b,d,v),.003) for v in steps(4)])
        tube(dark,pts,.0038)
    tube(lac,[wall(s,y,.656,.012) for y in [.181,.223,.287,.31]],.012)
    loft(black,[[(s*x,y,z) for x,z in [(.64,.102),(w,.095),(w+.018,.114),(w,.143),(.695,.182)]] for y,w in [(-.987,.996),(-.726,.989),(-.264,.95),(.236,.958),(.575,.995),(.993,1.016)]])
    tube(trim,[(s*w,y,.124) for y,w in [(-.93,1.011),(-.71,.997),(-.264,.966),(.236,.974),(.569,1.009),(.955,1.026)]],.008)
    plate(black,[(s*x,y,z) for x,y,z in [(.97,.217,.106),(.996,.625,.116),(1.026,.958,.113),(1.028,.916,.3),(1.006,.82,.234)]],X*s,.01)
    # Thin carbon mirror arm, teardrop cap, reflective face.
    plate(trim,[(s*x,y,z) for x,y,z in [(.793,-.48,.777),(.854,-.48,.774),(1.03,-.534,.9),(1.018,-.56,.905)]],Y,.03)
    tube(trim,[(s*.776,-.467,.787),(s*.927,-.5,.824),(s*1.07,-.555,.899)],.016,10)
    def mir(y,w,h,z):return [(s*(1.072+w*cos(2*pi*v/18)),y,z+h*sin(2*pi*v/18)) for v in range(18)]
    loft(lac,[mir(-.658,.017,.013,.929),mir(-.621,.074,.03,.931),mir(-.546,.106,.046,.939),mir(-.495,.097,.047,.94)])
    loft(mirror,[mir(-.493,.085,.039,.94),mir(-.491,.083,.037,.94)])
    # Front face and splitter. Vents follow the underlying front curvature.
    def front(u,v,k=0):
        x,y,z=deck(s,u,-2.221)
        return (x,y+.076*(1-v)-k,mix(.151,z,v))
    patch(paint,front,36,9)
    for fn,y in [(front,-2.221),(lambda u,v,k:(s*width(2.256)*u,shape(2.256,u)-.12*(1-v)+k,mix(.236,deck(s,u,2.256)[2],v)),2.256)]:
        patch(paint,lambda u,v:V(fn(1,v,.0)).lerp(V(wall(s,y,mix(floor(y),shoulder(y)-.047,v))),u),2,12)
    patch(dark,lambda u,v:front(u*(.669-.126*v),.006+v*.628,.006),22,4)
    patch(lac,lambda u,v:front(.689+.222*u+v*.087,.023+v*(.513+.182*u),.006),10,5)
    for j in range(3):
        tube(alloy,[front((.636-j*.039)*u,.145+j*.113,.012) for u in steps(9)],.004)
    for j in range(15):
        u=.012+j*.041
        tube(black,[front(u,v,.01) for v in [.03,.331,.275 if u>.54 else .616]],.004)
    tube(trim,[front(.64-.112*u,.013+.604*u,.009) for u in steps(9)],.006)
    loft(paint,[[(s*u*.924,-2.31+.211*u**4,.106),(s*u*.924,-2.299+.209*u**4,.153),(s*u*.924,-1.794,.173),(s*u*.924,-1.785,.112)] for u in steps(22)])
    patch(trim,lambda u,v:(s*.019*u,-2.303+.148*v,.154),2,4)
    tube(trim,[(s*.01,-2.16,.149),(s*.01,-2.197,.343)],.008)
    plate(black,[(s*x,y,z) for x,y,z in [(.848,-2.108,.122),(.953,-1.822,.126),(.961,-1.87,.41),(.901,-1.988,.252)]],X*s,.016)
    for i in range(1):
        h=.239
        plate(trim,[(s*x,y,z+h) for x,y,z in [(.776,-2.055,0),(.824,-2.133,.002),(.975,-2.017,.021),(1.006,-1.832,.095),(.92,-1.816,.077)]],Z,.017)
    # Diamond outline DRL, projector pods and vertical end signature.
    def headlamp(t,v,lift):
        u=.498+.445*t
        y=-2.184+.149*t+.055*t*t+v*(.021+.18*sin(pi*t)**.6+.066*t)
        return deck(s,u,y,lift)
    patch(lac,lambda u,v:headlamp(u,v,.005),20,7)
    tube(head,[headlamp(t,.114,.017) for t in steps(21)],.009)
    tube(head,[headlamp(.988,t,.016) for t in steps(7)],.008)
    for i in range(3):
        a=.414+i*.177
        patch(head,lambda t,v:headlamp(a+.102*t,.44+.367*v,.013),4,3)
    tube(black,[deck(s,.53+.078*t,-2.2+.959*t,.002) for t in steps(27)],.0035)
    for i in range(5):
        y=-1.32+i*.058
        patch(lac,lambda u,v:deck(s,.792+.116*u,y+v*.038-u*.035,.005+.014*v),10,2)
    # Bonnet extractor scoops with bridge and perimeter pinstripes.
    patch(black,lambda u,v:deck(s,.034+u*(.359+.055*v),-1.771+v*.443+.103*u*u,.005),16,19)
    for j in range(4):
        patch(alloy,lambda u,v:deck(s,.038+u*.356,-1.661+j*.079+v*.013+.093*u*u,.013),14,2)
    tube(trim,[deck(s,.452*sin(t*pi*.5),-1.81+.681*(1-cos(t*pi*.5)),.013) for t in steps(34)],.008)
    plate(trim,[(s*x,y,z) for x,y,z in [(.838,-2.156,.12),(.941,-1.983,.123),(.96,-1.849,.219),(.933,-1.986,.164)]],X*s,.009)
    patch(lac,lambda u,v:deck(s,u*.033,-2.195+1.116*v,.009),4,21)
    patch(lac,lambda u,v:deck(s,.047+u*.055,-2.195+.42*v,.008),4,8)
    # Dihedral opening line over the leading corner of the door.
    tube(dark,[deck(s,.83+u*.17,-.619-.096*u,.004) for u in steps(12)],.004)
    tube(dark,[deck(s,.83+u*.17,.694-.111*u,.004) for u in steps(12)],.004)
    # Rear transom and louvred diffuser.
    def aft(u,v,k=0):
        x,y,z=deck(s,u,2.256)
        return (x,y-.12*(1-v)+k,mix(.236,z,v))
    patch(paint,aft,32,10)
    patch(dark,lambda u,v:aft(u*(.912-.026*v),.206+v*.686,.006),25,10)
    for j in range(13):
        u=.146+j*.054
        for k in range(2):
            tube(black,[aft(u,.292+k*.108,.013),aft(u+.027,.345+k*.108,.013),aft(u+.054,.292+k*.108,.013)],.005)
    patch(lac,lambda u,v:aft(.146+u*.764,.555+.123*u*u+v*(.314-.083*u),.017),23,6)
    line=[aft(.181+.701*t,.731+.065*t*t,.029) for t in steps(22)]
    tube(tail,line+[aft(.893,.74,.024),aft(.878,.683,.024),aft(.768,.664,.024)],.016,10)
    tube(tail,[aft(.178+.509*t,.683+.035*t*t,.022) for t in steps(17)],.006)
    tube(steel,[aft(.167+.694*t,.874-.041*t,.021) for t in steps(18)],.005)
    patch(black,lambda u,v:aft(.02+u*.968,.003+(.24+.094*(1-u))*v,.022),20,5)
    loft(black,[[(s*x,y,z) for y,z in [(1.748,.114),(2.222,.217),(2.225,.283),(1.74,.195)]] for x in [0,.44,.91]])
    for i in range(4):
        x=.212+.199*i
        plate(black,[(s*x,y,z) for y,z in [(1.727,.107),(2.157,.103),(2.262,.279),(2.162,.303),(1.727,.167)]],X*s,.022)
    tube(trim,[(s*.167,2.229,.23),(s*.709,2.23,.23),(s*.912,2.196,.284)],.012)
    tube(tail,[aft(.015,.985,.007),aft(.184,.985,.007)],.007)
def nozzle(y,f):
    return [(f*x,y,.439+f*z) for x,z in [(-.131,-.057),(-.137,.049),(-.118,.074),(.118,.074),(.137,.049),(.131,-.057),(.104,-.082),(-.104,-.082)]]
loft(steel,[nozzle(2.114,.89),nozzle(2.273,1),nozzle(2.286,.961),nozzle(2.285,.877)],True,False)
loft(dark,[nozzle(2.285,.877),nozzle(2.238,.847)])
for i in [-1,0,1]:box(alloy,(i*.068,2.281,.435),(.006,.014,.106))
# A sweeping splitter, double sill, wheel-arch lips, central gold divider.
for s in [-1,1]:
    tube(lac,[wall(s,y,.151,.014) for y in np.linspace(-.93,.91,30)],.016)
    plate(trim,[(s*x,y,z) for x,y,z in [(.816,-2.181,.12),(.91,-2.089,.12),(.949,-1.83,.159),(.956,-1.87,.21),(.91,-2.07,.142)]],X*s,.009)
    for i in [-1,1]:
        tube(lac,[wall(s,y,floor(y)+.006,.012) for y in np.linspace(i*base-.39,i*base+.39,43)],.008)
    for t in [.11,.19,.27,.35]:
        tube(lac,[deck(s,.699+u*.123,-1.42+t+.066*u,.008) for u in steps(9)],.008)
for (group,m,sm,b),(vertices,faces) in batches.items():
    if group!=hull:continue
    for i,(x,y,z) in enumerate(vertices):
        q=smooth((-y-1.44)/.86)
        vertices[i]=x,y-q*(.102-.119*x*x),z+.046*q*smooth((z-.19)/.18)
