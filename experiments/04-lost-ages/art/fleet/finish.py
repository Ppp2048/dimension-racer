"""Tiled automotive surface detail and common analytic surfacing in Blender metres."""
def relief(material,kind):
    # Tangent-space normal tiles. Wrap derivatives so borders stay continuous.
    n=256
    rng=np.random.default_rng(389)
    y,x=np.indices((n,n))
    f=rng.normal(0,.11,(n,n))
    if kind=='twill':
        along=np.where((x//4-y//4)%4<2,x,y)
        f=np.sin((along%4+.5)*pi/4)*.112+f*.09
    elif kind=='grain' or kind=='perforated':
        for i in range(3):
            f=sum(np.roll(f,j,axis=k) for k in (0,1) for j in (-1,0,1))/5
        if kind=='perforated':
            d=((x+8*(y//16%2))%16-8)**2+(y%16-8)**2
            f-=1.25*np.exp(-d/8)
    elif kind in ('ceramic disc','steel disc'):
        radius=np.hypot(x-n/2,y-n/2)
        f=f*(.36 if kind=='ceramic disc' else .105)+.021*np.cos(radius*2.37)
    else:f*=.034
    norm=np.stack([np.roll(f,1,axis=ax)-np.roll(f,-1,axis=ax) for ax in (1,0)]+[np.ones_like(f)],axis=-1)
    norm=norm/np.linalg.norm(norm,axis=2,keepdims=True)*.5+.5
    rgba=np.dstack((norm,np.ones_like(f)))
    im=bpy.data.images.new('Relief '+kind,n,n,alpha=False)
    im.colorspace_settings.name='Non-Color'
    im.pixels.foreach_set(rgba.astype('float32').flatten());im.pack()
    tree=material.node_tree
    tex=tree.nodes.new('ShaderNodeTexImage');tex.image=im
    normal=tree.nodes.new('ShaderNodeNormalMap')
    tree.links.new(tex.outputs['Color'],normal.inputs['Color'])
    tree.links.new(normal.outputs['Normal'],tree.nodes.get('Principled BSDF').inputs['Normal'])
def finish_body():
    # Continuous crown and eased section changes. Warp adjacent trim, glass
    # and reflectors together with the skin. Leave suspension and cabin local.
    crown,shoulder,flute={
        'carbon':(.028,.017,.018),'fastback':(.014,.007,.009),
        'daytona':(.022,.024,.031),'aventador':(.016,.012,.02),
        'amg':(.032,.019,.022),'hybrid':(.017,.008,.01),
        'nocturne':(.025,.019,.024),'zonda':(.01,.01,.01)
    }[name]
    for (par,m,_,__),(points,faces) in batches.items():
        if par!=hull or not points:continue
        a=np.array(points,dtype=float)
        x,y,z=a.T
        u=np.abs(x)/W
        def ease(t):
            v=np.clip(t,0,1)
            return v*v*(3-2*v)
        def gauss(t):return np.exp(-t*t)
        bow=gauss((y-base)/.75)
        rim=gauss((np.abs(y)-base)/.54)
        hood=crown*bow*np.maximum(0,1-u*u)**2
        hip=shoulder*rim*gauss((u-.77)/.19)
        z+=(hood+hip)*ease((z-.36)/.31)*ease((H-z)/.25)
        wall=ease((u-.54)/.33)*gauss(y/.83)
        x+=np.sign(x)*wall*flute*(.45*gauss((z-belt+.06)/.09)-gauss((z-.49*belt)/.2))
        y+=np.sign(y)*ease((np.abs(y)-L+.45)/.48)*(.046-.108*u*u)*ease((z-.12)/.32)
        points[:]=a.tolist()
