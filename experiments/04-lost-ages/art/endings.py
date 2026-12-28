"""Chapter six, the three rooms at the end of the road. They are built from the hospital room of chapter four
(room.py): the same hands, blanket, page and machine, seen at another hour.
  blender -b --python endings.py -- PLATES_DIR OUT_DIR morning|night|kitchen look|film [frames] [samples] [percent]"""
import bpy,sys,math,os
import numpy as np
from mathutils import Vector,Matrix
args=sys.argv[sys.argv.index('--')+1:];plates,out,which,mode=args[:4]
want=[int(x) for x in args[4].split(',')] if len(args)>4 else [0];samples=int(args[5]) if len(args)>5 else 40;percent=int(args[6]) if len(args)>6 else 40
sys.argv=['x','--',plates,out,mode,','.join(map(str,want)),str(samples),str(percent)]
room=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'room.py')).read()
def part(a,b):exec(compare(room[room.index(a) if a else 0:room.index(b)]),globals())
compare=lambda s:compile(s,'room.py','exec')
def smooth(a,b,x):t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)
def look(at,to,up=(0,0,1)):
    z=(Vector(at)-Vector(to)).normalized();x=Vector(up).cross(z).normalized();y=z.cross(x)
    return Matrix.Translation(at)@Matrix((x,y,z)).transposed().to_4x4()
def frame(x,y,z,at,k=1.):
    """x, y, z are where a hand's own right, fingers and back point."""
    m=Matrix(np.stack([np.array(v,float)*k for v in(x,y,z)],1).tolist()).to_4x4();return Matrix.Translation(at)@m
mirror=Matrix.Diagonal((-1,1,1,1))
FPS=24
# An open child's hand, palm down, resting.
REST=([([(-.25,.64,.045),(-.300,.985,.005),(-.315,1.165,-.050),(-.320,1.300,-.115)],(.110,.101,.092,.080)),
       ([(-.07,.67,.055),(-.088,1.055,.010),(-.095,1.270,-.050),(-.095,1.420,-.125)],(.112,.102,.093,.082)),
       ([(.10,.64,.03),(.125,1.000,-.020),(.140,1.200,-.085),(.145,1.335,-.160)],(.107,.097,.089,.078)),
       ([(.25,.56,.0),(.315,.815,-.050),(.345,.965,-.110),(.360,1.070,-.170)],(.095,.085,.077,.068))],
      ([(-.19,.17,-.10),(-.405,.43,-.150),(-.500,.67,-.170),(-.525,.850,-.180)],(.145,.114,.103,.088)))
def mix(a,b,k):return tuple((1-k)*p+k*q for p,q in zip(a,b))
def grown(s):
    """The big hand round the small one. 0 lies loosely, 1 has squeezed."""
    fs=[]
    for x,n,r in((-.255,1.00,(.108,.098,.090,.078)),(-.075,1.07,(.112,.102,.093,.081)),(.105,1.00,(.106,.096,.089,.077)),(.262,.86,(.092,.083,.075,.066))):
        y0={-.255:.66,-.075:.70,.105:.67,.262:.58}[x];o=x*.22
        loose=[(x,y0,.04),(x+o,y0+.345*n,-.150),(x+o*1.2,y0+.315*n,-.500),(x+o,y0+.090*n,-.655)]
        tight=[(x,y0,.04),(x+o,y0+.320*n,-.180),(x+o*1.1,y0+.215*n,-.500),(x+o*.8,y0-.050*n,-.545)]
        fs.append(([mix(p,q,s) for p,q in zip(loose,tight)],r))
    lt=[(-.20,.16,-.10),(-.46,.33,-.255),(-.560,.50,-.450),(-.500,.66,-.610)];tt=[(-.20,.16,-.10),(-.44,.33,-.265),(-.500,.48,-.465),(-.375,.60,-.585)]
    return fs,([mix(p,q,s) for p,q in zip(lt,tt)],(.150,.116,.101,.083))
def wrist(parent,mat_,y0=-.27):
    V=[];F=[]
    for i in range(64):
        an=i/64*6.2832;r=1.0+.012*math.sin(an*3)
        for yy in(-.075,.075):V.append((math.cos(an)*.207*r+.003,y0+yy+.02*math.sin(an),math.sin(an)*.200*r+.018))
    F=[(2*i,2*((i+1)%64),2*((i+1)%64)+1,2*i+1) for i in range(64)];o=shape('Band',V,F,mat_);o.parent=parent;s=o.modifiers.new('t','SOLIDIFY');s.thickness=.010
