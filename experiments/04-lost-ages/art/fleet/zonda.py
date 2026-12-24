"""F coupe coachwork. Stations measured aft from the wheelbase midpoint."""
from math import asin
ink=mat('Vent shadow','#08090d',.08,.49)
chrome=mat('Brightwork','#d6d4cd',.95,.145)
ember=mat('Garnet','#720609',.31,.195)
amber=mat('Indicator','#fc8c13',.26,.17,.33)
crystal=mat('Projector','#7f96ac',.81,.098)
def curve(knots):
    def sample(y):
        i=next((k for k in range(len(knots)-1) if y<=knots[k+1][0]),len(knots)-2)
        a,l=knots[max(0,i-1)];b,m=knots[i];c,n=knots[i+1];d,r=knots[min(len(knots)-1,i+2)]
        t=clamp((y-b)/(c-b))
        return mix(m,n,smooth(t))+(c-b)*t*(1-t)*((1-t)*(n-l)/(c-a)-t*(r-m)/(d-b))
    return sample
def steps(a,b,n):return [mix(a,b,i/n) for i in range(n+1)]
def sheet(m,rows):loft(m,rows,False,False)
def oval(m,p,r,segments=22,n=10):
    x,y,z=p;u,v,w=r
    loft(m,[[(x+u*sin(t)*cos(a),y+v*cos(t),z+w*sin(t)*sin(a)) for a in steps(0,pi*2,segments)[:-1]] for t in steps(.012,pi-.012,n)])
side=curve([(-L,.78),(-2.12,.909),(-1.78,.999),(-1.38,1.016),(-.82,.952),(-.21,.923),(.21,.938),(.84,1.004),(1.39,W),(1.8,1.009),(2.12,.955)])
crest=curve([(-L,.316),(-2.09,.439),(-1.86,.612),(-1.64,.736),(-1.37,.79),(-1.12,.782),(-.82,.715),(-.44,.70),(.11,.75),(.6,.817),(1.35,.91),(1.72,.89),(2.12,.809)])
deck=curve([(-L,.315),(-2.08,.409),(-1.65,.565),(-1.22,.731),(-1.03,.746),(-.5,.76),(.12,.811),(.67,.918),(1.41,.865),(1.9,.812),(2.12,.797)])
cut=curve([(-L,.274),(-1.84,.31),(-1,.34),(-.25,.391),(.47,.442),(1.0,.48),(1.74,.566),(2.12,.61)])
def skin(x,y):
    t=abs(x)/side(y)
    return mix(deck(y),crest(y),smooth((t-.445)/.376))-.045*smooth((t-.82)/.169)+.013*exp(-((t-.55)/.035)**2)*smooth((-y-1.15)/.9)
def st(y,t):
    return y+.135*smooth((-y-1.93)/.287)*t**2-.065*smooth((y-1.85)/.27)*t**2
def fore(s,y,t):return (s*t*side(y),st(y,t),skin(side(y)*t,y))
def arch(y):
    d=abs(abs(y)-base)
    return max(cut(y),R+sqrt(max(0,.382**2-d*d))) if d<=.382 else cut(y)
def rail(s,y,v):
    h=skin(.989*side(y),y)
    return (s*side(y)*(.989+.017*sin(pi*v)-.012*v),st(y,.989),mix(h,arch(y),v)+.01*sin(pi*v))
