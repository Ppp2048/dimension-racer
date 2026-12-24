"""1969 SportsRoof. Stations in metres from axle midpoint, increasing aft."""
chrome=mat('Polished nickel','#dce3ea',.93,.145)
rubberseal=mat('Weatherstrip','#0b0d11',0,.49)
stripe=mat('Hood satin','#101112',.08,.54)
stripe.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.08
graphite=paint.node_tree.nodes.get('Principled BSDF')
graphite.inputs['Base Color'].default_value=(.038,.035,.041,1.)
graphite.inputs['Metallic'].default_value=.82
graphite.inputs['Roughness'].default_value=.27
graphite.inputs['Coat Weight'].default_value=.56
amber=mat('Amber','#ff841d',.11,.24,.57)
garnet=mat('Ruby lens','#6a0909',.28,.15,.12)
def spline(y,knots):
    ys,zs=zip(*knots)
    i=max(0,min(len(ys)-2,sum(a<=y for a in ys)-1))
    h=ys[i+1]-ys[i]
    t=clamp((y-ys[i])/h)
    def slope(j):
        k=max(0,j-1);l=min(j+1,len(ys)-1)
        return (zs[l]-zs[k])/(ys[l]-ys[k])
    return mix(zs[i],zs[i+1],smooth(t))+h*t*(1-t)*((1-t)*slope(i)-t*slope(i+1))
def w(y):
    return spline(y,[(-2.33,.862),(-2.12,.884),(-1.38,.912),(-.84,.881),(-.23,.853),(.32,.85),(.8,.886),(1.46,.927),(2.1,.903),(2.32,.875)])
def beltline(y):
    return spline(y,[(-2.32,.795),(-1.44,.829),(-.67,.832),(.31,.81),(.63,.814),(1.11,.857),(1.46,.872),(1.9,.871),(2.27,.903),(2.32,.91)])
def side(y,u):
    x = w(y)+spline(u,[(0,-.078),(.08,-.04),(.18,-.026),(.39,-.035),(.58,-.019),(.73,-.009),(.805,0),(.843,-.015),(.965,-.031),(1,-.065)])
    return x,sill+u*(beltline(y)-sill)
def edge(s,y,u,dx=0):
    x,z=side(y,u)
    return (s*(x+dx),y,z)
def band(m,sec):
    loft(m,sec,False,False)
def span(a,b,n=18):return [mix(a,b,i/n) for i in range(n+1)]
# Flow the shoulder edge into the rear sail and tuck the lower valance.
arch=.383
ys=sorted(set(span(-2.32,2.32,122)+[k*base+arch*cos(a) for k in (-1,1) for a in span(0,pi,48)]))
for s in [-1,1]:
    skin=[]
    for y in ys:
        d=abs(abs(y)-base)
        floor=sill if d>arch+.00001 else R+sqrt(max(0,arch*arch-d*d))
        u=(floor-sill)/(beltline(y)-sill)
        skin.append([edge(s,y,max(u,t)) for t in [0,.04,.08,.14,.21,.33,.49,.62,.696,.77,.805,.821,.843,.88,.923,.955,.975,.99,1]])
    band(paint,skin)
    # Rolled steel wheel returns and recessed inner liner.
    for k in [-1,1]:
        hoops=[];liners=[]
        for a in [-.42,-.27,-.11]+span(0,pi,45)+[pi+.11,pi+.27,pi+.42]:
            def arc(q,d):
                y=k*base+(arch+q)*cos(clamp(a/pi)*pi)
                z=R+(arch+q)*(sin(a) if 0<=a<=pi else -max(0,-a,a-pi))
                x=side(y,(z-sill)/(beltline(y)-sill))[0]
                return (s*(max(x,.88)+d),y,z)
            hoops.append([arc(*pair) for pair in [(0,-.06),(-.002,.018),(.004,.026),(.017,.021),(.042,-.006),(.058,-.061)]])
            liners.append([arc(.005,-.035),arc(.005,-.32)])
        band(paint,hoops);band(rubberseal,liners)
        box(rubberseal,(s*.576,k*base,.425),(.012,.79,.492))
    # Lower half of the rocker folds under the floor.
    for a,b in [(-2.32,-base-arch),(-base+arch,base-arch),(base+arch,2.32)]:
        band(paint,[[edge(s,y,0),(s*.58,y,.15)] for y in span(a,b)])
    box(paint,(s*.785,0,.196),(.095,1.97,.08),.014)
    box(chrome,(s*.835,0,.194),(.014,1.928,.021),.005)
    # Door seams and scalloped rear quarter intake.
    for p,q in [(-.81,-.735),(.53,.633)]:
        tube(rubberseal,[edge(s,mix(p,q,u),u,.001) for u in span(.085,1,23)],.004)
    tube(rubberseal,[edge(s,y,.085,.001) for y in span(-.803,.54)],.003)
    tube(chrome,[edge(s,y,.975,.004) for y in span(-.75,.87,42)],.006)
    box(rubberseal,edge(s,.449,.824,.003),(.017,.171,.036))
    box(chrome,edge(s,.449,.834,.02),(.036,.15,.024),.007)
    rod(chrome,edge(s,.47,.728,0),edge(s,.47,.728,.017),.012,14)
    def scoop(t):
        y=mix(.679,1.182,t)
        return [edge(s,y,mix(.6,.846,t),.002),edge(s,y,mix(.63,.846,t),.04*(1-t)),edge(s,y,mix(.839,.846,t),.047*(1-t)),edge(s,y,mix(.863,.846,t),.002)]
    band(paint,[scoop(t) for t in span(0,1)])
    mesh(rubberseal,scoop(0),[(0,1,2,3)])
    for y,material in [(-2.09,amber),(2.13,garnet)]:
        box(chrome,edge(s,y,.385,.004),(.023,.134,.039))
        box(material,edge(s,y,.385,.017),(.01,.123,.03))