def knitted():
    m,t,b=mat('Wool',(.56,.43,.25),.95,Sheen_Weight=.6);co=node(t,'ShaderNodeTexCoord');n1=node(t,'ShaderNodeTexNoise');n1.inputs['Scale'].default_value=55;n1.inputs['Detail'].default_value=6;t.links.new(co.outputs['Object'],n1.inputs['Vector']);bump(t,b,n1.outputs['Fac'],.25,.012);return m
def sleeve(parent,wool,long=1.75,folds=1.):
    V=[];F=[];rows,seg=90,120
    for j in range(rows):
        s=j/(rows-1);y=-.10-long*s;cuff=max(0,1-s/.16);r0=.255+.075*min(1,s*4)+.012*folds*math.sin(s*23)*(1-cuff)+.016*folds*math.sin(s*61+1)*(1-cuff)
        for i in range(seg):
            an=i/seg*6.2832;rib=(.014*math.cos(an*30))*cuff+(.006*math.cos(an*46+(j%2)*3.1))*(1-cuff);r1=r0+rib-.02*cuff;V.append((math.cos(an)*r1+.004,y,math.sin(an)*r1*.93+.022))
    for j in range(rows-1):
        for i in range(seg):F.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    o=shape('Sleeve',V,F,wool);o.parent=parent;s=o.modifiers.new('t','SOLIDIFY');s.thickness=.03;return o
def arm(pts,wool,first,bend=.5):
    """One sleeve, knitted in one piece from the cuff to the shoulder, with its folds where the elbow is."""
    P=[np.array(p,float) for p in pts];P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]];path=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,40,endpoint=False):
            a,b,c,d=P[i-1:i+3];path.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    path=np.array(path);run=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];n=int(run[-1]/.022);at=np.linspace(0,run[-1],n);path=np.stack([np.interp(at,run,path[:,i]) for i in range(3)],1)
    tan=np.gradient(path,axis=0);tan/=np.linalg.norm(tan,axis=1)[:,None];turn=np.linalg.norm(np.gradient(tan,axis=0),axis=1);u=unit(np.array(first,float)-tan[0]*(np.array(first,float)@tan[0]));V=[];F=[];seg=150
    fold=np.exp(-((at-bend)/.55)**2)
    for j in range(n):
        u=unit(u-tan[j]*(u@tan[j]));w=np.cross(tan[j],u);s_=at[j];cuff=max(0,1-s_/.26);r0=.222+.062*min(1,s_*1.4)+.03*min(1,s_/4)
        for i in range(seg):
            an=i/seg*6.2832;rr=r0+(.013*math.cos(an*30))*cuff+(1-cuff)*(.0045*math.cos(an*50+(j%2)*3.14)+fold[j]*(.022*math.sin(s_*13+1.3*math.sin(an+1))+.010*math.sin(s_*27+an*2))+.007*math.sin(s_*5+an*3))
            V.append(path[j]+(u*math.cos(an)+w*math.sin(an)*.94)*rr)
    for j in range(n-1):
        for i in range(seg):F.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    o=shape('Arm',V,F,wool);m_=o.modifiers.new('t','SOLIDIFY');m_.thickness=.03;return o
def monitor_line(img,f,bpm,x0,x1,y0,y1):
    """The machine draws the pulse itself: a sweep, leaving a line behind it."""
    if not hasattr(monitor_line,'base'):monitor_line.base=np.array(img.pixels[:],np.float32).reshape(img.size[1],img.size[0],4)
    a=monitor_line.base.copy();h,w=a.shape[:2];X0,X1,Y=int(x0*w),int(x1*w),(y0+y1)/2*h;A=(y1-y0)*.42*h;period=60/bpm;sweep=3.6;now=f/FPS+6
    wave=lambda p:.10*math.exp(-((p-.16)/.030)**2)-.14*math.exp(-((p-.265)/.010)**2)+1.0*math.exp(-((p-.29)/.011)**2)-.24*math.exp(-((p-.318)/.012)**2)+.20*math.exp(-((p-.50)/.050)**2)
    last=None
    for x in range(X0,X1):
        u=(x-X0)/(X1-X0)*sweep;head=now%sweep;age=(head-u)%sweep
        if age>sweep*.93:last=None;continue
        y=Y+A*(wave(((now-age)%period)/period)-.15);lo,hi=(min(y,last),max(y,last)) if last is not None else (y,y);last=y
        a[max(0,int(lo)-2):int(hi)+3,x,:3]=np.array((.20,1.,.55))*(1-.55*age/sweep)
    img.pixels.foreach_set(a.ravel());img.update()