def line(m,pts,r=.004):tube(m,pts,r,6)
# Three body sections use a common station grid. The centre aperture is
# open, with a thin carbon return along the inside of the rocker panels.
arc=[base+.382*cos(t) for t in steps(0,pi,40)]
grid=sorted(set(round(y,6) for y in steps(-L,2.12,105)+arc+[-v for v in arc]+[-1.22,.67]))
for sign in (-1,1):
    s=sign
    for ys in [[y for y in grid if y<=-1.22],[y for y in grid if y>=.67]]:
        sheet(paint,[[fore(s,y,u) for u in steps(0,.615,11)] for y in ys])
    sheet(paint,[[fore(s,y,u) for u in steps(.615,.989,14)]+[rail(s,y,v) for v in [.06,.16,.36,.61,.84,.96,1]] for y in grid])
    for k in (-1,1):
        lip=[(s*.977*side(y),st(y,.989),arch(y)) for y in grid if abs(y-k*base)<=.382]
        sheet(black,[[p,(p[0]-.34*s,p[1],p[2]-.004)] for p in lip])
        # Dark backing inside the wheel arch, behind both tyre sidewalls.
        plate=[(.645*s,k*base+.388*cos(a),R+.388*sin(a)) for a in steps(0,pi,34)]
        plate += [(.645*s,k*base-.388,.16),(.645*s,k*base+.388,.16)]
        mesh(ink,plate,[list(range(len(plate)))])
        for j in [-1,1]:
            y=k*base+j*.382
            h=arch(y)
            sheet(black,[[(s*x,y,z) for x in [.635,side(y)*.971]] for z in [.153,h]])
        line(paint,lip,.008)
        line(black,[(p[0]-.01*s,p[1],p[2]-.009) for p in lip],.009)
    # Carbon sidepods and the backwards-facing NACA ducts below the door.
    def rocker(y,v):
        scoop=exp(-((y+.05)/.65)**4)*sin(pi*v)
        return (s*(side(y)*.979-.103*scoop+.009*sin(2*pi*v)),y,mix(cut(y),.151,v))
    sheet(black,[[rocker(y,v) for v in steps(0,1,15)] for y in steps(-.982,.982,39)])
    line(ink,[rocker(y,0) for y in steps(-.98,.98,30)],.012)
    sheet(ink,[[rocker(y,v) for v in [.18,.37,.51]] for y in steps(-.64,.45,25)])
    line(alloy,[rocker(y,.58) for y in steps(-.65,.47,20)],.009)
    box(black,(s*.852,0,.144),(.244,1.98,.048),.014)
    for y0,y1 in [(-.978,-.79),(.195,.297)]:
        line(ink,[rail(s,mix(y0,y1,v),1-v) for v in steps(0,1,17)])
        line(ink,[fore(s,y1,u) for u in steps(.65,.989,13)])
    oval(ink,(s*.947,.292,.677),(.013,.04,.053))
    oval(paint,(s*.95,.268,.672),(.014,.023,.05))
    rod(chrome,(s*.929,.147,.651),(s*.948,.147,.651),.021,18)
    rod(ink,(s*.949,.147,.651),(s*.952,.147,.651),.011,12)
    oval(steel,(s*.953,-.767,.543),(.01,.076,.024))
    # Twin teardrop projector housings follow the compound bonnet.
    for i,x in enumerate([.555,.69]):
        y=-1.853+.048*i
        def lamp(u,v,h=.011):
            px=x+u*.063+v*.018;py=y+v*.182
            return (s*px,st(py,px/side(py)),skin(px,py)+h)
        loft(ink,[[lamp(r*sin(a),r*cos(a)) for a in steps(0,pi*2,32)[:-1]] for r in [.015,.3,.6,.82,.985,1]],True,False)
        c=V(lamp(0,-.01,.008));n=V((0,-.84,.54))
        for m,d,r in [(alloy,.019,.055),(chrome,.026,.046),(ink,.03,.042),(crystal,.038,.039),(head,.041,.031)]:
            rod(m,c+n*(d-.01),c+n*d,r,28)
        oval(amber,lamp(0,-.73,.014),(.024,.021,.012))
    # Curved mirror stalks with separate shell, inset and silver lens.
    stem=[(s*(.733+.185*t),-1.17+.103*t,.767+.169*t-.042*t*t) for t in steps(0,1,10)]
    line(black,stem,.016)
    oval(black,stem[0],(.044,.056,.018))
    oval(paint,(s*.95,-1.05,.914),(.098,.103,.047))
    oval(black,(s*.95,-1.004,.915),(.093,.061,.044))
    oval(chrome,(s*.95,-.981,.916),(.086,.044,.036))
# Cabin section. Screen, door lights and roof share their borders.
roof=curve([(-1.22,.731),(-.939,.908),(-.614,1.064),(-.4,1.123),(-.118,1.14),(.124,1.12),(.415,1.033),(.67,.918)])
def canopy(s,y,u):
    w=side(y)*.615
    rel=smooth((y+1.22)/.42)*smooth((.67-y)/.52)
    z=mix(roof(y),skin(w,y),mix(smooth((u-.74)/.26),.13*u*u+.87*u**5,rel))
    return V((s*w*u,y,z))
