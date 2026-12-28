"""The face on every statue along the Divide, and the one behind it. Sculpted as smooth solid shapes.
  blender -b --python soul.py -- OUT.glb SOUL.png [LOOK_PREFIX] [STEP]
OUT.glb: the calm stone head. SOUL.png: depth of two faces that cry out, seen from the front."""
import bpy,sys,math
import numpy as np
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];out,souls=a[0],a[1];look=a[2] if len(a)>2 else None;STEP=float(a[3]) if len(a)>3 else .0125
# Units: chin to crown is 2. Eyes at y=0, x to the right, z to the front.
def cone(P,p,q,r0,r1):
    p,q=np.array(p,np.float32),np.array(q,np.float32);d=q-p;L=d@d
    t=np.clip(((P-p)@d)/L,0,1);return np.linalg.norm(P-(p+t[...,None]*d),axis=-1)-(r0+(r1-r0)*t)
def ball(P,c,r):
    r=np.array(r,np.float32);k=(P-np.array(c,np.float32))/r;n=np.linalg.norm(k,axis=-1);m=np.linalg.norm(k/r,axis=-1)+1e-9;return n*(n-1)/m
def join(x,y,k):h=np.clip(.5+.5*(y-x)/k,0,1);return y+(x-y)*h-k*h*(1-h)
def cut(x,y,k):return -join(-x,y,k)
def bend(P,pts,r):
    """A tapered tube through several points."""
    f=None
    for i in range(len(pts)-1):
        c=cone(P,pts[i],pts[i+1],r[i],r[i+1]);f=c if f is None else join(f,c,.02)
    return f
def step(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)

