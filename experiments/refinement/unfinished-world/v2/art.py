# Tileable pulp texture, long fibres, laid lines and a graphite tooth.
N=1024
gen=np.random.default_rng(9126)
yy,xx=np.mgrid[0:N,0:N]
def noise(scale,stretch):
    a=gen.normal(size=(N,N))
    f=np.fft.fftfreq(N)
    q=np.fft.ifft2(np.fft.fft2(a)*np.exp(-scale**2*(f[:,None]**2+f[None,:]**2*stretch**2))).real
    return q/q.std()
grain=noise(3,1)
pulp=noise(19,1.2)
fibre=noise(3,8)
t=np.zeros((N,N))
for j in range(11500):
    a=R(-pi,pi)
    x,y=R(0,N),R(0,N)
    l=R(3,24)
    z=np.arange(int(l))
    t[(y+z*sin(a)).astype(int)%N,(x+z*cos(a)+.012*z*z).astype(int)%N]=R(-1,1)
v=grain*.05+pulp*.023+fibre*.021+t*.15+.013*cos(0)*np.cos(yy*tau/16)
def texture(name,array,color=False):
    im=bpy.data.images.new(name,N,N,alpha=False)
    if not color:im.colorspace_settings.name='Non-Color'
    im.pixels.foreach_set(np.dstack([np.clip(array,.001,1),np.ones_like(v)]).astype('f').ravel())
    im.file_format='PNG'
    im.filepath_raw=str(d/(name+'.png'))
    im.save()
    return d/(name+'.png')
base=texture('Rag diffuse',np.stack([.88+v,.802+v,.63+v],-1),True)
rough=texture('Pulp roughness',np.stack([.82+v*1.7]*3,-1))
dy,dx=np.gradient(v)
relief=texture('Tooth normal',np.stack([.5-dx*2,.5-dy*2,1-dx*dx-dy*dy],-1))
ink=bpy.data.materials['Drawing ink']
lead=bpy.data.materials['Soft pencil']
red=bpy.data.materials['Margin red']
for m in list(bpy.data.materials):
    if not m.use_nodes:continue
    sizes[m.name]=6
    if 'Ivory' in m.name:link(m,base)
    if m.name.startswith(('Kraft','Ivory','Paper','Graphite','Cedar','Soft','White')):
        link(m,relief,'normal',.82)
        link(m,rough,'roughness')
# Etch the shadow planes of solid card stock. Skip every roadway.
for o in meshes:
    if not o.name.startswith(('Bank ','Cathedral','Minute hand','Unbuilt','Pencil ','Paper cliff')):continue
    k=Kit()
    for f in o.data.polygons:
        if f.area<48 or abs(f.normal.z)>.64 or len(f.vertices)!=4:continue
        pts=[o.matrix_world@o.data.vertices[i].co for i in f.vertices]
        if min(v.z for v in pts)>110:continue
        a,b,c,e=pts
        n=(o.matrix_world.to_3x3()@f.normal).normalized()
        for j in range(min(40,int(math.sqrt(f.area)*.8))):
            u=R(.015,.89)
            def sample(x,y):return a.lerp(b,x).lerp(e.lerp(c,x),y)+n*.046
            p=sample(u,.05)
            q=sample(u+.094,R(.31,.97))
            w=(q-p).cross(n).normalized()*R(.018,.061)
            k.face([p-w,p+w,q+w*.36,q-w*.36],lead)
    if k.pts:k.finish('Crosshatch '+o.name)
# New incomplete tracery around the cathedral. Each spoke draws in index order.
for j,(x,y,h) in enumerate([(-180,49,62),(-212,-6,62),(-147,-6,62),(-150,38,62),(29,146,53)]):
    k=Kit()
    for i in range(4):
        v=V((cos(i*pi*.5),sin(i*pi*.5),0))
        u=V((-v.y,v.x,0))
        z=V((0,0,1))
        def node(t,r):return v*10.56+u*cos(t)*r+z*sin(t)*r
        for a in range(48):
            t=a*tau/48
            for r in (3.92,5.1,5.38):k.pole(node(t,r),node(t+tau/48,r),.067,.068,ink,3)
            if a%4==0:k.pole(node(t,.15),node(t,5.1),.135,.042,red,4)
        for b in [-1,1]:
            for a in range(7):
                p=v*10.56+u*(b*(2+a*.61))
                k.pole(p-z*23,p-z*7,.065,.049,lead,3)
    k.finish('Tracing rose %02d'%j,(x,y,h))
# Folded signature sheets orbit above the drafting table.
for j,(x,y,z) in enumerate([(-34,-203,34),(42,-121,46),(-93,-98,49),(-171,28,112),(-260,80,77),(130,-102,82)]):
    k=Kit()
    for i in range(12):
        p=V((R(-22,22),R(-19,19),R(-9,9)))
        a=R(0,tau);u=V((cos(a),sin(a),R(-.4,.4)));w=V((-u.y,u.x,R(-.32,.32)))
        for b in [-1,1]:
            tip=p+u*6
            flap=p+w*b*3+V((0,0,1.5))
            k.face([p-u,tip,flap],bpy.data.materials['White • cut ends'])
            k.pole(tip,flap,.037,.045,ink,3)
            k.pole(p-u,flap,.033,.035,ink,3)
    move(k.finish('Draft flight %02d'%j,(x,y,z)),(R(-4,4),3,R(1,4)))
