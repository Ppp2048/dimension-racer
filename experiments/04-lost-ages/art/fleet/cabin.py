dash,seat=spec['dash'],spec['seat']
italian=name=='zonda'
dx=.345 if italian else .369
z=.685 if classic else .599 if italian else .62
cap=mat('Carbon leather','#212327',.035,.49)
pad=mat('Seat centre',{'zonda':'#322a24','carbon':'#424448','nocturne':'#393b41','fastback':'#272529'}.get(name,'#262528'),.035,.54)
bright=mat('Piping','#b5a289' if classic else spec['accent'],.2,.38)
facia=mat('Dashboard insert','#784126' if classic else '#c1c1bf' if italian else '#31353a',.21 if classic else .57,.26)
blue=mat('Instrument backlight','#fdf7d6' if classic or italian else '#acf5ff',.08,.19,.92)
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
    for x in [.599,.193]:
        rod(steel,(side*x,dash+.109,z-.016),(side*x,dash+.161,z-.016),.043,22)
        rod(black,(side*x,dash+.160,z-.016),(side*x,dash+.164,z-.016),.037,22)
        for j in [-2,-1,0,1,2]:box(alloy,(side*x,dash+.166,z-.016+j*.009),(.056,.006,.003),0)
    x=side*dx
    box(cap,(x,seat,.302),(.496,.478,.119),.032)
    for j in [-1,1]:
        bx=x+j*.195
        box(cap,(bx,seat,.375),(.106,.461,.093),.025)
        tube(bright,[(bx,seat-.22,.425),(bx,seat+.173,.425),(bx,seat+.229,.683),(bx,seat+.257,.781)],.004)
    top=H-.142-(.29 if name=='hybrid' else 0)
    def cushion(h,w,y,r):
        return [(x+w*a,seat+y+r*b,h) for a,b in [(-1,0),(-.87,-.66),(-.65,-.24),(0,-.18),(.65,-.24),(.87,-.66),(1,0),(.865,.74),(0,1),(-.865,.74)]]
    loft(cap,[cushion(.314,.226,.163,.08),cushion(.487,.252,.185,.124),cushion(.689,.246,.246,.138),cushion(.776,.244,.27,.114),cushion(.84,.187,.292,.08)])
    # Dished cushions, bolsters and curved lumbar ribs.
    loft(pad,[[(x+t*.151,seat+v,.37+.024*t*t+.012*cos(14*v)) for t in np.linspace(-1,1,13)] for v in np.linspace(-.22,.15,19)],False,False)
    for k in [-1,1]:
        loft(cap,[[(x+k*(w+.03*cos(a)),seat+dy+.062*sin(a),h) for a in np.linspace(0,pi*2,17)[:-1]] for w,dy,h in [
            (.166,.069,.379),(.183,.046,.428),(.188,.07,.56),(.203,.108,.687),(.191,.152,.765),(.135,.227,.823)]])
        tube(bright,[(x+k*.161,seat+dy,h) for dy,h in [(-.006,.401),(-.008,.438),(.026,.57),(.061,.697),(.103,.748)]],.0025)

    for j in range(10):
        loft(pad,[[(x+t*.15,seat+.116+j*.0109-.033*t*t+.031*cos(a),.409+j*.04+.022*sin(a)) for a in np.linspace(0,2*pi,11)[:-1]] for t in np.linspace(-1,1,9)])
        if classic:box(cap,(x,seat-.195+.035*j,.383),(.27,.007,.006),.001)
    for j in [-1,1]:rod(steel,(x+j*.067,seat+.311,.813),(x+j*.067,seat+.311,.909),.011)
    loft(cap,[cushion(h,w,.31,r) for h,w,r in [(.838,.09,.036),(.857,.118,.06),(top-.034,.126,.064),(top,.088,.039)]])
    if not classic:
        for k in [-1,1]:
            path=[(x+k*.096,seat+.176,.779),(x+k*.107,seat+.107,.61),(x+k*.124,seat+.047,.452),(x+k*.061,seat-.038,.398)]
            loft(bright,[[(a+v,b,c) for v in [-.019,.019]] for a,b,c in path],False,False)
            box(steel,(x+k*.108,seat+.096,.597),(.05,.01,.048),.006)
        box(cap,(x,seat-.046,.401),(.1,.055,.035),.007)
        rod(red,(x,seat-.07,.419),(x,seat-.07,.424),.021,16)
    for j in [-1,1]:
        tube(bright,[(x+j*.128,seat+.063+.0109*i,.42+i*.04) for i in range(10)],.002)
x=-dx;y=dash+.30;h=z+.019
rod(alloy,(x,dash+.083,z-.082),(x,y,h),.035)
if classic:
    for j in [-1,1]:dial(x+j*.072,dash+.135,h+.007,.067)
