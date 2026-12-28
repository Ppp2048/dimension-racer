"""Chapter four, the three seconds outside the page: a sheet on a hospital blanket, a small hand
with a pencil, a big hand with a clip on one finger, and the machine your line comes from.
  blender -b --python room.py -- PLATES_DIR OUT_DIR [look|film] [frames, e.g. 0,60,110] [samples] [percent]"""
import bpy,sys,math,json,os
import numpy as np
from mathutils import Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:];plates,out=a[0],a[1];mode=a[2] if len(a)>2 else 'look'
want=[int(x) for x in a[3].split(',')] if len(a)>3 else [0,40,110];samples=int(a[4]) if len(a)>4 else 48;percent=int(a[5]) if len(a)>5 else 50
FPS,LAST=24,115
os.makedirs(out,exist_ok=True)
# ---------------------------------------------------------------- hands, sculpted as distance fields
# One hand: wrist at the origin, fingers towards +Y, palm facing -Z, thumb on -X (a right hand).
def cone(P,p,q,r0,r1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;L=d@d
    t=np.clip(((P-p)@d)/L,0,1);return np.linalg.norm(P-(p+t[...,None]*d),axis=-1)-(r0+(r1-r0)*t)
def ball(P,c,r):
    r=np.array(r,float);k=(P-np.array(c,float))/r;n=np.linalg.norm(k,axis=-1);m=np.linalg.norm(k/r,axis=-1)+1e-9;return n*(n-1)/m
def join(x,y,k):h=np.clip(.5+.5*(y-x)/k,0,1);return y+(x-y)*h-k*h*(1-h)
unit=lambda v:np.array(v,float)/np.linalg.norm(v)
def sculpt(fingers,thumb,box,N,age):
    """age 0 is nine years old, 1 is a father."""
    P=np.stack(np.meshgrid(*[np.arange(*r,N,dtype=np.float32) for r in box],indexing='ij'),-1)
    thick=1.13-.13*age
    D=ball(P,(.01,.38,.0),(.355,.46,.155*thick))
    D=join(D,cone(P,(-.24,.60,.03),(.27,.53,.0),.130,.112),.10)
    D=join(D,ball(P,(-.22,.22,-.10),(.165,.31,.125)),.11);D=join(D,ball(P,(.225,.24,-.06),(.13,.33,.115)),.11)
    D=join(D,cone(P,(0,.10,.01),(.0,-.18,.02),.190,.170),.13);D=join(D,cone(P,(.0,-.14,.02),(.02,-1.7,.03),.170,.225),.10)
    D=join(D,ball(P,(.150,-.06,.080),(.07,.12,.07)),.07)
    nails=np.full(P.shape[:-1],9.,np.float32);red=np.zeros(P.shape[:-1],np.float32);line=np.zeros(P.shape[:-1],np.float32)
    def digit(pts,rad,k):
        nonlocal nails,red,line
        pts=[np.array(p,float) for p in pts];d=unit(pts[-1]-pts[-2])
        bend=pts[-2]-(pts[-3]+pts[-1])/2;up=bend if np.linalg.norm(bend)>.012 else np.array([0,0,1.]);u=unit(up-d*(up@d));x=np.cross(d,u)
        f=None
        for i in range(len(pts)-1):
            c=cone(P,pts[i],pts[i+1],rad[i],rad[i+1]*(.985 if i<len(pts)-2 else 1));f=c if f is None else join(f,c,.028)
        for i in range(1,len(pts)-1):
            p,r=pts[i],rad[i];b=p-(pts[i-1]+pts[i+1])/2;w=unit(b) if np.linalg.norm(b)>.012 else np.array([0,0,1.]);t=unit(pts[i+1]-pts[i-1])
            f=join(f,ball(P,p+w*r*.34,(r*.80,)*3),.05)
            q=P-p;along=q@t;near=np.exp(-(np.linalg.norm(q-w*r*.8,axis=-1)/(r*1.0))**2)
            red=np.maximum(red,near);line+=near*np.cos(along/r*13)*(.0030+.0036*age)
            f=-join(-f,cone(P,p-w*r*1.18-np.cross(t,w)*r,p-w*r*1.18+np.cross(t,w)*r,r*.12,r*.12),.022)
        r=rad[-1];f=join(f,ball(P,pts[-1]-d*.045-u*r*.28,(r*.94,)*3),.03)
        at=pts[-1]+d*r*.02+u*r*.80;q=P-at;l=np.stack([q@x,q@d,q@u],-1);l[...,2]+=l[...,0]**2*3.4+np.maximum(l[...,1],0)**2*2.4;w=r*.70
        nail=ball(l,(0,0,0),(w,w*1.30,.022));groove=ball(l,(0,-w*.1,0),(w*1.16,w*1.45,.030))
        f=join(-join(-f,groove,.018),nail,.010);nails=np.minimum(nails,nail);red=np.maximum(red,.6*np.exp(-(np.linalg.norm(P-pts[-1],axis=-1)/(r*1.5))**2))
        return f
    H=D
    for p,r in fingers:H=join(H,digit(p,r,0),.055)
    H=join(H,digit(*thumb,1),.075)
    for x0,x1 in((-.06,-.235),(-.02,-.07),(.04,.10),(.09,.25)):H=join(H,cone(P,(x0,.12,.118*thick),(x1,.60,.118*thick),.018,.026),.05+.03*(1-age))
    if age>.5:                                            # veins
        for pts in(((-.02,-.3,.18),(.03,.05,.165),(-.04,.30,.150),(-.15,.52,.150)),((.03,.05,.165),(.10,.30,.150),(.17,.50,.135))):
            for p,q in zip(pts,pts[1:]):H=join(H,cone(P,p,q,.016,.014),.030)
    rng=np.random.default_rng(3);n=0
    for f,w in((9,1),(19,.5)):
        for _ in range(5):n=n+w*np.sin(P@unit(rng.normal(size=3))*f+rng.random()*6.3)/5
    H=H+line+.0022*n
    return mesh(H.astype(np.float32),box,N,nails,red)
def mesh(v,box,N,nails,red):
    s=v<0;nx,ny,nz=v.shape;acc=np.zeros((nx-1,ny-1,nz-1,3),np.float32);cnt=np.zeros((nx-1,ny-1,nz-1),np.float32)
    g=lambda i,j,k:v[i:nx-1+i,j:ny-1+j,k:nz-1+k]
    for c0 in[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]:
        for ax in range(3):
            if c0[ax]:continue
            b0=list(c0);b0[ax]=1;p,q=g(*c0),g(*b0);hit=(p<0)!=(q<0);t=np.where(hit,p/np.where(p==q,1,p-q),0)
            for m in range(3):acc[...,m]+=np.where(hit,c0[m]+(t if m==ax else 0),0)
            cnt+=hit
    on=cnt>0;idx=-np.ones(on.shape,np.int64);idx[on]=np.arange(on.sum());base=np.argwhere(on)
    V=(base+acc[on]/cnt[on][:,None])*N+np.array([b[0] for b in box]);Q=[]
    for ax in range(3):
        u,w=[(1,2),(2,0),(0,1)][ax];lo=[slice(1,-1)]*3;lo[ax]=slice(0,-1);hi=[slice(1,-1)]*3;hi[ax]=slice(1,None);A,B=s[tuple(lo)],s[tuple(hi)]
        for flip in(False,True):
            e=np.argwhere((A&~B) if not flip else (~A&B))
            if not len(e):continue
            off=np.ones(3,int);off[ax]=0;e=e+off
            def at(du,dw):
                k=e.copy();k[:,u]-=du;k[:,w]-=dw;return idx[k[:,0],k[:,1],k[:,2]]
            q=np.stack([at(0,0),at(1,0),at(1,1),at(0,1)],1);Q.append(q if not flip else q[:,::-1])
    Q=np.concatenate(Q);Q=Q[(Q>=0).all(1)];b=tuple(base.T)
    return V,Q,np.clip(-nails[b]/.012+.5,0,1),red[b]
ADULT=([([(-.255,.66,.04),(-.33,1.04,-.02),(-.355,1.27,-.115),(-.368,1.43,-.205)],(.108,.098,.090,.078)),
        ([(-.075,.70,.055),(-.095,1.13,-.01),(-.10,1.40,-.135),(-.10,1.565,-.245)],(.112,.102,.093,.081)),
        ([(.105,.67,.035),(.135,1.06,-.045),(.15,1.30,-.175),(.155,1.45,-.28)],(.106,.096,.089,.077)),
        ([(.262,.58,.0),(.335,.87,-.075),(.365,1.04,-.175),(.38,1.16,-.26)],(.092,.083,.075,.066))],
       ([(-.20,.16,-.10),(-.43,.42,-.17),(-.56,.68,-.21),(-.62,.875,-.225)],(.150,.116,.101,.083)))
# The way a child holds a pencil: three fingers round it, two tucked away, much too tight.
CHILD=([([(-.25,.64,.045),(-.325,.985,.015),(-.375,1.175,-.170),(-.375,1.245,-.345)],(.110,.103,.095,.084)),
        ([(-.07,.67,.055),(-.095,.985,-.045),(-.165,1.055,-.275),(-.255,1.075,-.440)],(.112,.104,.096,.085)),
        ([(.10,.64,.03),(.115,.90,-.105),(.045,.885,-.335),(-.035,.80,-.455)],(.107,.099,.091,.080)),
        ([(.25,.56,.0),(.275,.765,-.130),(.205,.735,-.315),(.130,.650,-.410)],(.095,.087,.079,.070))],
       ([(-.19,.17,-.10),(-.455,.46,-.235),(-.545,.785,-.315),(-.475,1.015,-.420)],(.145,.116,.106,.090)))
GRIP=np.array([-.405,1.155,-.405])*1.0;WEB=np.array([-.335,.60,.215]);AX=unit(GRIP-WEB);TIP=GRIP+AX*.40
# ---------------------------------------------------------------- scene, in decimetres
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data
def link(o,parent=None):
    sc.collection.objects.link(o)
    if parent:o.parent=parent
    return o
def mat(name,color=(.8,.8,.8),rough=.6,**k):
    m=D.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough
    for n,v in k.items():b.inputs[n.replace('_',' ')].default_value=v
    return m,m.node_tree,b
def node(t,kind,**k):
    n=t.nodes.new(kind)
    for q,v in k.items():
        if q in n.inputs:n.inputs[q].default_value=v
        else:setattr(n,q,v)
    return n
def bump(t,b,h,strength,distance):
    n=node(t,'ShaderNodeBump');n.inputs['Strength'].default_value=strength;n.inputs['Distance'].default_value=distance;t.links.new(h,n.inputs['Height']);t.links.new(n.outputs['Normal'],b.inputs['Normal'])
def shape(name,V,F,m,smooth=True):
    me=D.meshes.new(name);me.from_pydata(np.asarray(V).tolist(),[],np.asarray(F).tolist() if not isinstance(F,list) else F);me.update();me.materials.append(m)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return link(D.objects.new(name,me))
def skin(name,tone,deep,age):
    m,t,b=mat(name,tone,.50,Subsurface_Weight=.22,Subsurface_Scale=.10,Specular_IOR_Level=.38);b.inputs['Subsurface Radius'].default_value=(1,.36,.18)
    red=node(t,'ShaderNodeAttribute',attribute_name='red');nail=node(t,'ShaderNodeAttribute',attribute_name='nail');co=node(t,'ShaderNodeTexCoord')
    blot=node(t,'ShaderNodeTexNoise');blot.inputs['Scale'].default_value=4;blot.inputs['Detail'].default_value=5;t.links.new(co.outputs['Object'],blot.inputs['Vector'])
    mix=lambda f,x,y:(lambda n:(t.links.new(f,n.inputs[0]),x and t.links.new(x,n.inputs[6]),n)[-1])(node(t,'ShaderNodeMix',data_type='RGBA'))
    m1=node(t,'ShaderNodeMix',data_type='RGBA');m1.inputs[6].default_value=(*tone,1);m1.inputs[7].default_value=(*[c*.80 for c in tone],1);t.links.new(blot.outputs['Fac'],m1.inputs[0])
    k=node(t,'ShaderNodeMath',operation='MULTIPLY');k.inputs[1].default_value=.62;t.links.new(red.outputs['Fac'],k.inputs[0])
    m2=node(t,'ShaderNodeMix',data_type='RGBA');t.links.new(k.outputs[0],m2.inputs[0]);t.links.new(m1.outputs[2],m2.inputs[6]);m2.inputs[7].default_value=(*deep,1)
    m3=node(t,'ShaderNodeMix',data_type='RGBA');t.links.new(nail.outputs['Fac'],m3.inputs[0]);t.links.new(m2.outputs[2],m3.inputs[6]);m3.inputs[7].default_value=(.60,.36,.27,1);t.links.new(m3.outputs[2],b.inputs['Base Color'])
    r=node(t,'ShaderNodeMix');r.inputs[2].default_value=.52;r.inputs[3].default_value=.26;t.links.new(nail.outputs['Fac'],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Roughness'])
    v=node(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE');v.inputs['Scale'].default_value=58-14*age;t.links.new(co.outputs['Object'],v.inputs['Vector'])
    f=node(t,'ShaderNodeTexNoise');f.inputs['Scale'].default_value=26;f.inputs['Detail'].default_value=8;t.links.new(co.outputs['Object'],f.inputs['Vector'])
    s=node(t,'ShaderNodeMath',operation='ADD');t.links.new(v.outputs[0],s.inputs[0]);t.links.new(f.outputs['Fac'],s.inputs[1])
    q=node(t,'ShaderNodeMath',operation='MULTIPLY');inv=node(t,'ShaderNodeMath',operation='SUBTRACT');inv.inputs[0].default_value=1;t.links.new(nail.outputs['Fac'],inv.inputs[1]);t.links.new(s.outputs[0],q.inputs[0]);t.links.new(inv.outputs[0],q.inputs[1])
    bump(t,b,q.outputs[0],.30+.18*age,.012);return m
def hand(name,pose,box,N,age,m):
    V,Q,nail,red=sculpt(*pose,box,N,age);o=shape(name,V,Q,m)
    for n,v in(('nail',nail),('red',red)):at=o.data.attributes.new(n,'FLOAT','POINT');at.data.foreach_set('value',v.astype(np.float32))
    x=o.modifiers.new('s','SMOOTH');x.factor=.4;x.iterations=2;return o
fine=mode!='look' or percent>60
# --- the page she is on, and the ones before it
def sheet(name,img,size,at,turn,curl,seed):
    w,h=size;nx,ny=48,34;rng=np.random.default_rng(seed);ph=rng.random(4)*6.3;V=[];uv=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx,j/ny;x,y=(u-.5)*w,(v-.5)*h;r=np.array([abs(u-.5)*2,abs(v-.5)*2]);z=curl*((r[0]**5)*(.6+.4*math.sin(ph[0]+v*3))+(r[1]**6)*(.5+.5*math.sin(ph[1]+u*4))+1.6*(r[0]*r[1])**6)+.010*math.sin(x*1.3+ph[2])*math.sin(y*1.7+ph[3])
            V.append((x,y,z));uv.append((u,v))
    F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    m,t,b=mat(name,(.9,.9,.87),.92,Specular_IOR_Level=.15);im=node(t,'ShaderNodeTexImage');im.image=D.images.load(img);im.interpolation='Cubic';t.links.new(im.outputs[0],b.inputs['Base Color'])
    f=node(t,'ShaderNodeTexNoise');f.inputs['Scale'].default_value=60;f.inputs['Detail'].default_value=6;bump(t,b,f.outputs['Fac'],.10,.004)
    o=shape(name,V,F,m);l=o.data.uv_layers.new(name='uv')
    for p in o.data.polygons:
        for li,vi in zip(p.loop_indices,p.vertices):l.data[li].uv=uv[vi]
    s=o.modifiers.new('t','SOLIDIFY');s.thickness=.008;o.location=at;o.rotation_euler=(0,0,turn);return o
SIZE=(4.4,2.9);TEXH=4.0*9/16
sheet('Page',plates+'/sheet-page.png',SIZE,(0,0,.050),0,.05,1)
sheet('Old1',plates+'/sheet-old1.png',SIZE,(-4.25,.62,.012),.20,.012,2)
sheet('Old2',plates+'/sheet-old2.png',SIZE,(3.75,1.80,.020),-.30,.05,5)
sheet('Old3',plates+'/sheet-old3.png',SIZE,(-.9,3.15,.012),-.10,.12,8)
# --- blanket: a hospital cellular weave over somebody's legs
nx,ny=260,220;X,Y=np.meshgrid(np.linspace(-14,14,nx),np.linspace(-11,14,ny));rng=np.random.default_rng(11);Z=np.zeros_like(X)
for f,w in((.22,.30),(.45,.16),(.95,.07)):
    for _ in range(4):q=rng.normal(size=2);q/=np.linalg.norm(q);Z+=w*np.abs(np.sin((X*q[0]+Y*q[1]*.45)*f*3.1+rng.random()*6.3+.6*np.sin(Y*f*1.7+rng.random()*6)))**1.6/2
flat=np.clip((np.maximum(np.abs(X)/6.2,np.abs(Y-.6)/3.9)-.80)/.55,0,1);flat=flat*flat*(3-2*flat)
Z=(Z-Z.mean())*flat-.02-.10*flat-.030*np.maximum(0,np.abs(X)-6)**1.35
m,t,b=mat('Blanket',(.40,.47,.53),.95,Sheen_Weight=.15,Specular_IOR_Level=.05)
co=node(t,'ShaderNodeTexCoord');w1=node(t,'ShaderNodeTexWave',bands_direction='X');w2=node(t,'ShaderNodeTexWave',bands_direction='Y')
for w in(w1,w2):w.inputs['Scale'].default_value=3.4;w.inputs['Distortion'].default_value=1.8;w.inputs['Detail'].default_value=1;w.inputs['Detail Scale'].default_value=1.2;t.links.new(co.outputs['Object'],w.inputs['Vector'])
q=node(t,'ShaderNodeMath',operation='MULTIPLY');t.links.new(w1.outputs['Fac'],q.inputs[0]);t.links.new(w2.outputs['Fac'],q.inputs[1])
fz=node(t,'ShaderNodeTexNoise');fz.inputs['Scale'].default_value=40;fz.inputs['Detail'].default_value=8;t.links.new(co.outputs['Object'],fz.inputs['Vector'])
k=node(t,'ShaderNodeMath',operation='MULTIPLY_ADD');k.inputs[1].default_value=.9;t.links.new(fz.outputs['Fac'],k.inputs[0]);t.links.new(q.outputs[0],k.inputs[2]);bump(t,b,k.outputs[0],.30,.05)
c=node(t,'ShaderNodeMix',data_type='RGBA');c.inputs[6].default_value=(.27,.33,.39,1);c.inputs[7].default_value=(.44,.52,.59,1);t.links.new(q.outputs[0],c.inputs[0]);t.links.new(c.outputs[2],b.inputs['Base Color'])
shape('Blanket',np.stack([X,Y,Z],-1).reshape(-1,3),[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)],m)
# --- the big hand
N=.0105 if fine else .017
big=hand('Big',ADULT,((-.80,.60),(-1.9,1.75),(-.42,.36)),N,1,skin('SkinA',(.375,.205,.125),(.255,.105,.065),1))
BIG=Matrix.Translation((2.05,-2.30,.33))@Matrix.Rotation(math.radians(27),4,'Z')@Matrix.Rotation(math.radians(-3),4,'X')@Matrix.Scale(1.16,4);big.matrix_world=BIG
rig=link(D.objects.new('BigRig',None));rig.matrix_world=BIG
def tube(name,pts,r,m,parent=None,res=10):
    c=D.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;s=c.splines.new('NURBS');s.points.add(len(pts)-1);s.use_endpoint_u=True;s.order_u=4
    for p,v in zip(s.points,pts):p.co=(*v,1)
    c.materials.append(m);return link(D.objects.new(name,c),parent)
def block(name,size,m,parent=None,bevel=.03,at=(0,0,0),rot=None):
    V=[(sx*size[0]/2,sy*size[1]/2,sz*size[2]/2) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)];o=shape(name,V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m)
    if parent:o.parent=parent
    o.location=at
    if rot is not None:o.rotation_mode='QUATERNION';o.rotation_quaternion=rot
    x=o.modifiers.new('b','BEVEL');x.width=bevel;x.segments=5;return o
grey,_,_=mat('Clip',(.66,.69,.71),.36);dark,_,_=mat('Rubber',(.035,.037,.042),.5);wire,_,_=mat('Wire',(.42,.46,.49),.42);band,t,b=mat('Band',(.86,.87,.86),.40)
p,q=np.array(ADULT[0][0][0][2]),np.array(ADULT[0][0][0][3]);d=unit(q-p);bend=p-(np.array(ADULT[0][0][0][1])+q)/2;u=unit(bend-d*(bend@d));x=np.cross(d,u);R=Matrix(np.stack([x,d,u],1).tolist()).to_quaternion();mid=(p+q)/2+d*.055
block('ClipTop',(.215,.40,.085),grey,rig,.040,tuple(mid+u*.118),R);block('ClipLow',(.215,.40,.080),grey,rig,.038,tuple(mid-u*.118),R)
block('Pad',(.180,.36,.17),dark,rig,.05,tuple(mid),R);glow,t,b=mat('Glow',(.8,.02,.01),.5);b.inputs['Emission Color'].default_value=(1,.03,.012,1);b.inputs['Emission Strength'].default_value=9
block('Light',(.188,.030,.030),glow,rig,.010,tuple(mid+d*.176),R)
back=mid-d*.18+u*.12;tube('Lead',[tuple(back),tuple(back-d*.22+u*.07),(-.64,.74,.03),(-.84,.25,-.14),(-.72,-.45,-.20),(-.98,-1.3,-.20),(-.80,-2.4,-.16),(-1.3,-4.2,-.05)],.020,wire,rig)
ring=[(math.cos(i/16*6.2832)*.205+.003,-.27+.03*math.sin(i/16*6.28),math.sin(i/16*6.2832)*.196+.018) for i in range(16)]
V=[];F=[]
for i in range(64):
    an=i/64*6.2832;r=1.0+.012*math.sin(an*3)
    for yy in(-.075,.075):V.append((math.cos(an)*.207*r+.003,-.27+yy+.02*math.sin(an),math.sin(an)*.200*r+.018))
F=[(2*i,2*((i+1)%64),2*((i+1)%64)+1,2*i+1) for i in range(64)];o=shape('Band',V,F,band);o.parent=rig;s=o.modifiers.new('t','SOLIDIFY');s.thickness=.010
for i,w in enumerate((.10,.15,.08)):block('Print%d'%i,(w,.012,.002),dark,rig,.0005,(-.03+w/2-.05,-.235-.035*i,.2295-.004*i))
# --- the small one, and its pencil
small=hand('Small',CHILD,((-.80,.60),(-1.9,1.50),(-.66,.36)),N,0,skin('SkinB',(.430,.245,.155),(.330,.135,.085),0))
down=unit((.50,.02,-.86));fwd=np.array([0,1,0.]);fwd=unit(fwd-down*(fwd@down));side=np.cross(fwd,down)
WF=unit((.42,-.91,0));WS=np.cross(WF,(0,0,-1.));K=.88
rot=np.stack([WF,(0,0,-1.),WS],1)@np.stack([fwd,down,side],1).T
tip=np.array([.0,.145+.0,.070]);child=link(D.objects.new('ChildRig',None))
def seat(o):o.parent=child
T0=Matrix.Translation(tuple(tip-rot@(TIP*K)))@Matrix(np.vstack([np.hstack([rot*K,np.zeros((3,1))]),[0,0,0,1]]).tolist())
small.matrix_world=T0;small.parent=child;small.matrix_parent_inverse=Matrix()
low=(np.array([v.co for v in small.data.vertices])@rot.T*K+(tip-rot@(TIP*K)));print('HAND lowest',low[:,2].min().round(3),'under page?')
hold=link(D.objects.new('Hold',None),child);hold.matrix_local=T0
black,t,b=mat('Paint',(.022,.022,.026),.30);wood,t,b=mat('Wood',(.55,.36,.20),.75);lead,_,_=mat('Lead0',(.03,.03,.035),.35);steel,_,_=mat('Ferrule',(.72,.72,.72),.28,Metallic=1);pink,_,_=mat('Rubber0',(.62,.36,.33),.85)
def lathe(name,prof,m,sides=6,smooth=False):
    V=[];F=[];e1=unit(np.cross(AX,(0,0,1)));e2=np.cross(AX,e1)
    for h,r in prof:
        for i in range(sides):an=(i+.5)/sides*6.2832;V.append(TIP-AX*h+(e1*math.cos(an)+e2*math.sin(an))*r)
    n=len(prof)
    for j in range(n-1):
        for i in range(sides):F.append((j*sides+i,j*sides+(i+1)%sides,(j+1)*sides+(i+1)%sides,(j+1)*sides+i))
    F.append(tuple(range(sides)));F.append(tuple(range((n-1)*sides,n*sides))[::-1]);o=shape(name,V,F,m,smooth);o.parent=hold;return o
r=.045;lathe('PLead',[(0,.004),(.055,.014)],lead,12,True);lathe('PWood',[(.053,.0145),(.185,.043)],wood,24,True);lathe('PBody',[(.172,.047),(1.30,.047)],black);lathe('PBand',[(1.29,.049),(1.42,.049)],steel,24,True);lathe('PRub',[(1.41,.046),(1.52,.046),(1.555,.036)],pink,24,True)
# a cardigan sleeve, too long for her
V=[];F=[];rows,seg=90,120
for j in range(rows):
    s=j/(rows-1);y=-.10-1.75*s;cuff=max(0,1-s/.16);r0=.255+.075*min(1,s*4)+.012*math.sin(s*23)*(1-cuff)+.016*math.sin(s*61+1)*(1-cuff)
    for i in range(seg):
        an=i/seg*6.2832;rib=(.014*math.cos(an*30))*cuff+(.006*math.cos(an*46+(j%2)*3.1))*(1-cuff);r1=r0+rib-.02*cuff;V.append((math.cos(an)*r1+.004,y,math.sin(an)*r1*.93+.022))
for j in range(rows-1):
    for i in range(seg):F.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
wool,t,b=mat('Wool',(.56,.43,.25),.95,Sheen_Weight=.6);co=node(t,'ShaderNodeTexCoord');n1=node(t,'ShaderNodeTexNoise');n1.inputs['Scale'].default_value=38;n1.inputs['Detail'].default_value=8;t.links.new(co.outputs['Object'],n1.inputs['Vector']);bump(t,b,n1.outputs['Fac'],.7,.03)
o=shape('Sleeve',V,F,wool);o.parent=hold;s=o.modifiers.new('t','SOLIDIFY');s.thickness=.03
# --- the machine
mon=link(D.objects.new('Monitor',None));case,_,_=mat('Case',(.60,.62,.62),.42);face,t,b=mat('Face',(.01,.012,.012),.16);im=node(t,'ShaderNodeTexImage');im.image=D.images.load(plates+'/monitor.png');t.links.new(im.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.5
W,H=3.0,1.875;block('Case',(W+.42,H+.42,.55),case,mon,.12,(0,0,-.30))
o=shape('Face',[(-W/2,-H/2,0),(W/2,-H/2,0),(W/2,H/2,0),(-W/2,H/2,0)],[(0,1,2,3)],face,False);o.parent=mon;o.location=(0,0,.004);l=o.data.uv_layers.new(name='uv')
for li,uvv in zip(o.data.polygons[0].loop_indices,((0,0),(1,0),(1,1),(0,1))):l.data[li].uv=uvv
mon.location=(-3.30,2.95,1.20);END=Vector((.05,-4.85,7.35));mon.rotation_mode='QUATERNION';z=(END-mon.location).normalized();z=(z+Vector((0.10,-.15,.10))).normalized();xx=Vector((0,1,0)).cross(z).normalized();yy=z.cross(xx);mon.rotation_quaternion=Matrix((xx,yy,z)).transposed().to_quaternion()
SCREEN=[(-W/2+.10,H/2-.20),(W/2-.95,H/2-.20),(W/2-.95,H/2-.92),(-W/2+.10,H/2-.92)]
# --- things a child leaves on a bed: a drink, and the other half of a pair of radios
orange,_,_=mat('Can',(.80,.22,.015),.22,Metallic=.65,Coat_Weight=.6);alu,_,_=mat('Alu',(.75,.76,.78),.25,Metallic=1)
def turned(name,prof,m,at,rot,seg=64):
    V=[(math.cos(i/seg*6.2832)*r,math.sin(i/seg*6.2832)*r,h) for h,r in prof for i in range(seg)];n=len(prof);F=[(j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i) for j in range(n-1) for i in range(seg)];F+=[tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))];o=shape(name,V,F,m);o.location=at;o.rotation_euler=rot;return o