def finish(shot,exposure,last,contrast='AgX - Medium High Contrast'):
    sc.render.resolution_x,sc.render.resolution_y=1600,900;sc.render.resolution_percentage=percent;sc.render.fps=FPS
    sc.render.engine='CYCLES';pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
    for d0 in pr.devices:d0.use=d0.type=='METAL'
    cy=sc.cycles;cy.device='GPU';cy.samples=samples;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;cy.max_bounces=5;cy.transparent_max_bounces=6;cy.sample_clamp_indirect=4
    sc.render.use_persistent_data=True;sc.view_settings.view_transform='AgX';sc.view_settings.look=contrast;sc.view_settings.exposure=exposure
    for f in (want if mode=='look' else range(want[0],min(last,want[-1])+1)):
        path=f'{out}/{f:04d}.png'
        if mode=='film' and os.path.exists(path):continue
        shot(f);sc.render.filepath=path;bpy.ops.render.render(write_still=True)
    print('DONE')
def camera(fov,fstop):
    c=D.objects.new('Cam',D.cameras.new('Cam'));link(c);sc.camera=c;c.data.sensor_fit='VERTICAL';c.data.angle=math.radians(fov);c.data.dof.use_dof=True;c.data.dof.aperture_fstop=fstop;return c
def area(name,at,to,size,power,color,square=None):
    l=D.lights.new(name,'AREA');l.shape='RECTANGLE' if square else 'DISK';l.size=size;l.energy=power;l.color=color
    if square:l.size_y=square
    o=link(D.objects.new(name,l));o.location=at;o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler();return o
def sunny(power,color,d,angle):
    l=D.lights.new('Sun','SUN');l.energy=power;l.angle=angle;l.color=color;o=link(D.objects.new('Sun',l));o.rotation_euler=Vector(d).normalized().to_track_quat('-Z','Y').to_euler();return o
def sky(color,power):
    w=D.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(*color,1);b.inputs[1].default_value=power

