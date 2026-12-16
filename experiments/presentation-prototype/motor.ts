import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {mounts,radius,type Vehicle} from '../jolt-vehicle-integration/vehicle.ts';

export const models=[
  {name:'Vortex GT',type:'Track coupe',paint:0xff590c,wing:true},
  {name:'Apex RS',type:'Sport fastback',paint:0x10dccc,wing:false},
  {name:'Spectre R',type:'Widebody special',paint:0xb59bff,wing:true},
  {name:'911 Turbo S',type:'Porsche · 2026',paint:0x858f99,wing:true},
];

export function buildCar(index:number){
  const root=new T.Group(), model=models[index];
  const solid=(color:number,metalness=.22,roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
  const paint=solid(model.paint,.42,.22),ink=solid(0x101722,.55,.34),glass=solid(0x121f30,.75,.13);
  const metal=solid(0x8993a1,.7),rubber=solid(0x101216,0,.88),black=solid(0x040609,0,.6);
  const led=new T.MeshBasicMaterial({color:0xff1638}),hot=new T.MeshBasicMaterial({color:0xff9890});
  const white=new T.MeshBasicMaterial({color:0xfffaff});
  function box(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,parent=root){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  // Cross-sections run from the tail to the nose in chassis coordinates.
  function shell(rows:number[][],material:T.Material,closed=true){
    const pos:number[]=[],idx:number[]=[];
    for(const [z,width,top,shoulder,base,ratio=.78] of rows){
      const n=pos.length/3;
      for(const [x,y] of [[-1,base],[-1,shoulder],[-ratio,top],[0,top+.018],[ratio,top],[1,shoulder],[1,base]]){
        pos.push(x*width,y,z);
      }
      if(n)for(let j=n;j<n+6;j++)idx.push(j-7,j-6,j,j,j-6,j+1);
    }
    if(closed)for(const n of [0,pos.length/3-7]){
      for(let j=1;j<6;j++)idx.push(n,n+j,n+j+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
    g.computeVertexNormals();root.add(new T.Mesh(g,material));
  }
  shell([[-2.02,.89,.16,.11,-.16],[-1.88,.965,.21,.12,-.21],[-1.33,.99,.26,.17,-.19],
    [-.83,.937,.215,.118,-.22],[-.48,.87,.175,.08,-.2],[.68,.88,.14,.07,-.21],
    [1.28,.974,.21,.118,-.23],[1.68,.95,.114,.025,-.21],[2.05,.81,.01,-.069,-.19]],paint);
  shell([[-2.05,.91,-.154,-.2,-.276],[-1.6,.95,-.13,-.22,-.25],[1.55,.92,-.13,-.22,-.25],[2.1,.92,-.18,-.214,-.26]],ink);
  const h=index===1?.61:.534;
  shell([[-1.53,.795,.226,.22,.17],[-.66,.758,h-.046,.212,.135],[-.43,.75,h,.197,.132],
    [.23,.723,h-.01,.173,.131],[.51,.733,h-.087,.172,.12],[1.22,.81,.145,.1,.09]],glass);
  shell([[-.73,.60,h-.045,h-.063,h-.073],[-.42,.605,h+.014,h-.014,h-.025],[.23,.579,h+.004,h-.023,h-.046],[.36,.58,h-.018,h-.056,h-.06]],paint);
  box(black,0,.034,-2.031,1.79,.185,.038);
  box(led,0,.052,-2.055,1.735,.048,.02);
  box(hot,0,.059,-2.067,1.71,.013,.013);
  box(black,0,-.171,-2.052,1.61,.14,.047);
  box(ink,0,.203,-1.946,1.85,.055,.165).rotation.x=.17;
  box(paint,0,-.063,-2.049,1.78,.032,.047);
  for(let i=-5;i<=5;i++)box(ink,i*.091,-.226,-2.027,.023,.155,.217);
  for(let j=0;j<7;j++)box(ink,0,.238+j*.029,-1.45+j*.097,1.147,.021,.059).rotation.x=-.31;
  if(model.wing)box(ink,0,.415,-1.844,2.004,.05,.255).rotation.x=.105;
  if(index===2)for(const s of [-1,1])box(ink,.158*s,h+.035,-.12,.098,.014,.68);
  for(const s of [-1,1]){
    if(model.wing){
      box(ink,s*.576,.324,-1.838,.045,.213,.127).rotation.x=.28;
      box(paint,s*.998,.41,-1.84,.026,.138,.313).rotation.x=.12;
    }
    box(ink,s*.904,-.202,0,.111,.115,1.97);
    box(paint,s*.95,-.218,-.08,.04,.037,1.98);
    box(ink,s*.897,-.025,-.702,.135,.174,.384).rotation.x=-.29;
    box(paint,s*.676,.337,-.98,.104,.067,1.22).rotation.x=-.35;
    box(paint,s*.658,.344,.806,.055,.047,1.16).rotation.x=.39;
    box(ink,s*.758,.28,.394,.057,.32,.048).rotation.z=s*.36;
    box(ink,s*.946,.202,.592,.257,.082,.156);
    box(paint,s*.962,.24,.592,.238,.045,.144);
    box(ink,s*.911,.072,-.34,.123,.028,.165);
    for(const z of [-1.33,1.33]){
      const arch=new T.Mesh(new T.TorusGeometry(.395,.04,6,24,Math.PI),ink);
      arch.position.set(s*.982,-.25,z);arch.rotation.y=Math.PI*.5;root.add(arch);
      const well=new T.Mesh(new T.CylinderGeometry(.392,.392,.083,32),black);
      well.rotation.z=Math.PI/2;well.position.set(s*.951,-.25,z);root.add(well);
    }
    for(const u of [.58,.712]){
      box(metal,s*u,-.18,-2.08,.122,.077,.085);
      box(black,s*u,-.18,-2.127,.108,.064,.013);
    }
    box(white,s*.572,-.028,2.046,.45,.049,.038);
    for(const x of [.63,.72,.81])box(led,s*x,.01,-2.07,.048,.093,.024).rotation.z=.28*s;
  }
  const groups=new Map<T.Material,T.BufferGeometry[]>();
  for(const obj of root.children){
    if(!(obj instanceof T.Mesh))continue;
    obj.updateMatrix();
    const geo=obj.geometry as T.BufferGeometry;
    geo.deleteAttribute('uv');geo.applyMatrix4(obj.matrix);
    if(!groups.has(obj.material))groups.set(obj.material,[]);
    groups.get(obj.material)!.push(geo);
  }
  root.clear();
  for(const [material,geos] of groups)root.add(new T.Mesh(mergeGeometries(geos),material));
  const plate=document.createElement('canvas');plate.width=256;plate.height=70;
  const pen=plate.getContext('2d')!;pen.fillStyle='#dce7df';pen.fillRect(0,0,256,70);
  pen.fillStyle='#12191d';pen.font='italic 900 52px Arial';pen.textAlign='center';pen.fillText('D R   /   0'+(index+1),128,54);
  const texture=new T.CanvasTexture(plate);texture.colorSpace=T.SRGBColorSpace;
  const tag=new T.Mesh(new T.PlaneGeometry(.42,.112),new T.MeshBasicMaterial({map:texture}));
  tag.rotation.y=Math.PI;tag.position.set(0,-.113,-2.084);root.add(tag);
  const tires=mounts.map(m=>{
    const hub=new T.Group(),wheel=new T.Group(),s=Math.sign(m.x);
    hub.add(wheel);root.add(hub);hub.position.set(s*.86,-.27,m.z);
    for(const [r,w,mat] of [[radius,.31,rubber],[.253,.316,metal],[.228,.324,black],[.068,.35,paint]] as const){
      const disc=new T.Mesh(new T.CylinderGeometry(r,r,w,32),mat);disc.rotation.z=Math.PI/2;wheel.add(disc);
    }
    for(let k=0;k<7;k++)box(metal,s*.166,0,0,.017,.023,.483,wheel).rotation.x=k*Math.PI/7;
    return {hub,wheel};
  });
  return {root,update(a:Vehicle,seconds:number){
    led.color.set(a.braking?0xff8781:0xff1638);
    tires.forEach(({hub,wheel},i)=>{
      hub.rotation.y=i>=2?a.steer:0;
      hub.position.y=radius-a.wheels[i]+.128;
      wheel.rotation.x+=a.speed*seconds/radius;
    });
  }};
}
