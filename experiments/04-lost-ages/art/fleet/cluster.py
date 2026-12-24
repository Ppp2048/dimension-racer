"""Original, static instrument artwork for interior inspection. No driving telemetry."""
def screen(label,loc,size,kind):
    x,y,h=loc;w,t=size
    box(black,loc,(w+.014,.024,t+.014),.007)
    n=384
    yy,xx=np.mgrid[-1:1:complex(n),-1:1:complex(n)]
    col=np.empty((n,n,4),'f')
    col[:]=(.046,.076,.098,1.)
    def fill(mask,c):col[mask,:3]=c
    def rect(a,b,r,s,c):fill((np.abs(xx-a)<r)&(np.abs(yy-b)<s),c)
    white=(.972,.973,.902);amber=(1,.665,.067);aqua=(.17,.78,1);hot=(1,.154,.056)
    pale=(.34,.42,.46);dim=(.118,.152,.164);green=(.19,.86,.43)
    def digit(x,y,size,n,c):
        segs=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abfgcd'][n]
        for key,i,j in [('a',0,1),('b',.52,.5),('c',.52,-.5),('d',0,-1),('e',-.52,-.5),('f',-.52,.5),('g',0,0)]:
            if key in segs:rect(x+i*size*t/w,y+j*size,(.085 if i else .44)*size*t/w,(.44 if i else .085)*size,c)
    if kind in ('stack','portrait','nav'):
        rect(0,.84,.98,.095,dim)
        for i in range(6):rect(-.8+i*.32,.84,.096,.014,white)
        if kind=='portrait':
            for j in range(3):
                for i in range(3):
                    a=-.635+i*.635;b=.50-.405*j
                    rect(a,b,.267,.178,dim)
                    rr=np.hypot((xx-a)*w/t,yy-b-.04)
                    fill((rr<.066)&(rr>.055),[amber,aqua,pale,white][(i+j)%4])
                    rect(a,b-.095,.13,.009,white)
        else:
            for i in range(4):
                a=-.72+.48*i
                rect(a,.018,.213,.59,(.165,.2,.242) if i else (.24,.079,.072))
                for j in range(7):
                    rect(a-.147+j*.049,.004,.013,.046+.175*abs(cos(i*j)),[hot,amber,aqua,white][i])
                rect(a,-.423,.125,.022,white)
        for i in range(8):rect(-.86+.245*i,-.82,.051,.028,amber if i==2 else white)
    elif kind=='race':
        for i in range(24):rect(-.89+i*.076,.813,.025,.083,green if i<10 else amber if i<17 else hot)
        for i in [-.645,.645]:
            for j in range(3):
                b=.423-.53*j
                rect(i,b,.295,.232,dim);rect(i,b+.166,.257,.02,[aqua,amber,white][j])
                for a,num in enumerate([9-j,3+j,0]):digit(i+(a-1)*.102,b-.033,.133,num,white)
        digit(0,-.081,.524,0,green)
    else:
        rad=np.hypot(xx*w/t,yy)
        theta=(np.arctan2(xx*w/t,-yy)+pi)%(2*pi)-pi
        theta=np.arctan2(xx*w/t,yy)
        fill((rad<.95)&(rad>.76),amber if name=='daytona' else dim)
        fill((rad<.886)&(rad>.839)&(theta>1.24),hot)
        fill((rad<.739)&(rad>.721),white)
        for j in range(51):
            a=-2.35+4.7*j/50
            fill((np.abs(theta-a)<.014)&(rad<.93)&(rad>(.76 if j%5==0 else .844)),(.07,.06,.03) if name=='daytona' else white)
        fill((abs(theta+1.9)<.035)&(rad>.24)&(rad<.886),hot)
        digit(0,.024,.283,0,white)
        rect(0,-.424,.117,.019,aqua)
        for k in [-1,1]:
            for j in range(6):rect(k*.741,.51-.19*j,.16-.01*j,.026,white if not j else pale)
            rect(k*.74,-.695,.18,.052,hot if k<0 else green)
    im=bpy.data.images.new(label,n,n)
    im.pixels.foreach_set(col.ravel());im.pack()
    m=mat(label,'#101114',0,.23)
    nt=m.node_tree
    tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im
    bs=nt.nodes.get('Principled BSDF')
    for key in ['Emission Color','Base Color']:nt.links.new(tex.outputs[0],bs.inputs[key])
    bs.inputs['Emission Strength'].default_value=.79
    coords=[xyz((x+i*w/2,y+.0124,h+j*t/2)) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    geo=bpy.data.meshes.new(label);geo.from_pydata(coords,[],[(0,1,2,3)])
    uv=geo.uv_layers.new()
    for j,ab in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[j].uv=ab
    geo.materials.append(m)
    ob=bpy.data.objects.new('Cockpit • '+label,geo);ob.parent=parent
    bpy.context.collection.objects.link(ob)
