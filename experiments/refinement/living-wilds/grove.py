"""Additional hero vegetation, temple detailing and waterfall sprays. Uses only new meshes."""
import bpy, math
from mathutils import Vector
from math import cos,sin,pi,tau
def dress(scene,layout,rng):
    R=rng.uniform
    patch=bpy.data.collections.new('11 • Pilot vegetation and masonry')
    scene.collection.children.link(patch)
    mats=bpy.data.materials
    def new(name,col,rough=.78):
        m=mats.new(name)
        m.use_nodes=True
        m.diffuse_color=(*col,1)
        bs=m.node_tree.nodes['Principled BSDF']
        bs.inputs['Base Color'].default_value=m.diffuse_color
        bs.inputs['Roughness'].default_value=rough
        return m
    shades=[new('Pinna • '+str(i),c) for i,c in enumerate([(.014,.085,.034),(.063,.23,.045),(.16,.33,.035),(.31,.48,.084)])]
    grit=new('Moss on cornices',(.11,.17,.037))
    trim=new('Rain-dark stone',(.089,.085,.052))
    vine=new('Liana',(.075,.077,.018))
    class Cluster:
        def __init__(self):
            self.v=[];self.f=[];self.m=[];self.idx=[]
        def face(self,points,m):
            self.f.append(tuple(range(len(self.v),len(self.v)+len(points))))
            self.v.extend(points)
            if m not in self.m:self.m.append(m)
            self.idx.append(self.m.index(m))
        def trunk(self,a,b,r,q,m,n=5):
            a,b=Vector(a),Vector(b)
            axis=(b-a).normalized()
            u=axis.orthogonal().normalized()
            v=axis.cross(u)
            d=[u*cos(i*tau/n)+v*sin(i*tau/n) for i in range(n)]
            for i in range(n):self.face([a+r*d[i-1],a+r*d[i],b+q*d[i],b+q*d[i-1]],m)
        def block(self,x,y,z,w,d,h,m):
            cap=[Vector((x+a*w/2,y+b*d/2,z)) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
            low=[v-Vector((0,0,h)) for v in cap]
            self.face(cap,m)
            for j in range(4):self.face([low[j-1],low[j],cap[j],cap[j-1]],m)
        def blade(self,a,b,width,m):
            a,b=Vector(a),Vector(b)
            w=Vector((b.y-a.y,a.x-b.x,0)).normalized()*width
            mid=a.lerp(b,.45)
            ridge=mid+Vector((0,0,width*.66))
            self.face([a,mid+w,b,ridge],m)
            self.face([a,ridge,b,mid-w],m)
        def fern(self,x,y,z,k):
            for j in range(8):
                a=tau*j/8+R(-.4,.4)
                u=Vector((cos(a),sin(a),0));v=Vector((-sin(a),cos(a),0))
                w=Vector((0,0,1));p=Vector((x,y,z))
                s=k*R(.74,1.29)
                def pt(t):return p+s*(u*t+w*(1.68*t-1.37*t*t))
                for b in range(4):self.trunk(pt(b/4),pt((b+1)/4),.018*s,.011*s,shades[1],3)
                for i in range(1,8):
                    t=i/8
                    for side in [-1,1]:
                        self.blade(pt(t),pt(t+.15)+side*v*s*.19*sin(t*3.1),s*.043,shades[(j+i)%3+1])
        def finish(self,name,origin=(0,0,0)):
            mesh=bpy.data.meshes.new(name)
            mesh.from_pydata([Vector(v)-Vector(origin) for v in self.v],[],self.f)
            for m in self.m:mesh.materials.append(m)
            mesh.polygons.foreach_set('material_index',self.idx)
            mesh.update()
            o=bpy.data.objects.new(name,mesh)
            patch.objects.link(o)
            o.location=origin
            return o
    # Broken leaf silhouettes around giant crown instead of duplicating complete trees.
    p=Cluster()
    for o in list(scene.objects):
        if not (o.name=='World fig' or o.name.startswith('Elder ')):continue
        for f in o.data.polygons:
            if not o.data.materials[f.material_index].name.startswith('Canopy') or len(f.vertices)!=4:continue
            a=o.matrix_world@f.center
            if rng.random()>.24:continue
            s=o.scale.x
            for i in range(6):
                q=R(0,tau)
                b=a+Vector((cos(q)*s*R(2,7),sin(q)*s*R(2,7),R(-3,2)*s))
                for j in range(4):
                    h=q+j*1.55
                    p.blade(b,b+Vector((cos(h)*4.2*s,sin(h)*4.2*s,R(-2,1)*s)),s*1.02,rng.choice(shades[:3]))
    p.finish('Canopy • leaf fans')
    # Tangled, drooping creepers trace each root vault. No change to road surfaces.
    for name,t in [('Temple',.338),('Fern',.4),('Fig',.65),('Cloud',.76)]:
        p=Cluster()
        o=scene.objects['Root vault '+name]
        for j in range(35):
            u=R(-12,12)
            z=18*sin((u+19.5)/39*pi)
            low=max(6.9,z-R(1.4,6))
            seq=[Vector((u+.26*cos(k*1.6+j),-1.35+.25*sin(k+j),z+2-(z+2-low)*k/6)) for k in range(7)]
            for i,(a,b) in enumerate(zip(seq,seq[1:])):
                p.trunk(a,b,.071,.065,vine,3)
                p.blade(b,b+Vector((.55*(-1)**i,-.18,-.4)),.21,rng.choice(shades[1:]))
        group=p.finish(name+' • hanging leaves')
        group.matrix_world=o.matrix_world.copy()
    # The same fern mesh is instanced on the outer edge, including at chase height.
    p=Cluster()
    p.fern(0,0,0,1.7)
    kit=p.finish('Osmunda 000')
    j=0
    for name in ('Temple','Fig','Grotto','Fern','Floodplain'):
        edge=layout['edges'][name]
        for i in range(14,len(edge['points'])-8,19):
            x,y,z,a=edge['points'][i]
            side=(-1)**j
            obj=kit if j==0 else bpy.data.objects.new('Osmunda %03d'%j,kit.data)
            if j:patch.objects.link(obj)
            obj.location=(x-side*7.36*sin(a),y+side*7.36*cos(a),z-.04)
            obj.rotation_euler.z=a
            obj.scale=(R(.51,.68),)*3
            j+=1
    # Recessed door, bas-relief friezes, pilaster caps, staggered ledges on the native temple.
    p=Cluster()
    for level in range(6):
        w=72-level*9
        y=5-w*.423
        z=24+level*4
        for side in [-1,1]:
            for j in range(int((w*.5-7)/2.16)):
                x=21+side*(8+j*2.16)
                p.block(x,y-.18,z-.2,2.07,.99,1.1,mats['Cut block'])
                p.block(x,y-.67,z-.26,1.42,.29,.31,trim)
                if R(0,1)<.52:p.block(x,y-.46,z+.15,2,.82,.29,grit)
            for j in range(6):
                p.block(21+6.7*side,-35+level*5.84+j*.95,21.2+level*3.51+j*.55,1.6,1.02,2.1,trim)
    for x in (13,16,26,29):
        p.block(x,-3.7,54.4,1.34,1.37,11,mats['Cut block'])
        for i in range(4):p.block(x,-4.1,46+i*2.56,1.69,1.52,.45,trim)
    for i in range(6):
        p.block(21,-3,62+i*1.56,11-1.6*i,7,1.68,mats['Cut block'])
    p.finish('Spring shrine • friezes',(21,5,20))
    # Portable object-transform animation on independent banks of spray.
    for j,o in enumerate([obj for obj in scene.objects if obj.name.startswith('Plunge ')]):
        original=o.location.copy()
        for f in (1,19,37,55,73):
            t=tau*(f-1)/72+j*.7
            o.location.z=original.z+.15*sin(t)
            o.scale=(1+.061*sin(t),1+.12*cos(t),1+.095*sin(t))
            o.keyframe_insert('location',frame=f)
            o.keyframe_insert('scale',frame=f)
    scene.frame_start=1;scene.frame_end=73;scene.frame_set(1)