box(black,(0,0,.182),(1.182,4.54,.072),.017)
# Pressed bonnet, raised central swage, broad satin inset.
def lid(x,y):
    f=abs(x)/(w(y)-.065)
    return beltline(y)+.02*(1-f*f)+.019*(1-smooth((f-.37)/.18))*(1-smooth((y+.98)/.32))-.012*exp(-((f-.82)/.104)**2)
for a,b in [(-2.32,-.635),(1.605,2.32)]:
    seq=span(a,b,29)
    band(paint,[[(x,y,lid(x,y)) for x in span(-w(y)+.065,w(y)-.065,52)] for y in seq])
    for s in [-1,1]:
        for lo,hi in ([(0,.338),(.344,.35)] if a<0 else []):
            band(stripe,[[(s*x,y,lid(x,y)+.002) for x in span(lo,hi,19)] for y in seq])
        tube(rubberseal,[(s*.577,y,lid(.577,y)+.001) for y in seq],.003)
# Shaker air intake and cowl slots.
loft(stripe,[[(x,y,lid(x,y)+h) for x,h in [(-r,-.023),(-r,.027),(-r*.82,.061*k),(0,.066*k),(r*.82,.061*k),(r,.027),(r,-.023)]] for y,r,k in [(-1.615,.187,1.23),(-1.59,.2,1.25),(-1.34,.206,1.12),(-1.076,.207,.51),(-.945,.18,.06)]])
box(rubberseal,(0,-1.616,.882),(.324,.014,.049))
for i in range(-7,8):box(alloy,(i*.02,-1.624,.883),(.005,.006,.031),.001)
for i in range(-19,20):box(black,(i*.025,-.851,lid(i*.025,-.851)+.001),(.012,.074,.005),.001)
# Compound-curved greenhouse. Separate seals, narrow brightwork and gutters.
def roof(t,u):
    y=mix(-.176,.55,t)+.054*u*u*(1-1.6*t)
    return V((u*(.61+.018*sin(t*pi)),y,1.272+.022*sin(t*pi)-.043*u*u))
def screen(t,u):
    return V((.807*u,-.755+.072*u*u,.853-.02*u*u)).lerp(roof(0,u),t)+V((.008*u,-.021,.013))*sin(pi*t)
def backlight(t,u):
    return roof(1,u*.84).lerp(V((u*.588,1.734-.041*u*u,.895-.024*u*u)),t)+V((0,.016,.019))*sin(pi*t)
for func,m in [(roof,paint),(screen,glass),(backlight,glass)]:
    band(m,[[func(t,u) for u in span(-1,1,28)] for t in span(0,1,16)])
    if m==glass:
        for t in [0,1]:
            tube(rubberseal,[func(t,u) for u in span(-1,1,23)],.015)
            tube(chrome,[func(t,u)+Z*.012 for u in span(-1,1,23)],.007)