turned('Can',[(0,.24),(.06,.31),(.10,.33),(1.05,.33),(1.14,.28)],orange,(4.95,3.55,.12),(.05,.08,0));turned('CanTop',[(1.13,.285),(1.18,.285),(1.18,.265),(1.15,.255)],alu,(4.95,3.55,.12),(.05,.08,0))
wt=link(D.objects.new('Radio',None));wt.location=(3.75,3.75,.24);wt.rotation_euler=(0,0,.55);block('Body',(.58,1.12,.30),dark,wt,.07);turned('Ant',[(0,.048),(.9,.030)],dark,(0,0,0),(-math.pi/2,0,0)).parent=wt;D.objects['Ant'].location=(.17,.54,0);block('Grille',(.40,.34,.02),grey,wt,.008,(0,.20,.155))
for i in range(5):block('Slot%d'%i,(.32,.020,.012),dark,wt,.003,(0,.09+.055*i,.166))
# shavings
rng=np.random.default_rng(21)
for i in range(9):
    V=[];n=26;R0=.030+.022*rng.random()
    for j in range(n):
        an=j/n*4.6;V+=[(math.cos(an)*R0,math.sin(an)*R0,.012*an),(math.cos(an)*(R0+.040),math.sin(an)*(R0+.040),.012*an+.03)]
    o=shape('Shave%d'%i,V,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(n-1)],wood);o.location=(1.05+.55*rng.random(),.55+.75*rng.random(),.075);o.rotation_euler=(rng.random()*.5,rng.random()*.5,rng.random()*6)
