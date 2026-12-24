"""GT3 race shell, extended front hood, cooling slats, side exhaust and wing."""
exec((src/'aventador.py').read_text())
skin([(-L,.814,.687,.692),(-2.054,.98,.781,.809),(-1.407,W,.793,.893),(-.743,.94,.845,.897),(-.4,.897,.851,.862),(.42,.902,.849,.868),(1.284,W,.896,.934),(2.03,.969,.859,.899),(L,.868,.8,.822)],-.567,1.784,.122,.959,False,.194,.152)
gold=mat('Ochre race stripe','#efab22',.44,.24)
for s in [-1,1]:
    winglet(s,.786,-.172,.84)
    vent(s,-1,.235,.943,0,.646,0,.594)
    vent(s,-1,.047,.637,.689,.995,.68,.902)
    vent(s,1,.155,.604,.027,.993,.118,.955)
    for u in stations(6,.042,.593):
        tube(steel,[end(-1,s,u*(1-.049*v),v,.027) for v in stations(7,.257,.931)],.009)
    for u in [.291,.39]:
        tube(ink,[deck(s,y,u,.004) for y in stations(35,-L,-.536)],.004)
    for j in range(5):
        y=-1.69+j*.106
        patch(lac,lambda v,u:deck(s,y+.044*v+.086*u,.573+.327*u,.006+.012*v),10,4)
        tube(ink,[deck(s,y+.046+.086*u,.573+.327*u,.009) for u in stations(12)],.008)
    patch(ink,lambda v,u:deck(s,-1.945+.69*v,.065+.187*u,.006),12,18)
    for j in range(9):
        patch(alloy,lambda v,u:deck(s,-1.916+j*.073+.031*v,.065+.187*u,.013+v*.015),10,2)
    def lens(t,u,d=.009):
        return deck(s,-2.292+.285*t+(.107+.197*sin(pi*t)**.7)*u,.522+.436*t,d)
    patch(lac,lambda v,u:lens(u,v),20,8)
    tube(head,[lens(t,.158,.023) for t in stations(22)],.011)
    for t in [.335,.55,.765]:
        a=lens(t,.51,.016)
        rod(steel,a,a+Z*.014,.044,22)
        rod(head,a+Z*.015,a+Z*.021,.028,16)
    for j in range(2):
        blade(black,[(s*x,y,h+j*.1) for x,y,h in [(.744,-2.248,.173),(.936,-2.244,.175),(1.025,-2.057,.212),(.99,-1.83,.327)]])
    # Full width livery satin ribbon without sponsor transfers.
    patch(trim,lambda v,u:wall(s,-.932+u*1.855,.916-.673*u+.072*v,.006),32,4)
    patch(gold,lambda v,u:wall(s,-.932+u*1.855,.886-.673*u+.017*v,.006),32,2)
    tube(trim,[wall(s,y,1,.081) for y in stations(25,-.911,.911)],.013)
    blade(ink,[wall(s,y,v,.019) for y,v in [(-.919,.151),(-.609,.201),(-.78,.612),(-.897,.577)]],X*s)
    for j in range(3):
        tube(steel,[wall(s,y,.264+j*.1,.043) for y in stations(5,-.895,-.685-j*.037)],.005)
    for y in [.593,.719]:
        rod(steel,(s*.762,y,.216),(s*.971,y,.216),.054,28)
        rod(ink,(s*.971,y,.216),(s*.973,y,.216),.045,28)
    # Racing roll cage, countersunk fasteners and roof antenna.
    tube(steel,[(s*.637,-.479,.37),(s*.633,-.31,.864),(s*.531,.188,1.169),(s*.524,.839,1.152),(s*.531,1.521,.627)],.022)
    rod(steel,(s*.508,.848,1.154),(-s*.57,.861,.297),.021)
    for y in [-1.99,-.701]:rod(steel,deck(s,y,.475),deck(s,y,.475,.012),.019,14)
    # Narrow, curved rear lamps.
    for m,v,r,d in [(lac,.784,.065,.017),(ruby,.789,.052,.066),(tail,.823,.013,.119),(tail,.75,.008,.118)]:
        tube(m,[end(1,s,u,v+.051*u*u,d) for u in stations(16,.442,.937)],r)
    fins(s,1,6)
    blade(black,[(s*.438,y,z) for y,z in [(1.883,.83),(1.996,.827),(2.273,1.29),(2.132,1.29)]],X*s,.027)
    blade(black,[(s*1.05,y,z) for y,z in [(1.936,1.257),(2.394,1.361),(2.377,1.125),(2.101,1.144)]],X*s,.019)
    tube(trim,[(s*1.07,1.941,1.257),(s*1.07,2.392,1.36)],.011)
loft(black,[[(x,y,h-.021*cos(x*pi)) for y,h in [(1.947,1.266),(2.051,1.285),(2.36,1.336),(2.364,1.305),(2.117,1.241),(1.961,1.243)]] for x in stations(36,-1.05,1.05)])
rod(black,(0,.514,1.224),(0,.537,1.398),.005)
# Central ring and three tapered spokes.
tube(steel,[(.126*cos(a),-L+.017,.442+.126*sin(a)) for a in stations(40,0,2*pi)],.009)
for i in range(3):
    a=i*pi*2/3
    rod(steel,(0,-L+.016,.442),(.126*sin(a),-L+.017,.442+.126*cos(a)),.021,9,.005)