for s in [-1,1]:
    def bottom(t):
        y=mix(-.683,1.05,t)
        return V((s*(w(y)-.065),y,beltline(y)))
    def topEdge(t):
        if t<=.61:return roof(t/.61,s)
        return roof(1,s).lerp(bottom(1),(t-.61)/.39)+Z*(.021*sin((t-.61)/.39*pi))
    band(glass,[[bottom(t).lerp(topEdge(t),u) for u in span(0,1,5)] for t in span(0,1,45)])
    tube(paint,[screen(t,s) for t in span(0,1)],.034)
    # Narrow rear quarter pillar fills the rain gutter corner.
    band(paint,[[topEdge(.61+.39*t),backlight(t,s)] for t in span(0,.15,12)])
    tube(chrome,[screen(t,s)+V((s*.005,-.035,0)) for t in span(0,1)],.007)
    tube(paint,[topEdge(t) for t in span(0,1,39)],.024)
    tube(chrome,[topEdge(t)+X*(s*.023) for t in span(0,1,39)],.007)
    tube(chrome,[bottom(t)+X*(s*.004) for t in span(0,1,38)],.01)
    for t in [.734]:
        tube(black,[bottom(t),topEdge(t)],.012)
        tube(chrome,[bottom(t)+X*(s*.012),topEdge(t)+X*(s*.012)],.006)
    # Buttress from the fastback roof to the rear haunch.
    buttress=[]
    for t in span(0,1,34):
        inner=backlight(t,s)
        outer=topEdge(.61+.39*t/.5) if t<.5 else V((s*(w(inner.y)-.065),mix(1.05,1.725,2*t-1),beltline(mix(1.05,1.725,2*t-1))))
        buttress.append([inner.lerp(outer,u)+Z*.045*sin(u*pi)*(1-t) for u in span(0,1,12)])
    band(paint,buttress)
    tube(chrome,[backlight(t,s) for t in span(0,1,32)],.009)
    tube(paint,[roof(t,s) for t in span(.95,1,5)]+[backlight(.022,s)],.019)
    rod(chrome,(s*.791,-.512,.806),(s*.937,-.515,.884),.016)
    loft(paint,[[(s*.95+r*cos(a),y,.911+r*sin(a)) for a in span(0,2*pi,22)[:-1]] for y,r in [(-.603,.021),(-.582,.045),(-.55,.058),(-.474,.068)]])
    rod(chrome,(s*.95,-.475,.911),(s*.95,-.465,.911),.068,24)
    rod(alloy,(s*.95,-.465,.911),(s*.95,-.46,.911),.061,24)
# Wheel wells, dark parcel shelf and the flat rear bulkhead.
box(rubberseal,(0,1.379,.819),(1.54,.669,.037))
box(rubberseal,(0,1.645,.495),(1.36,.074,.673))
box(rubberseal,(0,-.729,.512),(1.38,.063,.611))
for s in (-1,1):
    for x in [.27,.51]:
        for i in range(8):
            box(black,(s*(x+.014*i),1.401,.839),(.006,.131,.007),.001)
# Folded nose, inset grille, satin black tail panel.
for k in [-1,1]:
    y=k*2.32
    band(paint,[[(x,y,mix(sill,lid(x,y),u)) for x in span(-w(y)+.065,w(y)-.065,24)] for u in span(0,1,14)])
    for s in [-1,1]:
        band(paint,[[(s*(w(y)-.065),y,mix(sill,beltline(y),u)),edge(s,y,u)] for u in span(0,1,32)])
    # Wraparound bumper with polished face, rolled edges and narrow upper reveal.
    def bumper(x):
        r=abs(x)/.875
        return V((x,k*(2.352-.062*r**14),.421+.022*r*r if k<0 else .464+.012*r*r))
    loft(chrome,[[bumper(x)+V((0,k*a,b)) for a,b in [(-.063,-.024),(.014,-.043),(.037,-.033),(.042,.017),(.037,.036),(.012,.045),(-.065,.034)]] for x in span(-.876,.876,78)])
    for s in [-1,1]:
        box(chrome,(s*.847,k*2.246,.444 if k<0 else .476),(.067,.20,.074),.017)
# Low stand-off deck spoiler, warm glass and blacked out headlamp buckets.
for s in (-1,1):
    box(black,(s*.49,2.078,.943),(.028,.13,.137),.007)
    band(rubberseal,[[(s*x,-2.321,z) for z in [.488,.762]] for x in span(.502,.823)])
    disk_x=s*.585
    rod(amber,(disk_x,-2.332,.695),(disk_x,-2.355,.695),.025,18)