# ================================================================ morning: what you see when you open your eyes
def morning():
    global out
    part('','# --- the big hand');part('def tube(','grey,_,_=mat(')
    globals()['dark'],_,_=mat('Rubber',(.035,.037,.042),.5);globals()['band'],_,_=mat('Band',(.86,.87,.86),.40)
    part('# --- the machine','# --- things a child leaves')
    for n in('Old1','Old2','Old3'):D.objects[n].location.y+=.9
    page=D.objects['Page'];page.location=(.05,.95,.052);page.rotation_euler=(0,0,.06);page.scale=(.74,.74,1)
    D.objects['Old1'].location=(-4.6,2.5,.012);D.objects['Old2'].location=(4.7,2.7,.02);D.objects['Old3'].hide_render=True
    N=.0115 if percent>60 else .020;box=((-.80,.60),(-1.9,1.35),(-.82,.36))
    skinA=skin('SkinA',(.375,.205,.125),(.255,.105,.065),1)
    skinB=skin('SkinB',(.430,.245,.155),(.330,.135,.085),0);wool=knitted()
    # With the sun behind the hands, light that goes through a finger turns it into a lamp.
    for m_ in(skinA,skinB):m_.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=0
    # The right hand of whoever is looking: forearm from below, palm up, thumb outwards.
    a=unit((.40,.91,.10));n=np.array([0,0,-1.]);n=unit(n-a*(n@a));x=np.cross(a,n);K=1.22
    R=frame(x,a,n,(2.02,-1.02,.40),K)
    # The child's left hand, laid across it from the other side.
    c=unit((.93,-.33,-.12));up=np.array([0,0,1.]);up=unit(up-c*(up@c));cx=np.cross(c,up);k=.86
    palm=R@Vector((.02,.575,-.165));small_at=np.array(palm)+up*(.165*k)-c*(.40*k)
    # It is a left hand: the sculpted one, turned over in the mirror.
    L=frame(cx,c,up,small_at,k)@mirror
    steps={}
    def big(s):
        q=round(s*10)/10
        if q not in steps:
            o=hand('Big%.1f'%q,grown(q),box,N,1,skinA);o.hide_render=True;steps[q]=o.data
        return steps[q]
    arms=[]
    for side in(1,-1):
        flip=Matrix.Identity(4) if side>0 else mirror
        r=link(D.objects.new('Rig%d'%side,None));r.matrix_world=flip@R
        b=link(D.objects.new('Big%d'%side,big(0)),r);b.modifiers.new('s','SMOOTH').iterations=2;b.modifiers['s'].factor=.4
        if side>0:wrist(r,band)
        h=link(D.objects.new('Hold%d'%side,None));h.matrix_world=flip@L
        q=hand('Small%d'%side,REST,((-.80,.60),(-1.2,1.60),(-.42,.36)),N,0,skinB) if side>0 else link(D.objects.new('SmallL',D.objects['Small1'].data))
        if side<0:q.modifiers.new('s','SMOOTH').iterations=2
        q.parent=h
        W_=lambda *v:np.array(flip@L@Vector(v));e2=W_(0,-3.3,.12)
        sl=arm([W_(.004,-.10,.02),W_(.0,-.70,.02),W_(0,-1.60,.05),e2,W_(0,-5.2,.2),W_(0,-7.4,.3)],wool,W_(1,0,0)-W_(0,0,0),2.2)
        arms.append((side,b,r,h,flip,sl))
    # The pencil has been put down.
    wood,_,_=mat('W',(.55,.36,.20),.75);paint,_,_=mat('P',(.022,.022,.026),.30)
    tube('Pencil',[(.55,.62,.115),(.95,.80,.115),(1.38,.99,.115)],.046,paint,None,2);tube('Point',[(.42,.56,.105),(.55,.62,.113)],.022,wood,None,2)
    # A wall, and in it the window the gate turned into.
    wall_,_,_=mat('Plaster',(.70,.72,.68),.9)
    for nme,sz,at_ in(('a',(26,.3,44),(-13.7,17.5,6)),('b',(26,.3,44),(24.9,17.5,6)),('c',(14,.3,14),(5.6,17.5,22.9)),('d',(14,.3,10),(5.6,17.5,-9))):block('Wall'+nme,sz,wall_,None,.001,at_)
    glow=D.materials.new('Morning');glow.use_nodes=True;t=glow.node_tree;t.nodes.clear();o_=node(t,'ShaderNodeOutputMaterial');e_=node(t,'ShaderNodeEmission');co=node(t,'ShaderNodeTexCoord');g_=node(t,'ShaderNodeSeparateXYZ');r_=node(t,'ShaderNodeValToRGB')
    t.links.new(co.outputs['Generated'],g_.inputs[0]);t.links.new(g_.outputs['Z'],r_.inputs[0]);r_.color_ramp.elements[0].color=(.80,.86,.62,1);r_.color_ramp.elements[1].color=(1,.90,.72,1);t.links.new(r_.outputs[0],e_.inputs[0]);e_.inputs[1].default_value=6.5;t.links.new(e_.outputs[0],o_.inputs[0])
    white,_,_=mat('Frame',(.86,.86,.82),.5)
    pane_=block('Pane',(12.4,.08,20),glow,None,.001,(5.6,17.6,5.9));pane_.visible_shadow=False
    for x_ in(-.8,2.4,5.6,8.8,12.0):block('Bar%.1f'%x_,(.32,.3,20),white,None,.04,(x_,17.0,5.9))
    for z_ in(-3.8,2.2,8.6,15.8):block('Rail%.1f'%z_,(13.2,.3,.36),white,None,.04,(5.6,16.98,z_))
    sky((.74,.80,1.0),.20);sunny(8.0,(1,.80,.58),(-.40,-.90,-.44),.045);area('Window',(5.6,15.5,8.6),(0,0,0),12,1500,(1,.86,.66),13);area('Room',(-5,-7,8),(0,0,0),8,150,(.80,.88,1))
    cam_=camera(31,.42)
    # Two pictures, one for each hand: close enough that it is only the hands, and the room is what is behind them.
    held=[(Vector((-2.02,-3.55,2.75)),Vector((-1.92,.12,.42))),(Vector((2.02,-3.55,2.75)),Vector((1.92,.12,.42)))]
    img=next(i for i in D.images if i.filepath.endswith('monitor.png'));mon=D.objects['Monitor'];mon.location=(-2.75,2.95,.10);mon.rotation_mode='QUATERNION';mon.rotation_quaternion=look((-2.0,-5,3.6),mon.location).to_quaternion();mon.scale=(.62,.62,.62)
    CUT=68
    beat=lambda f,a:smooth(a,a+8,f)*(1-smooth(a+17,a+31,f))
    def shot(f):
        l,r=beat(f,40),beat(f,76)
        # And then she holds on, with both.
        back=smooth(112,122,f)
        for side,b,rig,h,flip,sl in arms:
            sl.hide_render=(side>0)==(f<CUT)
            s=.60+.40*(r if side>0 else l);b.data=big(s)
            h.matrix_world=Matrix.Translation((0,0,-.012*s-.010*back))@flip@L
        eye,to=held[0 if f<CUT else 1];u=f-(0 if f<CUT else CUT);k=u/100
        breath=Vector((.02*math.sin(u*.031),0,.022*math.sin(f/FPS*1.45)));eye=eye.lerp(to,.07*k)
        cam_.matrix_world=look(eye+breath,to+breath*.5);near=(eye-Vector((to.x,-.22,.55))).length
        cam_.data.dof.focus_distance=near+3.2*(1-smooth(4,28,f))
        monitor_line(img,f,64,.035,.72,.55,.93)
    finish(shot,.22,167,'AgX - Medium High Contrast')