# ---------------------------------------------------------------- light: a warm lamp, and a window with rain on it
wd=D.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.10,.15,.24,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.22
def area(name,at,to,size,power,color):
    l=D.lights.new(name,'AREA');l.shape='DISK';l.size=size;l.energy=power;l.color=color;o=link(D.objects.new(name,l));o.location=at;o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler();return o
area('Lamp',(6.5,2.6,5.6),(0,0,0),1.7,780,(1,.66,.36));area('Fill',(-1,-8,9),(0,0,0),7,170,(.62,.74,1))
area('Screen',tuple(mon.location+z*.3),(0,0,0),1.6,26,(.45,1,.78))
sun=D.lights.new('Street','SUN');sun.energy=2.6;sun.angle=.012;sun.color=(.50,.68,1);so=link(D.objects.new('Street',sun));sd=Vector((.72,-.30,-.62)).normalized();so.rotation_euler=sd.to_track_quat('-Z','Y').to_euler()
gm=D.materials.new('Pane');gm.use_nodes=True;t=gm.node_tree;t.nodes.clear();outn=node(t,'ShaderNodeOutputMaterial');tr=node(t,'ShaderNodeBsdfTransparent');co=node(t,'ShaderNodeTexCoord');mp=node(t,'ShaderNodeMapping');t.links.new(co.outputs['Object'],mp.inputs['Vector'])
vo=node(t,'ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=2.3;st=node(t,'ShaderNodeMapping');st.inputs['Scale'].default_value=(1,.42,1);t.links.new(mp.outputs[0],st.inputs['Vector']);t.links.new(st.outputs[0],vo.inputs['Vector'])
rp=node(t,'ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.10;rp.color_ramp.elements[0].color=(1.9,1.9,1.9,1);rp.color_ramp.elements[1].position=.34;rp.color_ramp.elements[1].color=(.42,.42,.42,1);t.links.new(vo.outputs['Distance'],rp.inputs[0]);t.links.new(rp.outputs[0],tr.inputs[0]);t.links.new(tr.outputs[0],outn.inputs[0])
wall=D.materials.new('Wall');wall.use_nodes=True;wall.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.02,.02,.02,1)
pane=link(D.objects.new('Window',None));pane.location=-sd*22+Vector((.6,.3,0));pane.rotation_euler=sd.to_track_quat('-Z','Y').to_euler()
g=shape('Glass',[(-3.1,-2.4,0),(3.1,-2.4,0),(3.1,2.4,0),(-3.1,2.4,0)],[(0,1,2,3)],gm,False);g.parent=pane
for nme,sz,at in(('L',(30,30,.1),(-18.1,0,0)),('R',(30,30,.1),(18.1,0,0)),('T',(8,30,.1),(0,17.4,0)),('B',(8,30,.1),(0,-17.4,0)),('M',(.22,6,.1),(0,0,.1)),('N',(8,.22,.1),(0,.5,.1))):block('W'+nme,sz,wall,pane,.001,at)
for o in pane.children:o.visible_camera=False
# ---------------------------------------------------------------- the camera
cam=D.objects.new('Cam',D.cameras.new('Cam'));link(cam);sc.camera=cam;cam.data.sensor_fit='VERTICAL';cam.data.angle=math.radians(40);cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=.16
def ease(t):t=min(1,max(0,t));return t*t*t*(t*(t*6-15)+10)
def shot(f):
    t=f/LAST;e=ease(t/.80);drift=t
    p0=Vector((.05,.18,2.75));p1=END;p=p0.lerp(p1,e);p.z+=1.6*math.sin(math.pi*e)*(1-e);p+=Vector((.10,.0,.10))*drift
    at=Vector((.05,.16,0)).lerp(Vector((-.40,.66,.15)),e);z=(p-at).normalized();upv=Vector((0,1,0));xx=upv.cross(z).normalized();yy=z.cross(xx)
    cam.matrix_world=Matrix.Translation(p)@Matrix((xx,yy,z)).transposed().to_4x4();cam.data.dof.focus_distance=(p-Vector((.1,.2,.2)).lerp(Vector((.7,-.4,.3)),e)).length
    # Still drawing, in short strokes; then she stops.
    k=max(0,1-t/.62);child.location=(.055*math.sin(f*.83)*k,.030*math.sin(f*1.66+.4)*k,.012*abs(math.sin(f*.83))*k)
    mp.inputs['Location'].default_value=(0,f*.010,0)
from bpy_extras.object_utils import world_to_camera_view as see
sc.render.resolution_x,sc.render.resolution_y=1600,900;sc.render.resolution_percentage=percent;sc.render.fps=FPS
quads=[]
for f in range(LAST+1):
    shot(f);bpy.context.view_layer.update();q=[]
    for x0,y0 in SCREEN:c=see(sc,cam,mon.matrix_world@Vector((x0,y0,.01)));q.append([round(c.x*16,4),round((1-c.y)*9,4)])
    quads.append(q)
json.dump({'seconds':round((LAST+1)/FPS,3),'quads':[quads[i] for i in range(0,LAST+1,5)]},open(out+'/room.json','w'),separators=(',',':'))
sc.render.engine='CYCLES';pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
for d0 in pr.devices:d0.use=d0.type=='METAL'
cy=sc.cycles;cy.device='GPU';cy.samples=samples;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;cy.max_bounces=5;cy.transparent_max_bounces=6;cy.sample_clamp_indirect=4
sc.render.use_persistent_data=True;sc.render.use_motion_blur=False;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.15
for f in (want if mode=='look' else range(want[0],want[-1]+1)):
    shot(f);path=f'{out}/{f:04d}.png'
    if mode=='film' and os.path.exists(path):continue
    sc.render.filepath=path;bpy.ops.render.render(write_still=True)
print('DONE')