loft(stripe,[[(x,2.01,.979-.028*x*x),(x,2.185,1.022-.028*x*x),(x,2.192,1.002-.028*x*x),(x,2.017,.96-.028*x*x)] for x in span(-.782,.782,32)])
beam=head.node_tree.nodes.get('Principled BSDF')
beam.inputs['Emission Color'].default_value=(1,.51,.139,1)
beam.inputs['Base Color'].default_value=(.65,.34,.09,1)
# Blacked out front grille with eggcrate mesh behind paired lamps.
grille=[(-.614,-2.329,.754),(-.534,-2.329,.492),(-.48,-2.329,.463),(.48,-2.329,.463),(.534,-2.329,.492),(.614,-2.329,.754),(.595,-2.329,.778),(-.595,-2.329,.778)]
band(rubberseal,[[(x*.851,-2.329,.463),(x,-2.329,.778)] for x in span(-.604,.604,32)])
tube(chrome,grille+[grille[0]],.012)
for i in range(-27,28):
    x=i*.021
    box(black,(x,-2.34,.616+max(0,abs(x)-.503)*1.5),(.005,.009,.28-3*max(0,abs(x)-.503)),0)
for i in range(13):
    box(alloy,(0,-2.34,.489+.022*i),(1.02+.013*i,.006,.003),0)
def disk(m,x,y,z,r,d=.009,n=40):
    rod(m,(x,y,z),(x,y+(d if y>0 else -d),z),r,n)
for s in [-1,1]:
    for x,z,r in [(.713,.627,.088),(.434,.625,.086)]:
        x*=s
        disk(rubberseal,x,-2.322,z,r+.025,.022)
        disk(chrome,x,-2.344,z,r+.014)
        disk(black,x,-2.353,z,r+.008)
        disk(chrome,x,-2.362,z,r+.003,.005)
        disk(head,x,-2.367,z,r-.005,.004)
        # Flutes across the sealed beams.
        for i in range(-4,5):
            h=(r-.009)*sqrt(1-(i*.20)**2)
            box(steel,(x+i*r*.18,-2.372,z),(.002,.001,2*h),0)
    box(black,(s*.618,-2.324,.323),(.196,.026,.057),.014)
    box(amber,(s*.618,-2.341,.323),(.162,.013,.033),.006)
    box(chrome,(s*.497,-2.374,.423),(.036,.06,.127),.015)
    rod(steel,(s*.447,-1.97,lid(.447,-1.97)),(s*.447,-1.97,lid(.447,-1.97)+.009),.025,20)
box(black,(0,-2.324,.288),(.945,.025,.098),.018)
for i in range(-8,9):box(alloy,(i*.052,-2.341,.286),(.01,.011,.093),0)
loft(stripe,[[(x,-2.228,.221),(x,-2.318,.217),(x,-2.405+.137*(x/.91)**8,.107),(x,-2.39+.137*(x/.91)**8,.095),(x,-2.212,.192)] for x in span(-.89,.89,62)])
# Sculpted rear valance and period three-bar lamps in individual bezels.
panel=[(-.807,2.327,.837),(-.786,2.327,.545),(-.747,2.327,.526),(.747,2.327,.526),(.786,2.327,.545),(.807,2.327,.837)]
band(stripe,[[(x,2.332,z) for z in span(.526,.837,16)] for x in span(-.792,.792,33)])
tube(chrome,panel+[panel[0]],.007)
for s in [-1,1]:
    for i in range(3):
        x=s*(.401+.132*i);z=.68+i*.004
        box(rubberseal,(x,2.332,z),(.129,.03,.255),.014)
        box(chrome,(x,2.35,z),(.113,.023,.232),.009)
        box(garnet,(x,2.366,z),(.098,.022,.213),.008)
        box(tail,(x,2.382,z),(.065,.017,.177),.007)
        for j in [-1,1]:
            box(garnet,(x+j*.028,2.389,z),(.005,.006,.176),.002)
    x=s*.582
    disk(chrome,s*.446,2.321,.356,.042)
    disk(ivory,s*.446,2.331,.356,.033)
    disk(rubberseal,x,2.32,.238,.075)
    rod(chrome,(x,2.09,.217),(x,2.393,.217),.057,26)
    disk(rubberseal,x,2.395,.217,.05,.003)
    box(chrome,(s*.253,2.38,.455),(.043,.051,.15),.011)
disk(chrome,0,2.33,.684,.1,.02)
disk(black,0,2.35,.684,.083)
disk(steel,0,2.36,.684,.063)
disk(black,0,2.37,.684,.049)
for i,m in [(-1,tail),(0,ivory),(1,alloy)]:
    box(m,(i*.013,2.381,.684),(.012,.003,.059),.001)