def face(P,jaw=0.,brow=0.,open_=0.,thin=0.,hollow=0.):
    """jaw: how far the mouth is open. brow: grief, inner ends up. open_: the eyes. thin: hollow cheeks."""
    M=P.copy();M[...,0]=np.abs(P[...,0])          # one half, mirrored
    # Everything on the jaw swings down and back with it.
    J=M.copy();w=step(-.28,-.86,P[...,1]);J[...,1]+=jaw*w*1.0;J[...,2]+=jaw*w*.22
    f=ball(M,(0,.26,-.10),(.70,.76,.88))
    f=join(f,ball(M,(0,.02,.20),(.575,.70,.60)),.12)
    f=join(f,ball(J,(0,-.40,.30),(.43,.47,.47)),.16)
    f=join(f,cone(J,(.445,-.34,-.02),(.135,-.83,.50),.110,.108),.17)
    f=join(f,ball(J,(0,-.865,.575),(.135,.115,.125)),.13)
    f=join(f,ball(M,(.335,-.215,.545),(.165,.125,.16)),.17)                 # cheekbone
    f=join(f,ball(J,(.20,-.42,.40),(.205,.27,.28)),.16)                     # the soft of the cheek
    if thin:f=cut(f,ball(M,(.45,-.50,.70),(.12,.24,.16*thin)),.20)          # starved
    f=join(f,cone(M,(.06,.150+brow*.05,.735),(.40,.150-brow*.055,.600),.050,.036),.10)  # brow
    # The nose runs straight from the forehead, as the Greeks cut it.
    f=cut(f,ball(M,(.245,.005,.835),(.150,.095,.155)),.10)
    f=join(f,bend(M,[(0,.20,.745),(0,.02,.785),(0,-.20,.862),(0,-.300,.892)],[.062,.052,.060,.066]),.06)
    f=join(f,ball(M,(.070,-.335,.795),(.050,.050,.085)),.055)
    f=cut(f,ball(M,(.042,-.385,.835),(.024,.020,.040)),.016)
    f=join(f,ball(M,(0,-.365,.825),(.024,.030,.062)),.04)
    f=cut(f,cone(M,(.120,-.345,.775),(.225,-.52,.705),.006,.006),.05)        # the fold beside the mouth
    # The muzzle and the lips.
    f=join(f,ball(M,(0,-.53,.585),(.235,.180,.190)),.13)
    f=cut(f,cone(M,(0,-.420,.812),(0,-.500,.792),.012,.016),.030)
    c=.018*brow
    up=join(bend(M,[(.032,-.546,.760),(.085,-.558,.742),(.185,-.586-c,.655)],[.040,.036,.013]),ball(M,(0,-.556,.758),(.036,.027,.034)),.02)
    f=join(f,up,.028)
    low=bend(J,[(.0,-.632,.744),(.080,-.628,.727),(.175,-.594-c,.652)],[.050,.045,.013])
    f=join(f,low,.030)
    f=cut(f,ball(J,(0,-.722,.755),(.130,.028,.050)),.06)
    seam=np.sqrt((M[...,1]+.588+.10*M[...,0]**2+c*M[...,0]*5+jaw*w*.5)**2+np.maximum(.690-M[...,2]-.5*M[...,0]**2,0)**2+np.maximum(M[...,0]-.176,0)**2)-.0055
    f=cut(f,seam,.014)
    if jaw>0:
        f=cut(f,ball(M,(0,-.60-jaw*.52,.70),(.105+.12*jaw,.035+jaw*.52,.34)),.03)
    # The eyes: a ball behind two lids.
    e=np.array((.243,-.012,.590),np.float32);q=M-e;r=np.linalg.norm(q,axis=-1)
    el=np.arctan2(q[...,1],q[...,2]);az=np.arctan2(q[...,0],q[...,2])
    tilt=.05*az-brow*.18*az
    line=-.42+.34*az**2+tilt;top=line+open_*(.95-.9*az**2)
    lidU=r-(.158+.010*step(.5,-.3,el));lidL=r-.1535
    lid=np.where(el>(line+top)/2,np.maximum(lidU,(top-el)*r*.9),np.maximum(lidL,(el-line)*r*.9)) if open_>0 else np.where(el>line,lidU,lidL)
    lid=np.maximum(lid,(np.abs(az)-1.02)*r*.8)
    if open_>0:lid=np.minimum(lid,r-.146)
    f=join(f,lid,.024)
    crease=np.sqrt(((el-(.52+tilt-.45*az**2+.10*open_))*r)**2+np.maximum(np.abs(az)-.80,0)**2*.05+(r-.168)**2)-.006
    f=cut(f,crease,.024)
    if not open_:
        shut=np.sqrt(((el-line)*r)**2+(r-.160)**2+np.maximum(np.abs(az)-.86,0)**2*.05)-.0050;f=cut(f,shut,.010)
    if hollow:f=cut(f,ball(M,(.240,-.010,.76),(.125,.090+.03*hollow,.26*hollow)),.05)   # nothing where the eyes were
    f=cut(f,ball(M,(.110,-.030,.690),(.012,.012,.016)),.03)                 # the inner corner
    if brow>0:                                                              # grief creases
        f=cut(f,cone(M,(.035,.16,.80),(.050,.26,.80),.004,.003),.03)
    f=join(f,cone(P,(0,-.45,-.20),(0,-1.95,-.34),.295,.40),.15)             # neck
    f=join(f,cone(M,(.40,-.42,-.20),(.075,-1.48,.085),.060,.055),.12)
    f=join(f,ball(M,(.63,-.10,-.10),(.055,.155,.095)),.03)                  # ear, mostly under the hair
    f=cut(f,ball(M,(.675,-.08,-.06),(.030,.090,.050)),.03)
    return f

