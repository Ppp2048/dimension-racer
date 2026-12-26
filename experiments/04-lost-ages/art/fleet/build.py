"""Blender 5.3. Run from the Lost Ages experiment. The input is the same design table used by sheets.mjs."""
import bpy, bmesh, json, sys, numpy as np
from pathlib import Path
from math import sin, cos, pi, exp, sqrt, atan2
from mathutils import Vector as V
from collections import defaultdict

src=Path(__file__).resolve().parent
collection='--collection' in sys.argv
design=json.loads((src/('collection.json' if collection else 'design.json')).read_text())
if collection:design+=json.loads((src/'extra.json').read_text())
if collection and sys.argv[-1]!='--collection':design=[s for s in design if s['id']==sys.argv[-1]]
out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
out.mkdir(parents=True,exist_ok=True)
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
# Drafting coordinates are width, station from centre (+ aft), height.
def xyz(p):return (p[0],-p[1],p[2])
def mix(a,b,k):return a+(b-a)*k
def clamp(t):return max(0,min(1,t))
def smooth(t):
    t=clamp(t)
    return t*t*(3-2*t)
def rubber_map():
    # Tileable scuffed rubber, stored directly in each blend and exported GLB.
    n=512
    rng=np.random.default_rng(88)
    f=rng.normal(0,.35,(n,n))
    for grid in (128,64,32,16,8):
        field=rng.normal(0,.145,(grid,grid))
        a=np.arange(n)*grid/n
        u=a.astype(int)
        b=(u+1)%grid
        noise=field[:,u]*(1-a+u)+field[:,b]*(a-u)
        f+=noise[u,:]*(1-a+u)[:,None]+noise[b,:]*(a-u)[:,None]
    rgb=np.clip(.137+f*.071,.035,.32)
    data=np.stack([rgb*1.03,rgb,rgb*.96,np.ones_like(f)],axis=-1)
    im=bpy.data.images.new('Rubber abrasion',n,n)
    im.pixels.foreach_set(data.astype('float32').flatten())
    im.pack()
    return im
