"""SP3 with projecting fenders, inlet blades and horizontal rear fins."""
exec((src/'aventador.py').read_text())
skin([(-L,.865,.439,.493),(-2,.982,.511,.726),(-1.386,1.01,.594,.834),(-.747,.958,.695,.803),(.022,.895,.767,.799),(.738,.972,.824,.925),(1.326,W,.862,.963),(1.946,.973,.833,.893),(L,.91,.768,.826)],-1.117,1.115,-.373,.404,False,.278,.207)
for s in [-1,1]:
    winglet(s,.773,-1.352,.819,1.023)
    vent(s,-1,.051,.542,0,.673,0,.772)
    vent(s,-1,.098,.612,.78,.989,.798,.992)
    vent(s,1,.148,.89,0,.985,0,.994)
    for i in range(8):
        y=.201+i*.088
        patch(paint,lambda t,u:end(1,s,u*(.975-.189*(1-y)**2),y+.024*t,.043+.057*t),32,3)
        tube(paint,[end(1,s,u*(.975-.189*(1-y)**2),y+.021,.103) for u in stations(24)],.008)
    for v,d,r,m in [(.912,.033,.032,ruby),(.926,.068,.011,tail)]:
        tube(m,[end(1,s,u,v,d) for u in stations(26,0,.975)],r)
    tube(tail,[wall(s,y,.026,.022) for y in stations(10,1.927,2.328)],.011)
    # Recessed headlights and lower floating splitter.
    patch(ink,lambda t,u:deck(s,-2.298+.095*t+.167*u,.576+.4*u,.012),18,6)
    for v in [.026,.092]:
        tube(head,[deck(s,-2.302+.167*u+v,.576+.4*u,.026) for u in stations(23)],.008)
    for j in range(3):
        tube(lac,[end(-1,s,u,.136+j*.104,.051) for u in stations(15,.01,.71)],.014)
    patch(lac,lambda t,u:end(-1,s,u,.044*t,.112+.061*t),28,4)
    for j in range(3):
        patch(ink,lambda v,u:deck(s,-1.572+j*.068+.036*v+.091*u,.628+.231*u,.013),18,4)
    tube(ink,[deck(s,y,.452+.056*cos(y*pi*2),.004) for y in stations(36,-2.314,-1.146)],.003)
    # Air blades on the doors and rear engine cover.
    patch(ink,lambda v,u:wall(s,-.572+1.411*u,.282+.511*(1-u)**2+.508*v*sin(u*pi*.78),.022),35,11)
    patch(paint,lambda v,u:wall(s,-.594+1.482*u,.27+.511*(1-u)**2+.089*v,.031+.083*v*sin(pi*u)),39,5)
    patch(paint,lambda v,u:wall(s,-.717+1.474*u,.799+.071*v-.15*u*u,.033+.049*sin(pi*u)),28,4)
    patch(glass,lambda v,u:deck(s,1.144+.807*v,.366*u,.015),15,22)
    for j in range(6):
        y=1.062+.128*j
        patch(black,lambda v,u:deck(s,y+.056*v+.093*u,.409+.168*u,.017),14,4)
    for u in [.161,.282]:
        pipe(s*u,L+.011,.293,.061)
    fins(s,1,5)
    rod(trim,(s*.806,-1.235,.814),(s*.818,-1.235,.844),.013,6)