# ================================================================ night: she sharpens it, and starts again
def night():
    part('','# ---------------------------------------------------------------- the camera')
    wool=D.objects['Sleeve'].data.materials[0];img=next(i for i in D.images if i.filepath.endswith('monitor.png'))
    ax=np.array(T0.to_3x3()@Vector(tuple(AX)));ax=unit(ax)
    # Both hands up off the page, the pencil going into the sharpener between them.
    lift=Matrix.Translation((.62,-.25,1.10));aim=unit((-.93,.10,-.34));turn=Vector(tuple(ax)).rotation_difference(Vector(tuple(aim))).to_matrix().to_4x4()
    tipw=T0@Vector(tuple(TIP));base=lift@Matrix.Translation(tipw)@turn@Matrix.Translation(-tipw);point=np.array(base@tipw)
    child.matrix_world=Matrix.Identity(4)
    # The other hand is the same one in a mirror, holding a block of steel.
    want_ax=unit((.90,.22,-.38));A=np.array(AX);upz=np.array([0,0,1.]);
    def basis(d,u):d=unit(d);u=unit(np.array(u,float)-d*(np.array(u,float)@d));return np.stack([d,u,np.cross(d,u)],1)
    ml=np.diag([-1.,1,1]);backv=unit(np.array([.15,.35,1.]))
    src=basis(ml@A,ml@np.array([0,0,1.]));dst=basis(want_ax,(-.1,.45,.9));Rm=dst@src.T@ml*K
    grip=ml*1@np.array(GRIP);at=point-np.array([.13,0,.02])-Rm@np.array(GRIP)
    M=np.eye(4);M[:3,:3]=Rm;M[:3,3]=at;left=link(D.objects.new('LeftHold',None));left.matrix_world=Matrix(M.tolist())
    q=link(D.objects.new('SmallL',D.objects['Small'].data),left);x=q.modifiers.new('s','SMOOTH');x.factor=.4;x.iterations=2;sleeve(left,wool)
    steel2,_,_=mat('Sharpener',(.62,.63,.66),.30,Metallic=1);blade,_,_=mat('Blade',(.80,.81,.83),.16,Metallic=1)
    dirq=Vector((0,1,0)).rotation_difference(Vector(tuple(-aim)))
    sh=link(D.objects.new('Sharp',None));sh.location=tuple(point-aim*.06);sh.rotation_mode='QUATERNION';sh.rotation_quaternion=dirq
    block('SharpBody',(.19,.30,.13),steel2,sh,.014);block('SharpBlade',(.15,.27,.018),blade,sh,.003,(0,.0,.074),Vector((0,1,0)).rotation_difference(Vector((.10,1,.04))))
    curl_,_,_=mat('Curl',(.62,.42,.25),.8)
    V=[];n=150
    for j in range(n):
        an=j/n*17;R0=.055+.0035*an;V+=[(math.cos(an)*R0,math.sin(an)*R0*.9-.012*an,.075+.006*an),(math.cos(an)*(R0+.045),math.sin(an)*(R0+.045)*.9-.012*an,.075+.006*an+.030)]
    curl=shape('Curl',V,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(n-1)],curl_);curl.parent=sh;curl.location=(.10,.0,.02);curl.rotation_euler=(.3,1.1,0);bd=curl.modifiers.new('b','BUILD')
    curl.modifiers.remove(bd);faces=n-1
    cam_=camera(36,.17);D.objects['Page'].location.z=.05
    def shot(f):
        t=f/107;u=f/FPS
        # Three turns, and a look at the point.
        cyc=(u*1.25)%1;tw=(smooth(0,.55,cyc)-smooth(.62,1,cyc))*1.15 if u<3.2 else 0;out_=smooth(3.2,3.75,u)
        T_=Matrix.Translation(Vector(tuple(-aim*.34*out_))+Vector((0,-.05*out_,.10*out_)))@Matrix.Translation(tuple(point))@Matrix.Rotation(tw-.45*(1-out_),4,Vector(tuple(aim)))@Matrix.Translation(tuple(-point))@base
        child.matrix_world=T_
        k=min(1,(u*1.25)/3.4);keep=int(faces*k)
        curl.scale=(1,1,1) if k>.02 else (0,0,0)
        curl.data.polygons.foreach_set('hide',[False]*faces)
        curl.data.materials[0]=curl_
        for i,v in enumerate(curl.data.vertices):
            j=min(i//2,keep);w=V[2*j+(i%2)];v.co=w
        curl.data.update()
        eye=Vector((.72-.10*t,-3.35+.12*t,3.30-.06*t));to=Vector((.10,.12,1.02));cam_.matrix_world=look(eye,to);cam_.data.dof.focus_distance=(eye-Vector(tuple(point))).length
        monitor_line(img,f,50,.035,.72,.55,.93)
    finish(shot,.30,107)

# ================================================================ months later
def kitchen():
    part('','# --- the page she is on');part('def tube(','grey,_,_=mat(');part('def turned(',"turned('Can'")
    steel,_,_=mat('Steel',(.74,.75,.77),.24,Metallic=1);white,t,b=mat('Enamel',(.80,.79,.73),.28,Coat_Weight=.5);rubber,_,_=mat('Rubber',(.02,.02,.022),.55)
    # A wooden table, its near edge under your hands.
    m,t,b=mat('Table',(.33,.17,.075),.34,Coat_Weight=.35,Coat_Roughness=.25);co=node(t,'ShaderNodeTexCoord');mp=node(t,'ShaderNodeMapping');mp.inputs['Scale'].default_value=(.09,1.5,1);w=node(t,'ShaderNodeTexNoise');w.inputs['Scale'].default_value=2.4;w.inputs['Detail'].default_value=9;w.inputs['Distortion'].default_value=1.6
    t.links.new(co.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],w.inputs['Vector']);r=node(t,'ShaderNodeValToRGB');r.color_ramp.elements[0].position=.34;r.color_ramp.elements[0].color=(.155,.070,.030,1);r.color_ramp.elements[1].position=.70;r.color_ramp.elements[1].color=(.40,.215,.10,1);t.links.new(w.outputs['Fac'],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Base Color']);bump(t,b,w.outputs['Fac'],.12,.02)
    block('Top',(17,9.5,.42),m,None,.07,(0,.6,-.21))
    for x_ in(-7.9,7.9):block('Leg%.0f'%x_,(.6,.6,7),m,None,.06,(x_,4.7,-3.9))
    # Walls: washed yellow above, tiles below.
    wall_,t,b=mat('Wall',(.78,.62,.34),.9);n_=node(t,'ShaderNodeTexNoise');n_.inputs['Scale'].default_value=3;n_.inputs['Detail'].default_value=8;bump(t,b,n_.outputs['Fac'],.12,.04)
    block('Back',(60,.4,40),wall_,None,.001,(0,17.4,12.5));floor,_,_=mat('Floor',(.30,.13,.085),.42);block('Floor',(60,60,.2),floor,None,.001,(0,8,-7.4))
    tile,t,b=mat('Tile',(.84,.85,.82),.18,Coat_Weight=.4);br=node(t,'ShaderNodeTexBrick');br.offset=0;br.inputs['Color1'].default_value=(.80,.83,.80,1);br.inputs['Color2'].default_value=(.74,.79,.77,1);br.inputs['Mortar'].default_value=(.34,.33,.30,1);br.inputs['Scale'].default_value=1;br.inputs['Mortar Size'].default_value=.02;br.inputs['Brick Width'].default_value=1.3;br.inputs['Row Height'].default_value=1.3
    co=node(t,'ShaderNodeTexCoord');sw=node(t,'ShaderNodeSeparateXYZ');cb=node(t,'ShaderNodeCombineXYZ');t.links.new(co.outputs['Object'],sw.inputs[0]);t.links.new(sw.outputs[0],cb.inputs[0]);t.links.new(sw.outputs[2],cb.inputs[1]);t.links.new(cb.outputs[0],br.inputs['Vector']);t.links.new(br.outputs['Color'],b.inputs['Base Color'])
    block('Tiles',(13.2,.12,6.5),tile,None,.001,(-11.4,17.12,4.2))
    counter,_,_=mat('Granite',(.055,.055,.060),.22);block('Counter',(13.2,4.6,.35),counter,None,.05,(-11.4,14.8,.8));cup,_,_=mat('Cupboard',(.34,.42,.37),.5);block('Under',(13.0,4.2,7.6),cup,None,.05,(-11.4,15.0,-3.3))
    for i,(x_,r_,h_) in enumerate(((-7.0,.42,1.05),(-7.95,.42,1.05),(-9.4,.78,1.35),(-11.6,.95,1.0))):turned('Pot%d'%i,[(0,r_*.86),(.05,r_*.93),(h_*.9,r_),(h_,r_*1.05),(h_,r_*.98),(h_*.9,r_*.93),(.1,r_*.84)],steel,(x_,14.6,.98),(0,0,0))
    # The fridge.
    FX=.1;block('Fridge',(7.6,6.2,17.2),white,None,.38,(FX,14.4,1.4));block('Gap',(7.5,.05,.10),rubber,None,.01,(FX,11.285,6.25));block('Handle',(.26,.34,2.6),steel,None,.10,(FX-3.35,11.05,4.6));block('Handle2',(.26,.34,1.5),steel,None,.10,(FX-3.35,11.05,7.6))
    rng=np.random.default_rng(12);magc=[(.80,.08,.05),(.05,.30,.62),(.90,.56,.04),(.07,.42,.20)];mags=[mat('Mag%d'%i,c_,.35)[0] for i,c_ in enumerate(magc)]
    k=0;order=np.random.default_rng(5).permutation(30)
    for j in range(6):
        for i in range(5):
            w_,h_=1.30,.96;x_=FX-2.62+i*1.40+rng.normal()*.045;z_=7.95-j*1.13+rng.normal()*.04-(.30 if j>=2 else 0)+.55;an=rng.normal()*.06
            me,t,b=mat('Draw%d'%k,(.9,.9,.86),.92);im=node(t,'ShaderNodeTexImage');im.image=D.images.load(f'{plates}/draw-{order[k]:02d}.png');t.links.new(im.outputs[0],b.inputs['Base Color'])
            V=[];uv=[];nx,ny=12,8
            for q in range(ny+1):
                for p in range(nx+1):
                    u,v=p/nx,q/ny;V.append(((u-.5)*w_,-.012-.10*(1-v)**3*(.4+.6*rng.random()*.2+.4*abs(u-.5)),(v-.5)*h_));uv.append((u,v))
            F=[(q*(nx+1)+p,q*(nx+1)+p+1,(q+1)*(nx+1)+p+1,(q+1)*(nx+1)+p) for q in range(ny) for p in range(nx)];o=shape('Draw%d'%k,V,F,me);l=o.data.uv_layers.new(name='uv')
            for po in o.data.polygons:
                for li,vi in zip(po.loop_indices,po.vertices):l.data[li].uv=uv[vi]
            o.location=(x_,11.27,z_);o.rotation_euler=(0,an,0)
            turned('Magnet%d'%k,[(0,.095),(.05,.095),(.065,.07)],mags[int(rng.integers(4))],(x_+rng.normal()*.1,11.24,z_+h_*.40),(math.pi/2,0,0),24);k+=1
    # The door, and the stick beside it.
    dr,t,b=mat('Door',(.20,.30,.27),.45);block('Door',(6.4,.3,17),dr,None,.05,(10.0,17.1,1.2));fr,_,_=mat('DoorFrame',(.86,.83,.74),.5)
    for x_ in(6.5,13.5):block('Jamb%.0f'%x_,(.7,.6,18),fr,None,.05,(x_,17.0,1.5))
    turned('Knob',[(0,.10),(.3,.10),(.32,.24),(.55,.24),(.62,.12)],steel,(7.5,16.95,1.6),(math.pi/2,0,0))
    cane,_,_=mat('Cane',(.20,.085,.035),.30,Coat_Weight=.6);tube('Stick',[(5.55,14.6,-7.2),(5.62,15.4,-3),(5.70,16.2,.6),(5.74,16.42,1.55),(5.62,16.48,2.10),(5.25,16.44,2.22),(4.98,16.40,1.86)],.135,cane,None,8);turned('Tip',[(0,.19),(.45,.16)],rubber,(5.545,14.55,-7.28),(0,0,0),24)
    # Breakfast.
    orange,_,_=mat('Can',(.80,.22,.015),.22,Metallic=.65,Coat_Weight=.6);turned('Can',[(0,.24),(.06,.31),(.10,.33),(1.05,.33),(1.14,.28)],orange,(-3.6,3.3,0),(0,0,0));turned('CanTop',[(1.13,.285),(1.18,.285),(1.18,.265),(1.15,.255)],steel,(-3.6,3.3,0),(0,0,0))
    china,_,_=mat('China',(.86,.86,.83),.15,Coat_Weight=.5);turned('Cup',[(0,.24),(.03,.27),(.55,.40),(.60,.41),(.60,.375),(.12,.24)],china,(3.35,.9,0),(0,0,0));tea,_,_=mat('Tea',(.30,.13,.045),.08);turned('Tea',[(.44,.0),(.45,.355)],tea,(3.35,.9,0),(0,0,0));turned('Saucer',[(0,.40),(.05,.72),(.07,.74),(.045,.40)],china,(3.35,.9,0),(0,0,0))
    # The key.
    key_=link(D.objects.new('Key',None));fob,_,_=mat('Fob',(.018,.018,.020),.38,Coat_Weight=.4);soft,_,_=mat('Soft',(.05,.05,.055),.6);block('Fob',(.40,.72,.15),fob,key_,.07,(0,0,.085))
    for i in range(3):block('B%d'%i,(.22,.13,.03),soft,key_,.02,(0,.20-.18*i,.160))
    block('Neck',(.20,.14,.10),steel,key_,.02,(0,.42,.085));block('Shank',(.115,.62,.036),steel,key_,.008,(0,.78,.085));block('Cut',(.030,.50,.040),fob,key_,.004,(0,.78,.092))
    ring=[(math.cos(i/16*6.2832)*.16,-.52+math.sin(i/16*6.2832)*.16,.03) for i in range(17)];tube('Ring',ring,.014,steel,key_,6)
    # Something she made goes everywhere with it.
    tag,t,b=mat('Tag',(.9,.9,.86),.8);im=node(t,'ShaderNodeTexImage');im.image=D.images.load(f'{plates}/draw-00.png');t.links.new(im.outputs[0],b.inputs['Base Color'])
    o=shape('TagO',[(-.33,-.23,0),(.33,-.23,0),(.33,.23,0),(-.33,.23,0)],[(0,1,2,3)],tag,False);l=o.data.uv_layers.new(name='uv')
    for li,uvv in zip(o.data.polygons[0].loop_indices,((0,0),(1,0),(1,1),(0,1))):l.data[li].uv=uvv
    o.parent=key_;o.location=(.16,-.90,.03);o.rotation_euler=(0,0,.4);s=o.modifiers.new('t','SOLIDIFY');s.thickness=.02
    skinB=skin('SkinB',(.430,.245,.155),(.330,.135,.085),0);wool=knitted();N=.0115 if percent>60 else .020
    d=unit((.90,-.42,-.09));up=np.array([0,0,1.]);up=unit(up-d*(up@d));x=np.cross(d,up);k_=.86
    hold=link(D.objects.new('PushHold',None));q=hand('Push',REST,((-.80,.60),(-1.2,1.60),(-.42,.36)),N,0,skinB);q.parent=hold;sleeve(hold,wool,1.75,.45)
    tube('Fore',[(.004,-1.60,.022),(.0,-3.2,.05),(.0,-7.0,.30)],.30,wool,hold,12)
    sky((.66,.78,1.0),.20);sunny(5.2,(1,.74,.44),(.78,.40,-.46),.02);area('Side',(-14,2,9),(0,6,1),9,1500,(1,.88,.70),8);area('Front',(0,-7,9),(0,6,0),7,200,(.85,.92,1))
    # A window on the left, so the sun comes in a shape.
    blk,_,_=mat('Block',(.6,.5,.3),.9)
    cam_=camera(39,.30)
    def shot(f):
        push=smooth(34,62,f);go=max(0,(f-58)/44);slide=1-(1-min(1,go))**3
        p0=np.array((-3.05,2.55));p1=np.array((-1.55,1.95));p2=np.array((.42,1.05));p=p0+(p1-p0)*push+(p2-p1)*slide
        key_.location=(p[0],p[1],0);key_.rotation_euler=(0,0,-1.9+.35*push+2.25*slide)
        leave=smooth(66,96,f);at=np.array((*(p0+(p1-p0)*push),.19+.10*smooth(60,72,f)))-np.array(d)*2.6*leave;hold.matrix_world=frame(x,d,up,at-d*1.0*k_,k_)
        t=f/143;eye=Vector((.12+.10*t,-5.1+.35*t,3.0));to=Vector((.35,6.2,3.25)).lerp(Vector((.15,4.6,1.35)),smooth(26,84,f));cam_.matrix_world=look(eye,to)
        near=(eye-Vector((.0,.9,0))).length;far=(eye-Vector((0,11.2,4))).length;cam_.data.dof.focus_distance=far+(near-far)*smooth(40,72,f)
    finish(shot,-.25,143,'AgX - Medium High Contrast')
os.makedirs(out,exist_ok=True)
{'morning':morning,'night':night,'kitchen':kitchen}[which]()