def carbon_weave(material):
    # Interlaced two-over-two twill. A 256 mm repeat gives 4 mm bundles.
    y,x=np.indices((512,512))
    over=((x//8-y//8)%4)<2
    cross=np.where(over,x,y)
    thread=np.sin(pi*((cross%8+.5)/8))**.55
    tone=(.074+np.where(over,.129,.063)*thread+.012*np.cos(pi*cross))
    rgba=np.stack([tone*.98,tone,tone*1.025,np.ones_like(tone)],axis=-1)
    im=bpy.data.images.new('Graphite 2x2 twill',512,512)
    im.pixels.foreach_set(rgba.astype('float32').flatten())
    im.pack()
    tree=material.node_tree
    tex=tree.nodes.new('ShaderNodeTexImage');tex.image=im
    bs=tree.nodes.get('Principled BSDF')
    tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
    bs.inputs['Metallic'].default_value=.38
    bs.inputs['Roughness'].default_value=.27
    bs.inputs['Coat Roughness'].default_value=.105

def mat(name,color,m=0,r=.32,emit=0):
    c=[(int(color[j:j+2],16)/255)**2.2 for j in (1,3,5)]+[1]
    a=bpy.data.materials.new(name);a.diffuse_color=c;a.use_nodes=True
    p=a.node_tree.nodes.get('Principled BSDF')
    for field,v in [('Base Color',c),('Roughness',r),('Metallic',m)]:p.inputs[field].default_value=v
    if name in ('Tyre','Tread'):
        tex=a.node_tree.nodes.new('ShaderNodeTexImage');tex.image=scuff
        a.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color'])
        bump=a.node_tree.nodes.new('ShaderNodeBump')
        bump.inputs['Distance'].default_value=.0012
        bump.inputs['Strength'].default_value=.43
        a.node_tree.links.new(tex.outputs['Color'],bump.inputs['Height'])
        a.node_tree.links.new(bump.outputs['Normal'],p.inputs['Normal'])
    if name=='Pearl':
        p.inputs['Coat Weight'].default_value=.82
        p.inputs['Coat Roughness'].default_value=.115
    if emit:
        p.inputs['Emission Color'].default_value=c
        p.inputs['Emission Strength'].default_value=emit
    a.use_backface_culling=False
    return a
def empty(name,p=(0,0,0)):
    e=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(e);e.location=xyz(p)
    e.empty_display_size=.09
    return e
def mesh(mat,verts,faces,sm=False,bevel=0):
    points,polys=batches[(parent,mat,sm,bevel)]
    offset=len(points)
    points.extend(xyz(p) for p in verts)
    polys.extend([i+offset for i in f] for f in faces)
def loft(mat,rows,closed=True,caps=True,sm=True,bevel=0):
    n=len(rows[0]);verts=[p for row in rows for p in row]
    faces=[]
    for j in range(len(rows)-1):
        for i in range(n if closed else n-1):
            a=j*n+i;b=j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    if caps:faces.extend([list(range(n)),list(range(len(verts)-n,len(verts)))])
    mesh(mat,verts,faces,sm,bevel)
def box(m,p,size,b=.008,ax=X,ay=Y,az=Z):
    x,y,z=[v*.5 for v in size]
    loft(m,[[V(p)+ax*(i*x)+ay*(j*y)+az*(k*z) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for k in [-1,1]],True,True,False,min(b,min(size)*.28))
def rod(m,a,b,r,n=10,r2=None):
    a,b=V(a),V(b);u=(b-a).normalized()
    if not u.length:return
    t=u.cross(Z if abs(u.z)<.9 else X).normalized();s=u.cross(t)
    loft(m,[[p+(t*cos(i*2*pi/n)+s*sin(i*2*pi/n))*rad for i in range(n)] for p,rad in [(a,r),(b,r if r2 is None else r2)]])
def tube(m,line,r=.012,n=8):
    for a,b in zip(line,line[1:]):rod(m,a,b,r,n)
def lathe(m,p,profile,N=52):
    rows=[]
    for x,r in profile:
        rows.append([V(p)+V((x,r*sin(a*2*pi/N),r*cos(a*2*pi/N))) for a in range(N)])
    loft(m,rows,True,False)
exec((src/'rolling.py').read_text())
def rotor(cx,s,x,lip):
    # Annular sectors with genuine drilled openings and through walls.
    verts=[];faces=[]
    for i in range(30):
        a=i*2*pi/30
        frame=[(-1,-1),(0,-1),(1,-1),(1,0),(1,1),(0,1),(-1,1),(-1,0)]
        k=len(verts)
        for face in [x,x+.021]:
            for hole in (False,True):
                for u,v in frame:
                    angle=a+u*pi/30
                    r=lip*(.6+.19*v)
                    if hole:
                        r=lip*(.628+.048*(-1)**i)
                        radius=.0055/sqrt(u*u+v*v)
                        angle=a+u*radius/r
                        r+=v*radius
                    verts.append(cx+V((s*face,r*sin(angle),r*cos(angle))))
        for j in range(8):
            n=(j+1)%8
            for b,d in [(0,8),(24,16),(8,24)]+([(16,0)] if j in (0,1,4,5) else []):
                faces.append((k+b+j,k+b+n,k+d+n,k+d+j))
    mesh(disc,verts,faces)

def tire(cx,s,spare=False):
    global parent,fixed
    wheel_parent=parent
    h=tw/2;r=R;lip=r*(.47 if truck else .63 if raid else .755)
    if collection and name=='fastback':lip=.207
    if name=='hybrid':lip=.278
    tread=.04 if truck or name=="hybrid" else .018 if raid else .003
    def roundpart(m,profile,n=52):lathe(m,cx,[(s*x,y) for x,y in profile],n)
    bespoke=collection and name in gear
    front=wheel_parent.name.startswith('WheelF')
    if bespoke:
        lip=gear[name][0]
        if name=='carbon':
            # Staggered 265/35 R20 and 325/30 R21 widths and rim profiles.
            # Keep rolling radius and all four pivots from the existing rig.
            h,lip=(.1325,.254) if front else (.1625,.2667)
        wheel_surface(s,h,lip)
    else:
        profile=[(-h*.79,lip*.88),(-h*.93,lip),(-h,lip+.02),(-h,r-tread-.081),(-h*.95,r-tread-.032),(-h*.82,r-tread),(0,r-tread),(h*.82,r-tread),(h*.95,r-tread-.032),(h,r-tread-.079),(h,lip+.02),(h*.93,lip),(h*.79,lip*.88)]
        roundpart(rubber,profile,64)
        for q in [.01,.024,.048]:
            roundpart(treadmat,[(h,lip+q),(h+.004,lip+q+.002),(h,lip+q+.006)])
        if not sport or name=='hybrid':
            for i in range(44 if truck else 56):
                a=i*2*pi/(44 if truck else 56)
                radial=V((0,sin(a),cos(a)));tangent=V((0,cos(a),-sin(a)))
                box(rubber,cx+X*(s*h)+radial*r*.78,(.009,r*.038,r*.113),.002,X,tangent,radial)
            for i in range(24 if truck else 38):
                for j in [-1,1]:
                    a=(i+(j+1)*.18)*2*pi/(24 if truck else 38)
                    normal=V((0,sin(a),cos(a)));tangent=V((0,cos(a),-sin(a)))
                    tilt=j*(.48 if truck else .32)
                    box(treadmat,cx+X*(h*j*.465)+normal*(r-tread*.72),(h*1.01,.103 if truck else .048,tread*1.47),.006,X*cos(tilt)+tangent*sin(tilt),tangent*cos(tilt)-X*sin(tilt),normal)
        else:
            for j in [-.58,-.25,.25,.58]:
                roundpart(black,[(h*j-.005,r-tread+.0009),(h*j+.005,r-tread+.0009)])
    if spare:
        rod(black,cx-X*.012,cx+X*.012,lip,40)
        return
    # Deep-dish barrel, drilled rotor, spokes, stepped centre lock and bead fasteners.
    roundpart(alloy,[(-h*.86,lip),(-h*.86,lip-.03),(h*.89,lip-.026),(h*.96,lip-.012),(h*.97,lip+.006),(h*.83,lip+.016),(-h*.86,lip)])
    roundpart(bronze,[(h*.96,lip),(h*.99,lip-.008),(h*.99,lip-.038),(h*.96,lip-.044)])
    def hub(m,x,r,length,n=32):rod(m,cx+X*(s*x),cx+X*(s*(x+length)),r,n)
    hub(black,-h*.88,lip*.93,.015)
    if bespoke:brake_pack(s,h,lip,front)
    elif collection:rotor(cx,s,h*.19,lip)
    else:hub(steel,h*.19,lip*.79,.021,44)
    if collection and not bespoke:
        # Swept caliper sits over the outside edge of the rotor.
        parent=fixed
        for i in range(7):
            angle=-.42+.14*i
            u=Y*cos(angle)+Z*sin(angle)
            box(caliper,u*lip*.71+X*s*h*.223,(.071,.057,.039),.008,X,u,X.cross(u))
        box(steel,(s*(h*.223+.037),lip*.708,0),(.005,.019,.079),.002)
        parent=wheel_parent
    hub(black,h*.19,lip*.4,.03)
    hub(alloy,h*.28,lip*.36,h*.55,12)
    if bespoke:axle_face(s,h,lip)
    else:
        hub(trim if collection and name=='carbon' else bronze,h*.83,lip*(.154 if collection and name=='carbon' else .22),.024,8)
        for count,rad,size,x in [(10,.267,.013,h*.835),(24,.93,.009,h),(32,.695,.006,h*.19+.022)]:
            if collection and (count==32 or name=='carbon'):continue
            for i in range(count):
                a=i*2*pi/count;p=cx+V((s*x,lip*rad*sin(a),lip*rad*cos(a)))
                rod(black if count==32 else steel,p,p+X*(s*.009),size,6)
    spokes=({'amg':10,'aventador':5,'daytona':5,'hybrid':10,'nocturne':10,'carbon':5,'zonda':9,'fastback':5}[name] if collection else 7) if sport else 10
    for i in range(spokes):
        a=i*2*pi/spokes
        for d in [-.095,.095] if sport and not collection else [0.]:
            start=cx+V((s*h*.713,lip*.265*sin(a),lip*.265*cos(a)))
            end=cx+V((s*h*.9,lip*.92*sin(a+d),lip*.92*cos(a+d)))
            flat=V((0,cos(a),-sin(a)));ax=(end-start).normalized()
            box(paint if collection and name=='carbon' else steel if collection and name in ('fastback','zonda') else alloy,(start+end)/2,((end-start).length,.054 if collection and name in ('fastback','carbon') else .031 if collection and name=='zonda' else .022 if sport else .052,.037),.005,ax,flat,ax.cross(flat))
            if collection and name=='fastback':
                box(black,(start+end)/2+X*s*.018,((end-start).length*.94,.031,.006),.002,ax,flat,ax.cross(flat))
def mount():
    global parent,fixed
    for sign,name in [(-1,'L'),(1,'R')]:
        for k,axle in [(-1,'F'),(1,'R')]:
            p=V((sign*track,k*base,R))
            if collection:fixed=empty('Caliper'+axle+name,p)
            parent=empty('Wheel'+axle+name,p);tire(V((0,0,0)),sign)
            parent=hull
            if not sport:
                connect=V((sign*.39,k*base*.66,sill+.15))
                for j in [-1,1]:
                    rod(alloy,connect+Y*j*.35,p-Z*.09,.048)
                    top=V((sign*W*.79,k*base+j*.13,belt-.085))
                    bottom=V((sign*(track-tw*.55),k*base+j*.13,R*.88))
                    rod(steel,top,bottom,.036)
                    rod(bronze,top,top.lerp(bottom,.6),.061)
                    for t in [.04,.1,.52,.56]:rod(black,top.lerp(bottom,t),top.lerp(bottom,t+.026),.069)
            if truck:
                rod(black,(0,k*base,R),p,.139,16)
                rod(alloy,(0,k*base,R),(sign*.26,k*base,R),.264,16,.125)
                for j in [-1,1]:
                    rod(alloy,(sign*.61,k*base,R+j*.119),(sign*.38,0,sill-.06+j*.176),.044)
    for s in [-1,1]:
        if collection:continue
        rod(black,(s*.43,-L*.91,sill),(s*.43,L*.91,sill),.095)
        if truck:
            for k in [-1,1]:
                for offset in [0,.7,1.4]:
                    rod(alloy,(s*.58,k*offset,sill-.6),(s*.58,k*(offset+.69),sill),.038)
            rod(black,(s*.58,-1.5,sill-.6),(s*.58,1.5,sill-.6),.06)
    if collection:box(black,(0,0,sill+.03),(1.32,L*1.68,.057),.012)
    else:box(black,(0,0,sill-.04),(1.1,2.4,.14),.035)
def width(d):
    return W*(1-.074*(d/L)**6+(.047 if sport else .015)*exp(-((abs(d)-base)/.42)**2)-(.07 if sport else .02)*exp(-(d/.61)**2))
def top(d):
    return belt-(.20 if sport else .14 if raid else .05)*clamp(-d/L)**3+(.03 if sport else 0)*d
def arch(d):
    return R+sqrt(max(0,(R+(.12 if truck else .075))**2-(abs(d)-base)**2))
def shoulder(d):
    return max(top(d),arch(d)+.041) if not truck else top(d)
def side(d):
    return max(sill,arch(d)) if abs(abs(d)-base)<(R+(.12 if truck else .075)) else sill
def coach():
    # Separate the recessed centre from the sculpted, open wheel wells.
    rows=[]
    for i in range(181):
        d=mix(-L,L,i/180);w=width(d);h=top(d);q=shoulder(d)
        floor=side(d);flank=q-floor
        def half(s):
            return [(s*x*w,d,z) for x,z in [(0,h),(.55,h-.02),(.73,mix(h,q,.74)),(.85,q),(.94,q-.01),(.99,q-.12*flank),(1,q-.22*flank),(.995,q-.29*flank),(.958,q-.36*flank),(.956,q-.63*flank),(.988,q-.91*flank),(.975,floor),(.78,floor),(.64,sill),(.39,sill-.018),(0,sill-.018)]]
        rows.append(half(1)+half(-1)[-2:0:-1])
    loft(paint,rows)
    for s in [-1,1]:
        for k in [-1,1]:
            wheelarch=[]
            for i in range(39):
                a=i*pi/38
                d=k*base+(R+(.12 if truck else .075))*cos(a)
                h=R+(R+(.12 if truck else .075))*sin(a)
                if h<sill:continue
                wheelarch.append([(s*(width(d)*.98+q),d,h+dz) for q,dz in [(-.05,.004),(.037,.004),(.044,.028),(.02,.055),(-.03,.058)]])
            loft(black if not sport else paint,wheelarch)
        # Rocker, cut lines and side impact insert.
        mid=base-R-.10
        box(black,(s*W*.95,0,sill+.02),(.119,mid*2,.079),.014)
        box(trim,(s*W*.992,0,sill+.039),(.047,mid*1.97,.021),.007)
        for d in [-mid*.9,mid*.85]:
            tube(black,[(s*width(d)*x,d+z*.034,sill+(top(d)-sill)*z) for x,z in [(.99,.05),(.962,.39),(.964,.62),(1,.75),(.992,.87),(.938,.98)]],.006)
        box(black,(s*.993*width(mid*.56),mid*.56,top(mid*.56)-.113),(.034,.162,.026),.008)
        if sport:
            for i in range(5):
                box(black,(s*.895*width(-base),-base+i*.044,shoulder(-base+i*.044)+.002),(.152,.026,.012),.003)
        # Waist stripe carried around the rear quarters.
        stripe=[]
        for j in range(82):
            d=mix(-L+.01,L-.01,j/81)
            h=shoulder(d);f=h-side(d)
            stripe.append([(s*width(d)*1.003,d,h-f*z) for z in [.20,.257]])
        loft(trim,stripe,False,False)
    # Bonnet reliefs, vents and racing stripes.
    for s in [-1,1]:
        for j in range(6):
            d=-L+.37+j*.06
            box(black,(s*.44,d,top(d)-.011),(.247,.044,.022),.004)
        loft(trim,[[(s*x,d,top(d)+.004-.02*x/(W*.55)) for x in [.022,.098]] for d in [mix(-L,-1, j/28) for j in range(29)]],False,False)
    if truck:
        box(black,(0,1.78,belt-.008),(1.59,1.39,.052),.018)
        for i in range(13):box(alloy,((i-6)*.117,1.78,belt+.028),(.036,1.36,.023),.006)
        for s in [-1,1]:
            tube(black,[(s*.81,1.88,belt+.04),(s*.81,1.04,H-.14),(s*.69,.71,H-.14)],.056)
            rod(steel,(s*.81,1.18,belt+.04),(s*.81,1.04,H-.14),.039)
        rod(black,(-.83,1.04,H-.14),(.83,1.04,H-.14),.056)
    if raid:
        # Recessed, horizontal spare in the aft cradle.
        global parent
        parent=empty('Spare',(0,1.66,1.3));parent.rotation_euler.y=-pi/2
        tire(V((0,0,0)),1,True);parent=hull
        for s in [-1,1]:rod(trim,(.49,s*.44,1.5),(-.49,-s*.44,1.5),.018)
def canopy():
    # Arched windscreen and roof sections. Window reveals sit behind
    # a continuous perimeter of body-colour pillars and roof rails.
    a,b,c,d=spec['glass']
    def point(k,y,u):
        x=(.82-.162*k)*W*u
        return V((x,y-.034*u*u*(1 if y>0 else -1),mix(belt-.039,H,k)-(.055+.036*k)*u*u))
    def pt(t,u,rear=False):
        return point(t,mix(d if rear else a,c if rear else b,t),u)
    for rear in [False,True]:
        loft(glass,[[pt(i/16,j/14,rear) for j in range(-14,15)] for i in range(17)],False,False)
        tube(black,[pt(.046,j/14,rear) for j in range(-14,15)],.018)
        for sign in [-1,1]:
            tube(paint,[pt(i/16,sign,rear) for i in range(17)],.044,12)
            tube(black,[pt(i/16,sign*.915,rear) for i in range(17)],.014)
    for s in [-1,1]:
        edge=[pt(.14,u/24) - Y*.012 for u in range(-18 if s<0 else 0,1 if s<0 else 19)]
        tube(black,edge,.009)
        rod(black,pt(.08,.65*s)-Y*.012,edge[9]-Y*.018,.012)
    loft(paint,[[point(1,y,u/14) for u in range(-14,15)] for y in [b-.03,b,c,c+.034]],False,False)
    for s in [-1,1]:
        p,q,u,v=pt(0,s),pt(1,s),pt(1,s,True),pt(0,s,True)
        mesh(glass,[p,q,u,v],[(0,1,2,3)])
        tube(paint,[q,u],.046,16)
        rod(black,p+Z*.092,v+Z*.092,.029)
        rod(black,p.lerp(v,.72),q.lerp(u,.78),.044)
        # Rear-view mirror stalk and cap
        e=p.lerp(q,.26)+Y*.09
        rod(alloy,e,e+X*(s*.29)+Z*.048,.022)
        cap=e+X*(s*.30)+Z*.064
        loft(paint,[[cap+X*x+Y*(cos(a*pi/8)*r)+Z*(sin(a*pi/8)*r*.78) for a in range(16)] for x,r in [(-.122,.023),(-.094,.063),(-.062,.082),(.062,.082),(.094,.063),(.122,.023)]])
        box(steel,e+X*(s*.30)+Z*.067+Y*.068,(.174,.015,.084),.004)
    if not sport:
        box(black,(0,b+.193,H+.037),(1.22,.15,.099),.02)
        for i in range(16):box(head,((i-7.5)*.072,b+.111,H+.04),(.055,.013,.061),.004)
    else:
        box(black,(0,.272,H+.013),(.33,.36,.061),.018)
        for s in [-1,1]:
            for j in range(6):
                t=.12+j*.085
                rod(black,pt(t,0,True)+Z*.018,pt(t,s*.79,True)+Z*.018,.014)
def badge(p,size,across,up,normal):
    # Stencilled two-digit race plates on the rear and both doors.
    box(black,p,(size*1.54,size*1.02,.011),.003,across,up,normal)
    for i,digit in enumerate(spec['no']):
        for j,(x,z) in enumerate([(0,1),(1,.5),(1,-.5),(0,-1),(-1,-.5),(-1,.5),(0,0)]):
            if str(j) not in {'8':'0123456','2':'01346','7':'012','0':'012345','9':'012356'}[digit]:continue
            horiz=j in (0,3,6)
            v=p+across*size*((i-.5)*.615+.222*x+.032*z)+up*size*z*.378+normal*.008
            box(ivory,v,((.41 if horiz else .085)*size,(.083 if horiz else .336)*size,.008),.001,across,up,normal)
def ends():
    for s in [-1,1]:
        badge(V((s*width(0)*.967,0,sill+(belt-sill)*.5)),.206,-s*Y,Z,s*X)
    badge(V((0,L+.103,(top(L)+sill)*.5-.044)),.163,X,Z,Y)
    if raid:
        for s in [-1,1]:
            tube(black,[(s*.32,-L-.16,sill+.09),(s*.46,-L-.20,belt-.17),(s*.33,-L-.2,belt-.065),(0,-L-.20,belt-.065)],.026)
            for x in [.096,.282]:
                p=V((s*x,-L-.18,belt-.186))
                rod(alloy,p+Y*.07,p-Y*.02,.09,24)
                rod(black,p-Y*.02,p-Y*.031,.081,24)
                rod(head,p-Y*.032,p-Y*.037,.068,24)
                for i in [-1,0,1]:rod(black,p-Y*.04+X*.036*i-Z*.06,p-Y*.04+X*.036*i+Z*.06,.004)
    if truck:
        for s in [-1,1]:
            rod(black,(s*.18,L,R+.08),(s*.65,L-.035,sill),.037)
            for j in range(3):
                d=1.28+j*.22
                rod(steel,(s*.74,d,belt+.06),(s*.74,d+.14,belt+.21),.067)
                rod(black,(s*.74,d+.14,belt+.21),(s*.74,d+.15,belt+.22),.057)
            for y in [-L,L]:
                for i in range(4):box(alloy,(s*.822,y+.078 if y>0 else y-.079,1.71+i*.046),(.24,.085,.017))
    if sport:
        for s in [-1,1]:
            tube(alloy,[(s*.16,-L-.147,sill+.024),(s*.36,-L-.116,sill+.196),(s*.53,-L-.116,sill+.197),(s*.65,-L-.154,sill+.024)],.021)
            for i in range(3):
                box(black,(s*.34,-L+.83+i*.065,top(-L+.83+i*.065)-.008),(.30,.035,.018),.005)
    for k in [-1,1]:
        y=L*k;w=width(y);mid=(top(y)+sill)/2;h=top(y)-sill
        box(black,(0,y,mid),(w*1.92,.105,h*.8),.029)
        for i in range(33):
            x=i-16
            box(alloy,(x*w*.037,y+k*.062,mid),(.009,.025,h*.54),.002)
        for i in range(7):
            box(black,(0,y+k*.071,mid+(i-3)*h*.095),(1.24*w,.021,.019),.004)
        for s in [-1,1]:
            box(paint,(s*w*.639,y+k*.062,mid),(.05,.05,h*.84),.01)
            if k==1 and truck:
                box(black,(s*w*.854,y+.053,mid),(.24,.092,.56),.023)
                for x in [.8,.874]:box(tail,(s*w*x,y+.104,mid),(.043,.015,.46),.004)
            else:
                z=mid+h*.23
                box(black,(s*w*.739,y+k*.064,z),(.437,.064,.144 if not sport else .11),.015)
                for j in range(6):
                    box(head if k<0 else tail,(s*(w*.739+(j-2.5)*.061),y+k*.103,z+.003*j),(.049,.029,.046 if sport else .078),.008)
                box(head if k<0 else tail,(s*w*.737,y+k*.101,z-.049),(.405,.017,.013),.003)
        if sport:
            box(black,(0,y+k*.028,sill+.018),(W*2,.268,.05),.013)
            if k<0:
                for s in [-1,1]:
                    for i in range(3):
                        box(alloy,(s*w*.813,y-.09,mid-i*.045),(.238,.078,.018),.005)
                    rod(steel,(s*.744,y-.15,sill+.04),(s*.647,y-.095,mid),.008)
        else:
            tube(alloy,[(-w*.97,y,sill+.146),(-w*.78,y+k*.182,sill+.08),(w*.78,y+k*.182,sill+.08),(w*.97,y,sill+.146)],.053,12)
            for s in [-1,1]:
                rod(black,(s*w*.6,y,sill+.18),(s*w*.74,y+k*.162,sill+.04),.049)
                box(trim,(s*.46,y+k*.19,sill+.04),(.062,.07,.115),.017)
    if not truck:box(tail,(0,L+.12,(top(L)+sill)/2+.12),(1.36,.014,.016),.003)
    for s in [-1,1]:
        for i in range(2):
            x=s*(.51+.148*i);h=sill+.132 if sport else sill-.069
            rod(steel,(x,L-.22,h),(x,L+.143,h),.071,24)
            rod(black,(x,L+.143,h),(x,L+.151,h),.057,24)
        if sport:
            for j in range(4):box(black,(s*(.084+j*.11),L-.016,sill+.05),(.021,.38,.153),.005)
            rod(alloy,(s*.55,L-.387,belt),(s*.55,L-.11,1.127),.034)
            box(black,(s*1.07,L-.13,1.13),(.027,.435,.175),.007)
            box(trim,(s*1.087,L-.13,1.14),(.009,.32,.021),.002)
    if sport:
        for i in range(2):box(black,(0,L-.21+i*.16,1.105+.055*i),(2.14,.175,.038),.01)
exec((src/'finish.py').read_text())
def finalize():
    # Bake rounded edges, preserve hard creases and join by material and pivot.
    groups=defaultdict(list)
    for (par,m,sm,bevel),(vs,fs) in batches.items():
        geo=bpy.data.meshes.new(m.name)
        geo.from_pydata(vs,[],fs);geo.validate();geo.update()
        bm=bmesh.new();bm.from_mesh(geo)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        if bevel:
            bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=2,affect='EDGES',clamp_overlap=True)
        for f in bm.faces:f.smooth=sm or bool(bevel)
        bm.normal_update()
        for e in bm.edges:e.smooth=e.is_manifold and e.calc_face_angle(0)<.67
        bm.to_mesh(geo);bm.free()
        groups[(par,m)].append(geo)
    for (par,m),data in groups.items():
        bm=bmesh.new()
        for me in data:bm.from_mesh(me)
        geo=bpy.data.meshes.new(m.name);bm.to_mesh(geo);bm.free();geo.update()
        woven=collection and name in ('carbon','zonda') and m==paint
        kind={'Composite inlay':'twill','Seat centre':'perforated','Carbon leather':'grain','Pearl':'twill' if woven else 'orange peel'}.get(m.name) if collection else None
        if collection and name in gear and m==disc:kind='ceramic disc' if ceramic else 'steel disc'
        if kind:relief(m,kind)
        walnut=collection and name=='fastback' and m.name=='Dashboard insert'
        if walnut or kind or m in (rubber,treadmat):
            uv=geo.uv_layers.new()
            for poly in geo.polygons:
                normal=poly.normal
                axis=max(range(3),key=lambda i:abs(normal[i]))
                for i in poly.loop_indices:
                    v=geo.vertices[geo.loops[i].vertex_index].co
                    if kind in ('ceramic disc','steel disc'):
                        uv.data[i].uv=(.5+v.y*2.3,.5+v.z*2.3)
                    elif walnut:
                        uv.data[i].uv=(v.x*1.13,v.z*2.4+v.y*.75)
                    elif woven:
                        # Fold the same diagonal weave down both haunches.
                        u=v.x+(.85-v.z)*(.72 if v.x>0 else -.72)*smooth((abs(v.x)-.55)/.4)
                        uv.data[i].uv=((u+v.y)*2.762,(u-v.y)*2.762)
                    else:
                        repeat=14 if kind else 1.68
                        uv.data[i].uv=(v[(axis+1)%3]*repeat,v[(axis+2)%3]*repeat)
        obj=bpy.data.objects.new(par.name+' • '+m.name,geo);obj.parent=par
        bpy.context.collection.objects.link(obj);geo.materials.append(m)
        for me in data:bpy.data.meshes.remove(me)
for spec in design:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    batches=defaultdict(lambda:([],[]))
    name=spec['id'];truck=name=='rift';raid=name=='kestrel';sport=name=='vesper' or collection
    L,W,base,track,R=[spec[key]*.5 for key in ['length','body','base','track','wheel']]
    tw,belt,sill,H=[spec[key] for key in ['tyre','belt','sill','height']]
    scuff=rubber_map()
    paint=mat('Pearl',spec['paint'],.57,.255)
    trim=mat('Inlay',spec['accent'],.43,.32)
    glass=mat('Glass','#15202c',.53,.105)
    rubber=mat('Tyre','#232427',.0,.69);treadmat=mat('Tread','#29292a',0,.63)
    black=mat('Carbon','#13161a',.21,.37);alloy=mat('Forged','#454953',.79,.255)
    steel=mat('Steel','#a1a6a9',.87,.26);bronze=mat('Titanium','#ab8552',.76,.27)
    tail=mat('Tail','#ff1206',.08,.18,1.35);head=mat('Head','#bdeaff',.04,.17,2)
    ivory=mat('Ceramic','#f8eed9',.14,.31)
    parent=hull=empty('Chassis')
    if collection:
        caliper=mat('Caliper',gear[name][5] if name in gear else spec['accent'],.44,.21 if name in ('daytona','carbon','nocturne') else .3)
        ceramic=name in ('daytona','carbon','aventador')
        disc=mat('Drilled rotor','#767579' if ceramic else '#a2a1a1',.49 if ceramic else .77,.44 if ceramic else .35)
        def run_part(part):
            path=src/(part+'.py')
            scope=dict(globals())
            exec(compile(path.read_text(),str(path),'exec'),scope)
            return scope
        classic=name=='fastback'
        gp=glass.node_tree.nodes.get('Principled BSDF')
        gp.inputs['Alpha'].default_value=.60 if name=='carbon' else .51
        gp.inputs['Metallic'].default_value=.18
        glass.surface_render_method='BLENDED'
        bronze=mat('Rim edge','#c0bdb7' if classic else '#51555e',.86,.24)
        if name in ('carbon','zonda'):
            carbon_weave(paint)
            trim.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=.74
        run_part(name)
        finish_body()
        parent=empty('Cockpit',(0,0,.29 if name=='hybrid' else 0))
        cabin=run_part('cabin')
        steering,pivot=cabin['steering'],cabin['pivot']
        parent=hull
        mount()
    else:
        coach();canopy();ends();mount()
    finalize()
    if collection:
        steering.location=pivot
        for obj in steering.children:obj.location=-pivot
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',export_yup=True,export_animations=False,export_cameras=False,export_lights=False)