else:
    box(display,(x,dash+.15,h+.036),(.296,.052,.128),.013)
    dial(x,dash+.17,h+.036,.058)
    for i in range(9):box(blue if i<7 else red,(x-.043+i*.011,dash+.185,h+.106),(.007,.009,.004),0)
if name in ('amg','zonda','carbon'):
    for k in [-1,1]:
        for j in range(3):
            rod(bright if j==1 else red,(x+k*.077,y+.012,h+.026*j),(x+k*.077,y+.026,h+.026*j),.009)
        box(alloy,(x+k*.087,y-.034,h+.012),(.032,.012,.123),.006)
radius=.166 if classic else .144
for sign in [-1,1]:
    if not classic:
        # Thumb rests and molded stalks
        rod(cap,(x+sign*.109,y,h-.026),(x+sign*.116,y,h+.058),.028,16,.017)
        rod(black,(x+sign*.027,y-.064,h),(x+sign*.153,y-.054,h+.042),.009)
        rod(alloy,(x+sign*.135,y-.055,h+.038),(x+sign*.17,y-.052,h+.046),.014)
    for a in np.linspace(-.5,.74,19):
        p=V((x+sign*(radius-.009)*cos(a),y+.013,h+(radius-.009)*sin(a)))
        rod(bright,p,p+V((-sign*sin(a),0,cos(a)))*.005,.0009,4)
tube(facia if classic else cap,[(x+radius*cos(a),y,h+radius*max(-1 if classic else -.81,sin(a))) for a in np.linspace(0,2*pi,63)],.016,9)
for a in [0,pi,1.5*pi]:
    u=V((cos(a),0,sin(a)))
    rod(steel if classic or italian else alloy,(x,y,h),V((x,y,h))+u*radius,.018,10,.012)
    for j in range(3):
        v=V((x,y+.015,h))+u*(.063+j*.026)
        rod(black,v,v+Y*.005,.005,8)
rod(cap,(x,y-.03,h),(x,y+.026,h),.056,24)
rod(steel,(x,y+.025,h),(x,y+.034,h),.024,24)
rod(trim,(x,y+.033,h),(x,y+.035,h),.018,16)
box(cap,(0,dash+.151,z-.127),(.284,.135,.254),.022)
box(facia,(0,dash+.222,z-.13),(.244,.024,.225),.007)
if classic:
    for j in range(-1,2):dial(j*.068,dash+.229,z-.068,.029)
    box(black,(0,dash+.24,z-.136),(.185,.03,.046),.006)
else:
    box(display,(0,dash+.24,z-.095),(.211,.018,.142),.005)
    for i in range(7):box(blue,(-.067+i*.021,dash+.251,z-.094),(.014,.004,.008+i*.004),0)
for i in range(3):rod(steel,((i-1)*.07,dash+.233,z-.19),((i-1)*.07,dash+.257,z-.19),.015,18)
box(cap,(0,seat-.165,.334),(.206,.785,.185),.03)
box(alloy,(0,seat-.206,.436),(.172,.431,.023),.006)
for j in range(6):box(black,(-.052+j*.021,seat-.305,.451),(.012,.082,.008),.002)
if name in ('carbon','daytona','aventador'):
    for k in [-1,0,1]:
        rod(alloy,(k*.037,seat-.189,.446),(k*.037,seat-.189,.461),.016,18)
        rod(red if k==0 else steel,(k*.037,seat-.189,.461),(k*.037,seat-.189,.464),.011,18)
else:
    rod(steel,(0,seat-.303,.45),(0,seat-.26,.532),.011)
    rod(facia,(0,seat-.276,.518),(0,seat-.252,.557),.027,16,.023)
for j in [-1,0,1]:
    box(steel,(x+j*.097,dash+.025,.317),(.059,.035,.084),.008)
    for i in [-1,0,1]:box(black,(x+j*.097,dash+.045,.317+.019*i),(.05,.01,.006),.002)

# Vent surrounds, switch banks and the curved stitched dash brow.

for k in [-1,1]:
    if name in ('amg','zonda'):
        rod(alloy,(k*.65,seat+.386,.273),(k*.589,seat+.386,top),.023)
        rod(alloy,(k*.589,seat+.386,top),(-k*.541,seat+.382,.326),.022)
        rod(alloy,(k*.589,seat+.386,top),(k*.567,dash+.3,top),.021)
    for i in range(7):
        rod(bright if i%3==0 else steel,(k*.084,seat-.193+i*.032,.446),(k*.084,seat-.193+i*.032,.455),.008,10)
if classic:
    for k in [-1,1]:
        tube(facia,[(k*.358+.294*cos(t),dash+.163,z+.041+.108*sin(t)) for t in np.linspace(0,pi,32)],.018)
if name=='carbon':
    box(display,(0,dash+.26,z-.079),(.17,.015,.235),.009)
    for i in range(4):
        for j in range(3):box(blue,(.042*(j-1),dash+.269,z-.129+i*.039),(.017,.003,.012),0)