box(rubberseal,(0,2.328,.296),(.36,.018,.175),.008)
box(chrome,(0,2.342,.296),(.32,.016,.149),.004)
box(stripe,(0,2.353,.296),(.307,.006,.136),.001)
for x in [-.136,.136]:
    disk(chrome,x,2.357,.348,.005,.002,10)
# Cowl wipers with articulated low-profile blade arms.
for x in [-.19,.492]:
    def wipe(t):
        return screen(.017+.07*t,(x-.512*t)/.81)+V((0,-.013,.012))
    a,b=wipe(0),wipe(.45)
    rod(alloy,a,b,.007)
    rod(black,a+Z*.001,b+Z*.002,.004)
    tube(rubberseal,[wipe(t) for t in span(.148,1.08,10)],.006)
    rod(chrome,a-Z*.012,a+Z*.015,.012)
# Door weatherstrip and side lower crease lines.
for s in [-1,1]:
    for u in [.138,.165,.199]:
        band(stripe,[[edge(s,y,u,.002),edge(s,y,u+(.025 if u==.165 else .011),.002)] for y in span(-.956,.956,36)])
    for i,m in [(-1,tail),(0,ivory),(1,alloy)]:
        box(m,edge(s,-.884+i*.014,.691,.004),(.011,.011,.051),.002)
    # Bonnet pin hardware.
    tube(steel,[(s*(.447+.035*cos(t)),-1.97+.052*sin(t),lid(.447,-1.97)+.014) for t in span(0,2*pi,21)],.002)
    tube(black,[(s*.447,-1.97,lid(.447,-1.97)+.019),(s*.41,-1.94,lid(.41,-1.94)+.019)],.004)
# Small galloping badge on the grille.
pony=[(-89,14),(-76,24),(-75,32),(-69,29),(-56,31),(-34,15),(-20,12),(-4,13),(12,18),(28,18),(37,14),(48,17),(62,11),(81,17),(58,5),(47,8),(61,3),(76,5),(59,-1),(43,3),(37,-7),(51,-17),(71,-23),(69,-28),(48,-23),(31,-11),(22,-11),(35,-18),(53,-30),(49,-33),(23,-20),(8,-7),(-7,-10),(-25,-7),(-32,-11),(-63,-16),(-79,-24),(-82,-21),(-66,-11),(-44,-5),(-63,-5),(-87,-11),(-90,-7),(-68,1),(-48,3),(-58,13),(-61,21),(-77,15),(-82,10)]
mesh(chrome,[(-.291-x*.00091,-2.36,.624+z*.00105) for x,z in pony],[list(range(len(pony)))])
# Raised period plate lettering, sized for the chase camera.
forms={'S':[[[1,1],[0,1],[0,.5],[1,.5],[1,0],[0,0]]],
       'P':[[[0,0],[0,1],[1,1],[1,.5],[0,.5]]],
       '6':[[[1,1],[0,1],[0,0],[1,0],[1,.5],[0,.5]]],
       '9':[[[0,0],[1,0],[1,1],[0,1],[0,.5],[1,.5]]],
       '-':[[[0,.5],[1,.5]]]}
for i,letter in enumerate('SP-69'):
    for path in forms[letter]:
        tube(ivory,[(-.118+.051*i+.032*u,2.367,.256+.079*v) for u,v in path],.0037,6)
# Ease the corners into a small central projection at the grille. Preserve
# the long flat waist and cabin and gradually tuck the valance under.
for (group,material,sm,bevel),(vertices,faces) in batches.items():
    if group!=hull:continue
    for i,(x,y,z) in enumerate(vertices):
        u=smooth((abs(y)-1.891)/.45)
        if u==0:continue
        r=abs(x)/.9
        if y>0:
            d=.073*r**3+.018*r+.073*smooth((.451-z)/.212)+.029*smooth((z-.714)/.16)
            if z<.222:d-=.05*smooth((.222-z)/.06)
        else:
            d=.064*r**3+.068*smooth((.46-z)/.29)+.024*smooth((z-.695)/.17)
        vertices[i]=(x,y-u*d*(1 if y>0 else -1),z)
# Move the nose forward between recessed lamp bowls, taper the rear quarters.
for (group,m,sm,b),(vertices,faces) in batches.items():
    if group!=hull:continue
    for i,(x,y,z) in enumerate(vertices):
        r=abs(x)
        vertices[i]=(x,y+smooth((y-1.84)/.44)*(.069+.062*(1-r)) - smooth((-y-1.903)/.39)*(.11-.14*r*r),z+.038*smooth((z-.864)/.39))