def hair(P,f):
    x=np.abs(P[...,0]);y,z=P[...,1],P[...,2]
    cap=ball(P,(0,.315,-.17),(.785,.800,.925))
    # Parted in the middle, swept back over the ears in heavy waves.
    # Around an axis from the brow to the knot, so every lock runs from the face to the back.
    s=-z;w=np.arctan2(x,y-.03)+.075*np.sin(s*6.5+x*3.)*step(.02,.30,x)
    lock=np.abs(np.sin(w*6.2+.25))**.7*.060+np.sin(w*37+2*np.sin(s*5))*.0080+np.sin(w*79+s*4)*.0035
    part=np.exp(-(x/.035)**2)*.050*step(-.1,.35,y)*step(-.4,.1,z)
    cap=cap-lock+.022+part
    window=ball(P,(0,-.36,.95),(.560,.860,.93))
    cap=cut(cap,window,.045)
    cap=np.maximum(cap,-(y+.52-.35*np.clip(-z,0,1)))
    f=join(f,cap,.018)
    # The knot at the back, and a band across the top.
    b=ball(P,(0,.06,-1.13),(.36,.33,.30));ang=np.arctan2(P[...,1]-.06,P[...,0]);b=b-np.abs(np.sin(ang*3+P[...,2]*9))**.8*.035
    f=join(f,b,.04)
    u=np.array([0,.80,.60]);u=u/np.linalg.norm(u);d=(P-np.array([0,.315,-.17]))@np.array([0,-.28,.96]);band=np.maximum(np.abs(d-.30)-.034,np.abs(ball(P,(0,.315,-.17),(.785,.800,.925))-.012)-.032)
    band=np.maximum(band,-(y-.10));f=join(f,band,.008)
    for k in(-3.2,3.2):                                                     # two loose locks on the neck
        sx=np.sign(k);pts=[(sx*.56,-.28,-.22),(sx*.50,-.62,-.16),(sx*.47,-.95,-.02),(sx*.44,-1.30,.10)]
        l=bend(P,pts,[.090,.075,.062,.030]);l=l-.014*np.sin(y*30+sx*P[...,0]*18+z*14);f=join(f,l,.015)
    return f
def grid(x,y,z,N):
    g=[np.arange(*r,N,dtype=np.float32) for r in(x,y,z)];return g,np.stack(np.meshgrid(*g,indexing='ij'),-1)

N=STEP;(gx,gy,gz),P=grid((-.98,.98),(-1.62,1.20),(-1.52,1.10),N)
hand=face(P);hand=hair(P,hand)
# ---- surface nets, small enough to write here
v=hand.astype(np.float32);s=v<0;nx,ny,nz=v.shape
c=np.zeros((nx-1,ny-1,nz-1),np.uint8);acc=np.zeros((nx-1,ny-1,nz-1,3),np.float32);cnt=np.zeros((nx-1,ny-1,nz-1),np.float32)
corner=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]
g=lambda i,j,k:v[i:nx-1+i,j:ny-1+j,k:nz-1+k]
for a0 in corner:
    for ax in range(3):
        if a0[ax]:continue
        b0=list(a0);b0[ax]=1;p,q=g(*a0),g(*b0);hit=(p<0)!=(q<0);t=np.where(hit,p/np.where(p==q,1,p-q),0)
        for m in range(3):acc[...,m]+=np.where(hit,a0[m]+(t if m==ax else 0),0)
        cnt+=hit
on=cnt>0;idx=-np.ones(on.shape,np.int64);idx[on]=np.arange(on.sum())
base=np.argwhere(on);V=(base+acc[on]/cnt[on][:,None])*N+np.array([gx[0],gy[0],gz[0]])
Q=[]
for ax in range(3):
    u,w=[(1,2),(2,0),(0,1)][ax]
    lo=[slice(1,-1)]*3;lo[ax]=slice(0,-1);hi=[slice(1,-1)]*3;hi[ax]=slice(1,None)
    A,B=s[tuple(lo)],s[tuple(hi)]
    for flip in(False,True):
        e=np.argwhere((A&~B) if not flip else (~A&B))
        if not len(e):continue
        off=np.ones(3,int);off[ax]=0;e=e+off
        def at(du,dw):
            k=e.copy();k[:,u]-=du;k[:,w]-=dw;return idx[k[:,0],k[:,1],k[:,2]]
        q=np.stack([at(0,0),at(1,0),at(1,1),at(0,1)],1);Q.append(q if not flip else q[:,::-1])
