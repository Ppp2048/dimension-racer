"""Small interior hardware in metres. Bake text into shared material batches."""
# Short markings use Blender's bundled font. No external type or decal files.
glyphs={}
def legend(text,at,size,material=ink,horizontal=False):
    if text not in glyphs:
        curve=bpy.data.curves.new('Pad print','FONT')
        curve.resolution_u=2;curve.body=text;curve.align_x='CENTER';curve.align_y='CENTER'
        ob=bpy.data.objects.new('Marking',curve)
        bpy.context.collection.objects.link(ob)
        geo=ob.to_mesh()
        glyphs[text]=([(v.co.x,v.co.y) for v in geo.vertices],[list(p.vertices) for p in geo.polygons])
        ob.to_mesh_clear()
        bpy.data.objects.remove(ob,do_unlink=True)
        bpy.data.curves.remove(curve)
    pts,fs=glyphs[text]
    mesh(material,[V(at)+size*(X*u+(-Y if horizontal else Z)*v) for u,v in pts],fs)

# Batch the supporting hardware with the parent cockpit.
thread=mat('Saddle thread',{'fastback':'#a55d45','carbon':'#c4a24b','daytona':'#65afd1','aventador':'#b28347','hybrid':'#ba8665'}.get(name,'#a8a5a0'),.03,.67)
satin=mat('Satin bezel','#9b9fa4',.85,.25)
weave=mat('Composite inlay','#28292c',.33,.29)
for side in (-1,1):
    # Recessed belt receivers, fabric edging, shoulder webbing.
    sx=side*.36
    if side==1 and name=='amg':continue
    if not race:
        for sign in (-1,1):
            for j in range(21):
                v=-.189+j*.014
                rod(thread,(sx+sign*.144,seat+v,.394+.012*cos(14*v)),(sx+sign*.144,seat+v+.008,.394+.012*cos(14*(v+.008))),.00105,4)
        for k in (-1,1):
            rod(satin,(sx+k*.167,seat-.235,.275),(sx+k*.167,seat+.19,.275),.009,8)
    for j in range(7):
        t=j*.013
        rod(alloy,(side*.622,seat-.269+t,.45+t*.37),(side*.624,seat-.269+t,.466+t*.37),.002,6)
    for j in range(25):
        b=seat-.394+j*.019
        rod(thread,(side*.668,b,.587),(side*.668,b+.012,.587),.001,5)
    if not race and not classic:
        box(weave,(side*.663,seat-.115,.519),(.012,.389,.038),.004)
        tube(satin,[(side*.654,seat-.309,.497),(side*.654,seat+.079,.497)],.0024)
    # Sill grille and a dash-top demister slot.
    box(black,(side*.485,dash-.067,z+.089+crown(side*.485)),(.176,.043,.009),.004)
    for k in range(3):
        box(alloy,(side*.485,dash-.08+.012*k,z+.094+crown(side*.485)),(.158,.003,.003),0)
parent=mesh.__globals__['parent']=steering
# Turned horn bezel and steering boss. Race wheels expose their quick release.
for r0,m0 in [(.0257,satin),(.024,black)]:
    rod(m0,(x,y+.045,h),(x,y+.047+(m0==black)*.001,h),r0,40)
for j in range(6 if race else 0):
    angle=pi*j/3
    p=V((x+.034*cos(angle),y+.037,h+.034*sin(angle)))
    rod(satin,p,p+Y*.004,.0037,8)
    rod(black,p+Y*.004,p+Y*.0044,.0019,6)
if name=='amg':
    for j in range(3):rod(steel,(x,y+.049,h),(x+.021*sin(j*2*pi/3),y+.05,h+.021*cos(j*2*pi/3)),.0019,6)
else:
    legend({'fastback':'MACH 1','carbon':'K','nocturne':'GR','zonda':'ZONDA','aventador':'V12','hybrid':'AWD','daytona':'SP3'}[name],(x,y+.049,h),.008 if classic or italian else .012,gold if name in ('carbon','daytona','aventador') else satin)