for s in (-1,1):
    def patch(m,a,b,lo,hi,n=16,d=12):
        sheet(m,[[canopy(s,y,mix(lo(y),hi(y),u)) for u in steps(0,1,d)] for y in steps(a,b,n)])
    zero=lambda y:0;one=lambda y:1
    edge=lambda y:.775+.212*smooth((-.50-y)/.55)
    patch(glass,-1.22,-.48,zero,edge,31,22)
    patch(paint,-.48,.67,zero,edge,38,21)
    patch(glass,-1.22,.67,edge,one,52,10)
    line(black,[canopy(s,y,1) for y in steps(-1.22,.67,41)],.014)
    line(black,[canopy(s,y,edge(y)) for y in steps(-1.22,.67,42)],.025)
    line(paint,[canopy(s,y,edge(y))+Z*.016 for y in steps(-.48,.658,27)],.012)
    for y in [-1.22,-.48,.67]:line(black,[canopy(s,y,u) for u in steps(0,edge(y),18)],.012)
    line(black,[canopy(s,mix(.117,.235,t),mix(.775,1,t)) for t in steps(0,1,11)],.021)
    line(black,[canopy(s,mix(-.79,-.62,t),mix(1,.79,t)) for t in steps(0,1,12)],.011)
    box(black,(s*.616,-.25,.438),(.068,1.651,.496),.012)
box(black,(0,.586,.559),(1.25,.1,.668),.021)
box(black,(0,-1.165,.414),(1.23,.113,.594),.009)
box(black,(0,0,.148),(1.245,4.07,.071),.012)
# Split front air dam, chin splitter and nose blade.
for s in (-1,1):
    sheet(paint,[[fore(s,-L,t),(s*t*.777,st(-L,t)-.004,.285),(s*t*.742,st(-L,t)+.04,.25)] for t in steps(0,.989,31)])

    sheet(ink,[[(s*t*.742,st(-L,t)+.046,.253),(s*t*.742,st(-L,t)+.046,.134)] for t in steps(.08,1,26)])
    for t in steps(.1,.97,39):
        rod(alloy,(s*t*.742,st(-L,t)+.041,.25),(s*t*.742,st(-L,t)+.041,.133),.0026,5)
    for z in steps(.15,.245,6):
        line(black,[(s*t*.742,st(-L,t)+.038,z) for t in steps(.077,.99,10)],.004)
    loft(black,[[(s*t*.93,-L-.041+.186*t*t,.105),(s*t*.93,-L-.04+.186*t*t,.137),(s*t*.93,-1.766,.151),(s*t*.93,-1.766,.106)] for t in steps(0,1,22)])
    sheet(black,[[rail(s,y,1),(s*side(y)*.96,st(y,.989),.128)] for y in steps(-L,-1.748,19)])
    loft(paint,[[(s*x,y,.143),(s*(x+.057),y,.143),(s*(x+.083),y,.298),(s*(x-.025),y,.294)] for x,y in [(.741,-2.118),(.801,-2.045),(.886,-1.887)]])
    for m,y,r in [(chrome,-2.108,.043),(ink,-2.116,.036),(head,-2.12,.022)]:
        rod(m,(s*.589,y+.05,.199),(s*.589,y,.199),r,24)
    line(ink,[fore(s,y,.482) for y in steps(-L,-1.221,20)],.003)