Q=np.concatenate(Q);Q=Q[(Q>=0).all(1)]

# Light that reaches each point, from the solid itself, and normals from its slope.
from math import floor
def sample(F,Q):
    q=(Q-np.array([gx[0],gy[0],gz[0]]))/N;i=np.clip(np.floor(q).astype(int),0,np.array(F.shape)-2);t=np.clip(q-i,0,1);o=0
    for c in range(8):
        k=[(c>>m)&1 for m in range(3)];w=1
        for m in range(3):w=w*(t[:,m] if k[m] else 1-t[:,m])
        o=o+w*F[i[:,0]+k[0],i[:,1]+k[1],i[:,2]+k[2]]
    return o
def slope(Q,h):
    g=np.stack([sample(v,Q+np.eye(3)[m]*h)-sample(v,Q-np.eye(3)[m]*h) for m in range(3)],1);return g/np.maximum(np.linalg.norm(g,axis=1)[:,None],1e-9)
bpy.ops.wm.read_factory_settings(use_empty=True)
me=bpy.data.meshes.new('Head');me.from_pydata(V.tolist(),[],Q.tolist());me.update()
ob=bpy.data.objects.new('Head',me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
if len(me.polygons)>45000:
    m=ob.modifiers.new('d','DECIMATE');m.ratio=45000/len(me.polygons);bpy.ops.object.modifier_apply(modifier='d')
me=ob.data;W=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',W);W=W.reshape(-1,3).astype(float)
for _ in range(3):W=W-slope(W,N)*np.clip(sample(v,W),-N,N)[:,None]*.8
n=slope(W,N*.9);me.vertices.foreach_set('co',W.astype(np.float32).ravel())
sky=np.zeros(len(W));
for r,k in((.03,.30),(.07,.30),(.15,.25),(.32,.15)):sky+=k*np.clip(sample(v,W+n*r)/r,0,1)
sky=np.where(W[:,1]<-1.55,1,sky)
c=me.color_attributes.new('Color','BYTE_COLOR','POINT');c.data.foreach_set('color',np.stack([sky,sky,sky,np.ones(len(sky))],1).astype(np.float32).ravel())
for p in me.polygons:p.use_smooth=True
me.normals_split_custom_set_from_vertices([tuple(x) for x in n]);me.update()
print('HEAD',len(me.vertices),len(me.polygons),[round(x,2) for x in ob.dimensions])
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_materials='NONE',export_texcoords=False,export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_yup=False)
# The faces inside: how far forward each reaches, as two channels of one picture.
R=288;maps=[]
if souls!='-':
    X,Y=np.meshgrid(np.linspace(-1.2,1.2,R,dtype=np.float32),np.linspace(-1.4,1.0,R,dtype=np.float32))
    for args in(dict(jaw=.36,brow=1.2,thin=1.,hollow=1.),dict(jaw=.12,brow=1.5,thin=.7,hollow=.55)):
        z=np.full((R,R),1.05,np.float32)
        for _ in range(60):
            d=face(np.stack([X,Y,z],-1),**args);z=np.where(z>-.2,z-np.clip(d*.6,-.02,.08),z)
        maps.append(np.clip((z+.2)/1.25,0,1))
    # Two 16 bit numbers a point, bottom row first.
    (np.stack(maps,-1)*65535).astype('<u2').tofile(souls)
if look:
    sc=bpy.context.scene;sc.render.engine='BLENDER_WORKBENCH';sc.display.shading.show_cavity=False;sc.display.shading.light='STUDIO';sc.render.resolution_x=sc.render.resolution_y=640
    ob.rotation_euler=(math.pi/2,0,0)
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=85
    for i,d in enumerate([(0,-1,0),(-.62,-1,.08),(-1,0,0),(.45,-1,-.35)]):
        d=Vector(d).normalized();cam.location=Vector((0,-.1,-.12))+d*6.6;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'{look}-{i}.png';bpy.ops.render.render(write_still=True)
