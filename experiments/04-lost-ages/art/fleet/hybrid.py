"""Original off-road concept, external dampers, underbody protection, two drive units."""
exec((src/'aventador.py').read_text())
skin([(-L,.784,.851,.853),(-1.899,1.028,.928,1.119),(-1.506,W,.976,1.212),(-.922,.964,1.01,1.108),(0,.831,1.05,1.127),(.724,.942,1.047,1.081),(1.47,W,1.104,1.206),(1.934,1.008,1.041,1.137),(L,.813,.91,.957)],-1.001,1.087,-.418,.472,False,.096,.084)
for s in [-1,1]:
    winglet(s,.807,-.396,1.121,1.34)
    for k in [-1,1]:
        # Rolled external arch caps, longitudinal recovery rails and rear coilovers.
        loft(black,[[(s*x,k*base+r*cos(a),R+r*sin(a)) for x,r in [(.791,.593),(1.153,.599),(1.207,.581),(1.21,.548),(.773,.554)]] for a in stations(49,-.17,pi+.17)])
        tube(trim,[(s*1.209,k*base+.579*cos(a),R+.579*sin(a)) for a in stations(33,.235,pi-.235)],.008)
        rod(alloy,(s*.193,k*base,.564),(s*1.013,k*base,.512),.091)
        rod(steel,(s*.617,k*base,.584),(s*.833,k*base,.809),.029)
        tube(trim,[(s*.635+.212*s*t+.06*cos(t*pi*18),k*base+.06*sin(t*pi*18),.589+.204*t) for t in stations(92)],.013,5)
        tube(black,[(s*x,k*y,z) for x,y,z in [(0,L+.018,.48),(.643,L+.012,.48),(.902,L-.172,.566),(1.014,L-.315,.641)]],.046)
        vent(s,k,.189,.82,0,.549,0,.61)
        patch(black,lambda t,u:end(k,s,.606+.349*u,.317+.53*t,.028),15,6)
        for u in [.721,.876]:
            a=end(k,s,u,.63,.049)
            rod(steel,a,a+k*Y*.023,.061,24)
            rod(head if k<0 else tail,a+k*Y*.024,a+k*Y*.029,.046,24)
        for j in range(3):
            tube(steel,[end(k,s,u,.289+j*.186,.032) for u in stations(12,.023,.526)],.011)
        for u in [.229,.487]:
            tube(trim,[end(k,s,u,.374,.069),end(k,s,u,.125,.11),end(k,s,u+.117,.129,.11),end(k,s,u+.117,.364,.073)],.021)
    tube(black,[(s*x,y,z) for x,y,z in [(.826,-.923,.528),(.924,-.806,.464),(.924,.806,.464),(.826,.923,.528)]],.046)
    tube(trim,[(s*.912,-.822,.486),(s*.912,.821,.486)],.018)
    tube(alloy,[(s*.92,-.897,.516),(s*.907,.765,1.014),(s*.841,.938,1.067)],.028)
    tube(black,[(s*.619,-.346,1.672),(s*.621,.413,1.681),(s*.898,1.354,1.194)],.028)
    for y in stations(6,1.181,1.901):
        patch(lac,lambda t,u:deck(s,y+.091*t,.516*u,.029*t+.009),12,3)
    for y in [-.331,.31]:
        rod(steel,(0,y,1.742),(s*.674,y,1.742),.019)
        rod(black,(s*.513,y,1.651),(s*.513,y,1.747),.023)
box(black,(0,-.345,1.784),(1.219,.126,.098),.016)
for x in stations(16,-.549,.549):dial(head,x,-.417,1.788,.023)