loft(paint,[[(x,y,z) for x,z in [(-w,.31),(w,.31),(.034,.128),(-.034,.128)]] for w,y in [(.061,-2.244),(.113,-2.106)]])
sheet(black,[[ (x,-1.415+t*.193,deck(-1.415+t*.193)+.003) for x in [-.071*sqrt(t),.071*sqrt(t)]] for t in steps(.002,1,12)])
oval(trim,(0,-1.29,deck(-1.29)+.011),(.039,.017,.01))
line(black,[(.08,-1.19,.761),(-.215,-1.134,.814),(-.449,-1.108,.834)],.009)
# Rear clamshell and broad recessed grille.
box(ink,(0,2.085,.517),(1.668,.134,.524),.04)
for s in (-1,1):
    sheet(paint,[[fore(s,2.12,t),(s*t*.936,st(2.12,t)+.034,.782),(s*t*.916,st(2.12,t)+.061,.745)] for t in steps(0,.989,31)])
    sheet(black,[[rail(s,y,1),(s*side(y)*.97,st(y,.989)+.05,.348),(s*side(y)*.924,st(y,.989)+.09,.216)] for y in steps(1.748,2.12,18)])
    box(ink,(s*.793,1.861,.351),(.288,.23,.411),.019)
    box(black,(s*.815,2.067,.544),(.25,.17,.464),.042)
    for j,z in enumerate([.40,.545,.682]):
        x=s*(.811-.03*j)
        for m,y,r in [(chrome,2.16,.066),(ember,2.169,.059),(tail,2.176,.048),(ember if j!=1 else crystal,2.179,.032)]:
            rod(m,(x,y-.026,z),(x,y,z),r,28)
    for t in steps(.179,.685,38):
        rod(alloy,(s*t,2.157,.414),(s*t,2.157,.716),.003,4)
    for z in steps(.426,.713,17):
        rod(alloy,(s*.171,2.16,z),(s*.681,2.16,z),.0025,4)
    box(black,(s*.438,2.16,.394),(.56,.024,.038),.01)
    box(paint,(s*.438,2.166,.739),(.61,.031,.043),.01)
    for t in steps(.19,.68,6):
        rod(chrome,(s*t,2.173,.393),(s*t,2.178,.393),.005,6)
    # Reverse lamps and protective bezel under the Pagani centre exhaust.
    box(ink,(s*.454,2.158,.346),(.594,.02,.076),.009)
    box(ember,(s*.552,2.169,.351),(.159,.017,.019),.005)
    box(black,(s*.804,2.104,.289),(.187,.097,.086),.017)
    # Diffuser fins and foil.
    for x in [.127,.414,.72,.88]:
        loft(black,[[(s*x,y,.115),(s*(x+.016),y,.115),(s*(x+.016),y,h),(s*x,y,h)] for y,h in [(1.75,.189),(2.07,.32),(2.205,.196)]])
    loft(black,[[(s*x,1.86+.084*x,.949),(s*x,1.88+.084*x,.974),(s*x,2.053+.071*x,.976),(s*x,2.082+.071*x,.962),(s*x,1.903+.084*x,.944)] for x in steps(0,.837,13)])
    box(black,(s*.837,2.034,.969),(.017,.223,.065),.007)
    for x in [.235,.271]:
        rod(alloy,(s*x,1.77,.827),(s*x,1.998,.963),.014)
        rod(chrome,(s*x,1.925,.808),(s*x,1.998,.962),.012)
    # Quarter vent and carved mesh lines over the engine cover.
    sheet(ink,[[(s*x,y,skin(x,y)+.004) for x in steps(.147,.525,11)] for y in steps(.86,1.696,18)])
    for j in range(13):
        y=.878+j*.066
        line(black,[(s*x,y,skin(x,y)+.007) for x in steps(.147,.528,8)],.009)
    for t in [.595,.929]:
        line(black,[fore(s,y,t) for y in steps(.694,2.116,34)],.004)
    for j in range(3):
        y=.933+j*.075
        line(ink,[(s*x,y,skin(x,y)+.007) for x in steps(.628,.764,8)],.019)
rod(chrome,(0,2.126,.559),(0,2.18,.559),.182,48)
rod(black,(0,2.18,.559),(0,2.186,.559),.167,48)
for x in [-.065,.065]:
    for z in [.495,.623]:
        for m,y,r in [(steel,2.209,.063),(chrome,2.213,.059),(ink,2.215,.052)]:
            rod(m,(x,2.178,z),(x,y,z),r,32)
box(black,(0,1.911,.133),(1.8,.568,.043),.013)
box(tail,(0,2.172,.758),(.292,.026,.019),.004)
# R track package, high central scoop, long rear deck and enlarged wing.
loft(black,[[(x*w,y,z+h*t) for x,t in [(-1,0),(-.85,.81),(-.42,1),(.42,1),(.85,.81),(1,0),(0,-.31)]] for y,w,z,h in [(-.23,.14,1.126,.072),(-.16,.14,1.134,.089),(.42,.137,1.024,.097),(1.43,.116,.773,.056)]])
for s in [-1,1]:
    for j in range(2):
        loft(black,[[(s*(.762+.235*u),y,z+j*.063+.061*u) for y,z in [(-2.134+.318*u,.141),(-2.131+.318*u,.157),(-1.919+.204*u,.187)]] for u in np.linspace(0,1,12)])
for (group,m,sm,b),(vertices,faces) in batches.items():
    if group!=hull:continue
    for i,(x,y,z) in enumerate(vertices):
        lift=smooth((z-.834)/.107)*smooth((y-1.68)/.17)
        vertices[i]=x*(1+.132*lift),y+.21*smooth((y-1.76)/.41)-.094*smooth((-y-1.76)/.37),z+.174*lift