if not classic:
    # Laced seam on the inside of the leather grip. Keep it out of the shift lights.
    for a in np.linspace(.07,2*pi-.07,124):
        p=rim(a);q=rim(a+.026)
        normal=(p-V((x,y,h))).normalized()
        depth=.015+.005*max(0,cos(a*2))**4
        rod(thread,p+Y*depth-normal*.005,q+Y*depth-normal*.009,.00056,4)
    if not race:
        legend('AIRBAG',(x,y+.0397,h-.039),.006,satin)
        for side in (-1,1):
            for j in (-1,0,1):
                for k in (-1,1):
                    cx=x+side*(.094+.018*j)
                    box(black,(cx,y+.029,h+k*.011),(.015,.003,.017),.001)
                    legend((('SET','RES','LIM') if side<0 else ('VOL','OK','NAV'))[j+1] if k==1 else ('-','O','+')[j+1],(cx,y+.031,h+k*.011),.005 if k==1 else .009)
    else:
        for k in [-1,1]:
            for j in range(3 if italian else 4):
                legend((['PIT','RAD','ABS','LIM'] if k<0 else ['TC','MAP','DRS','BOX'])[j],(x+k*(.055+.022*j),y+.039,h+.012*(j-1)),.006,black)
    parent=mesh.__globals__['parent']=pod
    if name in ('carbon','aventador') or race:
        for i,label in enumerate(['IGN','FAN','PIT','TC','RUN','ABS','R','N','D','UP','SET','DN']):
            a,b=(i%3-1)*.048,seat-.316+(i//3)*.046
            if name=='aventador' and i in (7,10):continue
            legend(label,(a,b,.483),.008,ink,True)
parent=mesh.__globals__['parent']=pod
if classic:
    for side in [-1,1]:
        cx=x+side*.075
        for j in range(8):
            a=pi+.61-j*(pi+1.22)/7
            legend(str(j*20 if side==1 else j),(cx+.037*cos(a),dash+.193,z+.01+.037*sin(a)),.009)
        legend('MPH' if side==1 else 'RPM',(cx,dash+.193,z-.009),.007)
    legend('MACH 1',(.535,dash+.159,z+.015),.019,satin)
    legend('AM    54    70    90   110   140',(0,dash+.239,.543),.006)
if name=='daytona':
    for j,v in enumerate(['R','AUTO','LAUNCH']):legend(v,((j-1)*.043,seat-.301,.497),.007,ink,True)
# Close the sightline between the instrument binnacle and windscreen base.
# The upper rail curves down into the scuttle on each side of the cockpit.
reach={'carbon':.527,'amg':.586,'hybrid':.431,'fastback':.381,'zonda':.453}.get(name,.47)
loft(cap,[[(t,dash+d,z+v-.038*t*t) for d,v in [
    (-reach+.29*t*t,-.074),(-reach+.29*t*t,.028),
    (-.226,.062),(-.136,.064),(-.112,-.068)]] for t in sections])
for k in [-1,1]:
    # Quarter trim and closed defroster channel.
    tube(black,[(k*a,dash-reach+.29*a*a,z+.025-.038*a*a) for a in np.linspace(0,.68,29)],.008)
    tube(satin,[(k*a,dash-.168,z+.064-.038*a*a) for a in np.linspace(.26,.59,22)],.0018)
    box(cap,(k*.689,dash+.12,z-.064),(.044,.307,.215),.013)
# Compression folds around the hub and a tapered pad rather than a straight barrel.
rod(black,(x,dash+.195,h-.018),(x,y-.042,h),.036,24,.031)
for j in range(4):
    rod(cap,(x,y-.085+j*.01,h-.006),(x,y-.079+j*.01,h-.006),.039,28,.036)
parent=mesh.__globals__['parent']=steering
if not classic:
    for k in [-1,1]:
        tube(satin,[(x+k*u,y+.023,h+v) for u,v in [(.037,-.041),(.078,-.034),(.12,-.033),(.131,-.026)]],.0017,6)
    if not race:
        loft(cap,[[(x+rx*cos(a)*(1+.14*sin(a)),y+d,h+rz*sin(a)) for a in np.linspace(0,2*pi,37)[:-1]] for d,rx,rz in [(-.02,.079,.054),(.015,.077,.06),(.029,.071,.059),(.036,.06,.054),(.041,.04,.037)]])
        tube(thread,[(x+.063*cos(a),y+.032,h+.051*sin(a)) for a in np.linspace(.61,pi-.61,28)],.00085,5)

# Close off the tunnel, add lateral trim rails, shoe wear strips and knee pads.
parent=mesh.__globals__['parent']=pod
for k in [-1,1]:
    tube(satin,[(k*.114,seat+v,u) for v,u in [(-.52,.548),(-.46,.456),(-.34,.432),(-.13,.418),(.045,.418)]],.003,8)
    box(cap,(k*.122,seat-.208,.359),(.038,.468,.11),.015)
    tube(thread,[(k*.141,seat-.422+i*.03,.39) for i in range(15)],.001,6)
    # Windshield corners and the ridge where the door card meets the crash pad.
    tube(cap,[(k*.672,dash-.132+i*.018,z+.022-i*.001) for i in range(27)],.028,12)
    tube(satin,[(k*.654,dash+.08+i*.021,z-.018-i*.002) for i in range(26)],.0025,8)
    for j in range(4):
        box(alloy,(k*(.297+.04*j),seat-.341,.27),(.015,.175,.005),.001)
if race:
    for j in [-1,1]:
        tube(alloy,[(j*.56,dash+.135,z+.02),(j*.59,dash+.14,z-.215),(j*.59,seat-.09,.29)],.019,12)
        for i in range(3):
            box(satin,(j*.56,dash+.15,z-.115-i*.029),(.022,.009,.009),.001)
elif classic:
    for k in [-1,1]:
        tube(steel,[(k*.143,dash+.185,.545),(k*.141,dash+.204,.429),(k*.112,seat-.338,.401)],.003,8)
else:
    for j in [-1,1]:
        for i in range(3):
            box(black,(j*(.493+i*.038),dash+.134,z-.045),(.032,.013,.016),.002)
