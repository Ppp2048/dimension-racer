"""A marble hand broken off a statue as tall as a tower, sculpted as one smooth body.
  blender -b --python hand.py -- OUT.glb [LOOK_PREFIX]"""
import bpy,sys,math
import numpy as np
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];out=a[0];look=a[1] if len(a)>1 else None
# Units: one hand, wrist at the origin, fingers towards +Y, palm facing -Z, thumb on -X.
def cone(P,p,q,r0,r1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;L=d@d
    t=np.clip(((P-p)@d)/L,0,1);return np.linalg.norm(P-(p+t[...,None]*d),axis=-1)-(r0+(r1-r0)*t)
def ball(P,c,r):
    r=np.array(r,float);k=(P-np.array(c,float))/r;n=np.linalg.norm(k,axis=-1);m=np.linalg.norm(k/r,axis=-1)+1e-9;return n*(n-1)/m
def join(x,y,k):h=np.clip(.5+.5*(y-x)/k,0,1);return y+(x-y)*h-k*h*(1-h)
N=.0112
gx,gy,gz=[np.arange(*r,N,dtype=np.float32) for r in((-.78,.62),(-.98,1.80),(-.72,.42))]
P=np.stack(np.meshgrid(gx,gy,gz,indexing='ij'),-1)
# The palm: two pads, the arch of the knuckles, a hollow in the middle.
D=ball(P,(.01,.38,.0),(.365,.46,.155))
D=join(D,cone(P,(-.24,.60,.03),(.27,.53,.0),.135,.115),.10)
D=join(D,ball(P,(-.24,.22,-.10),(.165,.31,.125)),.11)      # thumb pad
D=join(D,ball(P,(.225,.24,-.06),(.13,.33,.115)),.11)       # heel
D=-join(-D,ball(P,(.03,.38,-.30),(.17,.24,.165)),.07)     # hollow
# Wrist and forearm.
D=join(D,cone(P,(0,.10,.01),(.0,-.18,.03),.205,.185),.13)
D=join(D,cone(P,(.0,-.14,.03),(.02,-.95,.05),.185,.265),.10)
D=join(D,ball(P,(.150,-.06,.085),(.07,.12,.07)),.07)       # the bone at the wrist
# A nail: a shallow curved plate that stands a little proud, with a fine line around it.
def plate(f,at,x,d,u,w):
    q=P-at;l=np.stack([q@x,q@d,q@u],-1).astype(float);l[...,2]+=l[...,0]**2*3.2+np.maximum(l[...,1],0)**2*2.2
    nail=ball(l,(0,0,0),(w,w*1.35,.026));groove=ball(l,(0,-w*.1,0),(w*1.2,w*1.5,.034))
    return join(-join(-f,groove,.022),nail,.014)
# Fingers, curling a little more from first to last, as a hand does at rest.
def finger(base,lens,rad,side,curls):
    pts=[np.array(base,float)];ang=0
    for L,c in zip(lens,curls):
        ang+=c;pts.append(pts[-1]+L*np.array([math.sin(side)*math.cos(ang),math.cos(side)*math.cos(ang),-math.sin(ang)]))
    f=cone(P,pts[0],pts[1],rad[0],rad[1])
    f=join(f,cone(P,pts[1],pts[2],rad[1]*.985,rad[2]),.03);f=join(f,cone(P,pts[2],pts[3],rad[2]*.98,rad[3]),.026)
    for p,r in((pts[1],rad[1]),(pts[2],rad[2])):
        up=np.array([0,math.sin(ang)*.3,1.]);up/=np.linalg.norm(up);f=join(f,ball(P,p+up*r*.40,(r*.70,r*1.05,r*.62)),.05)   # knuckles
        f=-join(-f,cone(P,p-up*r*1.20+np.array([-r,0,0]),p-up*r*1.20+np.array([r,0,0]),r*.13,r*.13),.022)                   # the crease under each
    # The pad and the nail.
    d=pts[3]-pts[2];d/=np.linalg.norm(d);x=np.array([math.cos(side),-math.sin(side),0]);u=np.cross(x,d);u/=np.linalg.norm(u)
    f=join(f,ball(P,pts[3]-d*.055-u*rad[3]*.30,(rad[3]*.92,rad[3]*1.25,rad[3]*.85)),.03)
    return plate(f,pts[3]-d*rad[3]*.12+u*rad[3]*.80,x,d,u,rad[3]*.66)
F=[finger((-.255,.66,.04),(.40,.255,.185),(.108,.098,.088,.074),-.15,(.02,.26,.14)),
   finger((-.075,.70,.055),(.44,.295,.20),(.112,.102,.091,.077),-.03,(.12,.36,.20)),
   finger((.105,.67,.035),(.41,.275,.195),(.106,.096,.087,.073),.07,(.24,.50,.28)),
   finger((.262,.58,.0),(.33,.20,.165),(.092,.082,.073,.062),.19,(.34,.56,.34))]
hand=D
for f in F:hand=join(hand,f,.055)
# Thumb: out to the side and slightly under.
def thumb():
    p=[np.array(v,float) for v in((-.20,.16,-.10),(-.42,.42,-.20),(-.545,.68,-.25),(-.585,.885,-.255))]
    f=cone(P,p[0],p[1],.150,.116);f=join(f,cone(P,p[1],p[2],.112,.099),.04);f=join(f,cone(P,p[2],p[3],.100,.079),.03)
    f=join(f,ball(P,p[2]+np.array([-.03,0,.045]),(.082,.095,.07)),.04)
    d=p[3]-p[2];d/=np.linalg.norm(d);u=np.array([-.62,0,.78]);u-=d*(u@d);u/=np.linalg.norm(u);x=np.cross(d,u)
    return plate(f,p[3]-d*.012+u*.064,x,d,u,.055)
hand=join(hand,thumb(),.075)
# Tendons over the back of the hand.
for x0,x1 in((-.06,-.235),(-.02,-.07),(.04,.10),(.09,.25)):
    hand=join(hand,cone(P,(x0,.10,.130),(x1,.60,.128),.022,.030),.055)
# Where it broke: a rough slanting face across the forearm.
rng=np.random.default_rng(4)
def noise(s):
    o=0
    for f,w in((3,1),(7,.5),(15,.27),(31,.14)):
        v=rng.normal(size=(6,3));v/=np.linalg.norm(v,axis=1)[:,None]
        for k in v:o=o+w*np.sin(P@k*f*s+rng.random()*6.3)/6
    return o
n=noise(1.6)
cut=(-.72+.16*n+.24*P[...,0]-.16*P[...,2])-P[...,1]
hand=-join(-hand,-cut,.012)
hand+=.0030*noise(2.6)                                    # hand-cut, not machined
# One finger lost its tip long ago.
hand=np.maximum(hand,(P@np.array([.32,.86,-.4])-(1.02+.05*n)))if False else hand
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
bpy.ops.wm.read_factory_settings(use_empty=True)
me=bpy.data.meshes.new('Hand');me.from_pydata(V.tolist(),[],Q.tolist());me.update()
ob=bpy.data.objects.new('Hand',me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
m=ob.modifiers.new('s','CORRECTIVE_SMOOTH') if False else ob.modifiers.new('s','SMOOTH');m.factor=.35;m.iterations=2
m=ob.modifiers.new('d','DECIMATE');m.ratio=.42
for x in list(ob.modifiers):bpy.ops.object.modifier_apply(modifier=x.name)
for p in ob.data.polygons:p.use_smooth=True
print('HAND',len(ob.data.vertices),len(ob.data.polygons),[round(x,2) for x in ob.dimensions])
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_materials='NONE',export_texcoords=False)
if look:
    sc=bpy.context.scene;sc.render.engine='BLENDER_WORKBENCH';sc.display.shading.show_cavity=True;sc.render.resolution_x=sc.render.resolution_y=640
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=2.6
    for i,d in enumerate([(0,0,1),(0,0,-1),(-1,.2,.25),(.5,1,.35),(-.6,-.5,-.7),(.4,-1,.5)]):
        d=Vector(d).normalized();cam.location=Vector((0,.35,-.1))+d*6;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'{look}-{i}.png';bpy.ops.render.render(write_still=True)
