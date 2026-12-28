import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {common} from '../light.js'
import {bank,curve,grade,heading,roadPoint} from '../route.js'
import {beam} from './storm-shaders.mjs'
import {hull} from '../../series/story/solid.js'

// Vijay: the player's own car with the colour, the lamps and the driver taken out.
// Lightning shows an empty seat.
export async function shadowCar(game,key){
  const cold={value:new T.Vector3(.1,.12,.17)},travelled={value:0}
  // Where the bodywork has been pushed in: a place on the car, how far around it, which way and how deep.
  const dent={at:{value:new T.Vector4(0,0,0,.01)},way:{value:new T.Vector4(0,0,0,0)},car:{value:new T.Matrix4()},back:{value:new T.Matrix4()}}
  const {scene:root}=await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+key+'.glb')
  const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(game.r),env=pmrem.fromScene(room,.04).texture
  room.dispose();pmrem.dispose()
  const made=new Map()
  // Every part keeps the material it was modelled with: clear-coated paint, tread, brushed
  // discs, tinted glass. Only the colour is taken out, and every lamp and screen is dead.
  const dress=(src,inside)=>{
    const id=src.uuid+inside
    if(made.has(id))return made.get(id)
    const name=src.name||'',m=src.clone()
    const kind=/^Glass|Window|^Lens$/.test(name)?'glass':/Pearl|Paint|Piano/.test(name)?'paint':/Tyre|Tread|Rubber/.test(name)?'rubber':/Head/.test(name)?'head':/Tail|Lens|Amber|Indicator/.test(name)?'lens':/Rim|Forged|Steel|rotor|Polished|Mirror|Silver|Bezel|metal/i.test(name)?'metal':'trim'
    if(m.emissive){m.emissive.setRGB(0,0,0);m.emissiveMap=null}
    if(inside){m.color.multiplyScalar(.30);m.map=null}
    else if(kind==='paint'){
      if(m.map)m.color.setScalar(.055);else m.color.setRGB(.0065,.0070,.0085)
      m.metalness=.35;m.roughness=.30;if('clearcoat' in m){m.clearcoat=1;m.clearcoatRoughness=.05}
    }
    else if(kind==='metal')m.color.multiplyScalar(/Mirror|Silver/.test(name)?.8:.30)
    else if(kind==='head'){m.color.setRGB(.11,.115,.13);m.metalness=.9;m.roughness=.16}
    else if(kind==='lens'){m.color.setRGB(.085,.004,.003);m.metalness=.1;m.roughness=.12}
    else if(kind==='rubber')m.color.multiplyScalar(.16)
    else if(kind==='glass'){m.color.setRGB(.006,.008,.010);m.transparent=true;m.opacity=.74;m.depthWrite=false
      // Glass carries the car's own mark too, or the shutter tears whatever is seen through it.
      Object.assign(m,{blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ConstantAlphaFactor,blendDstAlpha:T.ZeroFactor,blendAlpha:.66})}
    else if(/Caliper/.test(name))m.color.multiplyScalar(.10)
    else{const {r,g,b}=m.color;m.color.setScalar((r*.3+g*.5+b*.2)*.16);if(m.map)m.color.setScalar(.12)}
    m.envMap=env;m.envMapIntensity=kind==='paint'||kind==='glass'?.13:.30
    const coat=kind==='paint'||kind==='glass'||kind==='lens'||kind==='head'?1:0,wet=(kind==='paint'||kind==='glass')&&!inside
    m.onBeforeCompile=shader=>{
      shader.uniforms.skyProbe=game.u.calm??={value:game.u.probe.value};shader.uniforms.cold=cold;shader.uniforms.travel=travelled;shader.uniforms.spark=struck
      Object.assign(shader.uniforms,{dentAt:dent.at,dentWay:dent.way,carFrame:dent.car,carBack:dent.back})
      shader.vertexShader='uniform vec4 dentAt,dentWay;uniform mat4 carFrame,carBack;varying vec3 onCar;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        vec4 inCar=carBack*modelMatrix*vec4(transformed,1.);onCar=inCar.xyz;
        float bent=smoothstep(dentAt.w,dentAt.w*.12,distance(inCar.xyz*vec3(1.,1.25,1.),dentAt.xyz*vec3(1.,1.25,1.)))*dentWay.w;
        if(bent>0.){
          // Sheet metal folds in creases, it does not dish like clay.
          vec3 k=inCar.xyz*vec3(8.,10.,7.);
          float fold=abs(fract(k.x*.31+k.y*.23+sin(k.z*.6)*.35)-.5)*2.;
          inCar.xyz+=dentWay.xyz*bent*(.80+.34*fold)+vec3(sin(k.y*.6),.6*sin(k.z*.5+k.x*.4),sin(k.x*.7+k.y*.5))*bent*.05;
          vNormal=normalize(vNormal+(viewMatrix*carFrame*vec4(fold-.5,sin(k.x*2.+k.z)*.5,cos(k.y*2.)*.5,0.)).xyz*min(.75,bent*3.4));
        }
        vec4 mvPosition=viewMatrix*carFrame*inCar;gl_Position=projectionMatrix*mvPosition;`)
      for(const k of ['dawn','sun','keyLight','night','bolt','playerPos','playerDir','hazardPos','beamTilt','brakePower','posts'])shader.uniforms[k]=game.u[k]
      shader.fragmentShader=`uniform samplerCube skyProbe;uniform float dawn;uniform vec3 sun,keyLight,cold,playerPos,playerDir,hazardPos;uniform vec4 night,bolt;uniform vec4 spark;uniform float beamTilt,brakePower,travel;uniform vec4 posts[6];uniform mat4 carFrame;varying vec3 onCar;
        float grit(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float drift2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grit(i),grit(i+vec2(1,0)),f.x),mix(grit(i+vec2(0,1)),grit(i+vec2(1,1)),f.x),f.y);}
        // A lamp on a real surface: colour under a hard, clear skin of lacquer.
        float lobe(vec3 n,vec3 v,vec3 l,float rough){
          vec3 h=normalize(l+v);float a=rough*rough,a2=a*a,nh=max(0.,dot(n,h)),lh=max(.15,dot(l,h)),d=nh*nh*(a2-1.)+1.;
          return a2/(d*d*lh*lh*(rough*4.+2.));
        }
        vec3 under(vec3 n,vec3 flat_,vec3 v,vec3 l,vec3 base,float metal,float rough){
          float nl=max(0.,dot(n,l));vec3 f0=mix(vec3(.04),base,metal);
          return nl*(base*(1.-metal)+f0*min(12.,lobe(n,v,l,max(.09,rough))))${coat?'+vec3(max(0.,dot(flat_,l))*min(26.,lobe(flat_,v,l,max(.13,rough*.72)))*.075)':''};
        }
        `+beam+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eyeward=normalize(vViewPosition),ray=inverseTransformDirection(reflect(-eyeward,normal),viewMatrix);
        float edge=1.-saturate(dot(normal,eyeward));
        outgoingLight+=textureLod(skyProbe,ray,${coat?'1.':'3.'}).rgb*(${coat?'.065+.46*edge*edge':'.03+.10*edge*edge'});
        outgoingLight+=cold*${coat?'.55':'.12'}*edge*edge*edge*(1.-night.x);
        if(dawn>0.){
          // Black lacquer by day is nothing but what it mirrors, and one hard line of sun. The sky's own light
          // keeps its shape readable where there is little to mirror, as in a tunnel.
          vec3 real=textureLod(skyProbe,ray,${coat?'.4':'2.5'}).rgb,nw=inverseTransformDirection(normal,viewMatrix),vw=-normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz);
          vec3 fill=textureLod(skyProbe,nw,5.).rgb;
          float open=smoothstep(.45,.95,textureLod(skyProbe,sun,3.).r);
          outgoingLight*=1.-.62*dawn;
          vec3 gleam=keyLight*open*under(nw,nw,vw,sun,diffuseColor.rgb+.01,metalnessFactor,max(.16,roughnessFactor))*${coat?'.40':'.5'};
          outgoingLight+=dawn*(real*real*${coat?'(.055+.80*edge*edge*edge)':'.10'}+fill*(.030+.20*edge*edge)+gleam/(1.+1.6*max(gleam.r,gleam.g)));
        }
        if(night.x>0.){
          outgoingLight*=1.-.86*night.x;
          vec3 way=(vec4(-vViewPosition,0.)*viewMatrix).xyz,here=cameraPosition+way,vw=-normalize(way);
          vec3 nw=inverseTransformDirection(normal,viewMatrix),skin=nw;
          vec3 base=diffuseColor.rgb;float metal=metalnessFactor,rough=roughnessFactor;
          ${wet?`
          // Rain stands on wax in beads, and runs down whatever is steep.
          vec3 cn=normalize(transpose(mat3(carFrame))*nw);
          bool top=abs(cn.y)>.62;vec2 on=top?onCar.xz:vec2(abs(cn.x)>abs(cn.z)?onCar.z:onCar.x,onCar.y+travel*.004);
          vec2 push=vec2(0.);float wide=max(fwidth(on.x),fwidth(on.y));
          for(int i=0;i<2;i++){
            float many=i==0?46.:97.;vec2 g=on*many,c=floor(g),o=vec2(grit(c+float(i)*7.),grit(c+31.));
            vec2 e=fract(g)-(.28+.44*o);if(!top)e.y*=.62;
            float r=.10+.24*grit(c+77.),q=dot(e,e)/(r*r);
            push+=q<1.&&grit(c+5.)>.42?e/r*(1.15-.5*q)*(1.-smoothstep(.12,.55,wide*many)):vec2(0.);
          }
          vec3 bump=mat3(carFrame)*(top?vec3(push.x,0.,push.y):abs(cn.x)>abs(cn.z)?vec3(0.,push.y,push.x):vec3(push.x,push.y,0.));
          skin=normalize(nw+bump*.62);`:''}
          vec3 seen=vec3(0.);
          // Two tail lamps, not one: they throw a pair of red streaks down its nose.
          vec3 across=normalize(cross(playerDir,vec3(0.,1.,0.)));
          for(int i=0;i<2;i++){
            vec3 q=playerPos-playerDir*2.2+across*(i==0?-.66:.66)+vec3(0.,.70,0.)-here;float r2=dot(q,q);q*=inversesqrt(r2);
            seen+=vec3(1.,.09,.035)*(.42+1.1*brakePower)*under(nw,nw,vw,q,base+.012,metal,max(.42,rough))*6./(4.+r2)*smoothstep(.02,.5,dot(q,playerDir));
          }
          // Your beams, when it is in front of you, and what they throw back off the wet road.
          float lamp=lampBeam(here,playerPos,playerDir,beamTilt);
          seen+=vec3(1.,.95,.86)*lamp*2.6*under(nw,skin,vw,normalize(playerPos+vec3(0.,.66,0.)-here),base+.018,metal,rough);
          vec3 pool=playerPos+playerDir*8.5-here;float p2=dot(pool,pool);
          seen+=vec3(1.,.93,.82)*.85*under(nw,nw,vw,pool*inversesqrt(p2),base+.02,metal,max(.55,rough))*9./(9.+p2);
          vec3 a=hazardPos-here;float a2=dot(a,a);
          seen+=vec3(1.,.42,.06)*night.z*under(nw,skin,vw,a*inversesqrt(a2),base+.03,metal,rough)*24./(10.+a2);
          // Lightning is a lamp too, and a hard one.
          seen+=vec3(.66,.77,1.)*min(night.y,.5)*.8*under(nw,nw,vw,normalize(vec3(sin(bolt.x),1.25,-cos(bolt.x))),base+.02,metal*.5,.85);
          // What the lacquer mirrors: broken cloud, the black line of the hills sliding past, the wet road.
          vec3 mirror=reflect(-vw,skin);
          // The skyline is a broad, slow edge. A sharp one crosses a flat bonnet all at once and the whole panel blinks.
          float az=atan(mirror.x,mirror.z),soft=.16+rough*rough*.8+fwidth(mirror.y)*2.;
          float hill=.10+.05*drift2(vec2(az*2.,3.+travel*.004));
          float cloud=drift2(mirror.xz/(abs(mirror.y)+.5)*1.3+3.);
          vec3 heaven=mix(vec3(.310,.360,.460),vec3(.105,.135,.200),smoothstep(.02,.62,mirror.y))*(.68+.42*cloud)*(1.+night.y*.8);
          vec3 earth=mix(vec3(.016,.020,.026),heaven*.34,smoothstep(-.02,-.35,mirror.y)*.8);
          vec3 around=mix(earth,heaven,smoothstep(hill-soft,hill+soft,mirror.y));
          // The true surroundings, caught by the same probe your own paint uses. A lamp in it is brighter than white.
          vec3 real=textureLod(skyProbe,mirror,max(.35,rough*4.)).rgb;
          real*=1.+2.2*smoothstep(.55,1.,max(real.r,real.g));
          around=mix(around,real*1.75,.62);
          float graze=1.-max(0.,dot(skin,vw)),fres=${coat?'.17+.83*graze*graze*graze':'0.'};
          // Down between the wheels there is no sky to see.
          float open=mix(.22,1.,clamp(smoothstep(.08,.55,onCar.y)+max(0.,nw.y),0.,1.));
          seen+=around*open*(fres+mix(vec3(.02),base,metal)*(1.-rough*.7)*1.1);
          seen+=vec3(.034,.041,.055)*(.45+.55*max(0.,nw.y))*(.35+.65*open)*(base*6.+.45)*(1.+night.y*4.);
          // The bridge lanterns slide along the bodywork as it passes under them.
          if(posts[0].w>0.)for(int i=0;i<6;i++){
            vec3 q=posts[i].xyz-here;float r2=dot(q,q);
            seen+=vec3(1.,.66,.34)*posts[i].w*under(nw,nw,vw,q*inversesqrt(r2),base+.012,metal,max(.30,rough))*9./(5.+r2);
          }
          // The storm behind it draws its outline: light that only ever catches an edge, so it cannot blink.
          vec3 behind=normalize(vec3(-vw.x,.46,-vw.z));
          seen+=vec3(.60,.74,1.)*(.24+min(night.y,.7)*.75)*under(nw,nw,vw,behind,base+.012,metal*.5,.50)*open*(1.-.72*max(0.,nw.y));
          // Metal on metal: the burst lights the paint around it.
          vec3 hot=spark.xyz-here;float h2=dot(hot,hot);
          seen+=vec3(1.,.56,.2)*spark.w*1.3*under(nw,nw,vw,hot*inversesqrt(h2),base+.12,metal,max(.70,rough))/(.7+h2);
          outgoingLight+=seen*night.x*${inside?'.45':'1.'};
          ${kind==='glass'?'diffuseColor.a=clamp(.70+.30*fres+dot(seen,vec3(.6)),0.,1.);':''}
        }
        #include <opaque_fragment>`)
        // The mark every moving car carries, or the shutter smears it along with the road.
        .replace('#include <dithering_fragment>','#include <dithering_fragment>\n '+(m.transparent?'':'gl_FragColor.a=.60;'))
    }
    // Parts differ inside the shader, not only in their settings, so each kind needs its own.
    m.customProgramCacheKey=()=>'night '+kind+inside
    made.set(id,m);return m
  }
  const wheels=[]
  root.traverse(o=>{
    o.layers.set(2)
    if(!/Cockpit/.test(o.name)&&!/Cockpit/.test(o.parent?.name||''))o.layers.enable(8) // Its bodywork stands in the wet road too.
    if(/^Wheel(FL|FR|RL|RR)$/.test(o.name))wheels.push(o)
    if(o.isMesh){
      let inside=false
      for(let q=o;q&&q!==root;q=q.parent)if(/^Cockpit/.test(q.name))inside=true
      o.material=dress(o.material,inside)
    }
  })
  root.name='Vijay';root.visible=false
  // The outline of the bodywork, below the mirrors and above the sills.
  root.updateMatrixWorld(true)
  const cloud=[],spot=new T.Vector3()
  root.traverse(o=>{
    if(!o.isMesh)return
    for(let q=o;q&&q!==root;q=q.parent)if(!q.visible||/^Cockpit/.test(q.name))return
    const a=o.geometry.attributes.position
    for(let i=0;i<a.count;i+=2){spot.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(spot.y>.2&&spot.y<.8)cloud.push([spot.x,-spot.z])}
  })
  const shape=hull(cloud),wide=Math.max(...shape.map(p=>Math.abs(p[0])))
  game.scene.add(root)
  const at=new T.Vector3(),shell=root.getObjectByName('Chassis')
  const car={root,shape,wide,pitch:0,roll:0,steer:0,rolling:1,cold:cold.value,d:0,l:-1.8,speed:0,travel:0,yaw:0,
    get here(){return root.visible},
    show(d,l,speed){Object.assign(car,{d,l,speed,yaw:0,pitch:0,roll:0,steer:0,rolling:1});root.visible=true},
    hide(){root.visible=false;dent.way.value.w=0},
    /** Push the bodywork in at a point on the road, `deep` metres along a direction. */
    crush(p,l,d,deep){
      const c=Math.cos(car.yaw),s=Math.sin(car.yaw),x=(p.l-car.l)*c-(p.d-car.d)*s,f=(p.l-car.l)*s+(p.d-car.d)*c
      if(!dent.way.value.w)dent.at.value.set(x,.56,-f,1.05)
      const n=Math.hypot(l,d)||1,px=(l*c-d*s)/n,pf=(l*s+d*c)/n
      dent.way.value.set(px*.55,-.05,-pf*.55-(-.45),0).normalize();dent.way.value.w=Math.max(.0001,deep)
    },
    /** Follow the road at a speed, easing across to a lane. */
    move(dt,speed,lane,quick=1.1){
      const was=car.l,then=car.speed
      car.speed+=(speed-car.speed)*(1-Math.exp(-dt*2.4))
      car.d+=car.speed*dt;car.travel+=car.speed*dt
      car.l+=(lane-car.l)*(1-Math.exp(-dt*quick))
      const drift=dt>0?Math.atan2((car.l-was)/dt,Math.max(8,car.speed)):0
      car.yaw+=(drift-car.yaw)*(1-Math.exp(-dt*6))
      // It has weight: it leans out of a bend, squats when it pulls and never sits quite still on a wet road.
      const soft=1-Math.exp(-dt*7),pull=dt>0?(car.speed-then)/dt:0
      car.roll+=(Math.max(-.045,Math.min(.045,car.speed**2*curve(car.d)*.0042+drift*.35))-car.roll)*soft
      car.pitch+=(Math.max(-.022,Math.min(.022,pull*.0022))+Math.sin(car.travel*.83)*Math.sin(car.travel*.19)*.0022-car.pitch)*soft
      car.steer+=(Math.max(-.3,Math.min(.3,curve(car.d)*2.6+drift*1.4))-car.steer)*soft
    },
    pose(){
      travelled.value=car.d
      roadPoint(car.d,car.l,-.00117*car.l*car.l+.009,root.position)
      root.rotation.set(Math.atan(grade(car.d)),-heading(car.d)-car.yaw,Math.atan(bank(car.d)),'YXZ')
      if(shell)shell.rotation.set(car.pitch,0,car.roll)
      root.updateMatrixWorld();dent.car.value.copy(root.matrixWorld);dent.back.value.copy(root.matrixWorld).invert();if(game.u.rivalNow)game.u.rivalNow.value=(shell||root).matrixWorld
      for(const w of wheels)if(/WheelF/.test(w.name))w.rotation.set(0,-car.steer,0,'YXZ')
      for(const w of wheels)w.rotation.x=-car.travel/Math.max(.2,w.position.y||.33)%(2*Math.PI)
    },
    point:(up=.9)=>at.copy(root.position).setY(root.position.y+up)
  }
  // Ground it with the same soft contact shadow as every other car.
  const traffic=game.updateTraffic
  game.updateTraffic=function(...a){
    if(root.visible)car.pose()
    if(game.u.rivalOn)game.u.rivalOn.value=root.visible?1:0
    traffic.apply(game,a)
    if(!root.visible)return
    const i=5,yaw=heading(car.d)+car.yaw,p=root.position
    game.u.cars.value[i].set(p.x,p.y,p.z,0);game.u.axes.value[i].set(Math.sin(yaw),0,-Math.cos(yaw))
  }
  return car
}

// Added light. It leaves the picture's alpha alone: that is where moving cars carry the mark that keeps them sharp.
const light={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}

// Where metal last met metal, and how brightly it still burns.
const struck={value:new T.Vector4(0,-99,0,0)}

/** One burst of grinding sparks: thrown at the cars' own speed, dragged back by the air, bouncing on the road. */
export function sparks(game,count=230){
  const u={from:{value:new T.Vector3()},way:{value:new T.Vector3()},side:{value:new T.Vector3()},speed:{value:0},ground:{value:0},ball:{value:1},t:{value:9}}
  const geo=new T.BufferGeometry(),kick=[],seed=[],corner=[]
  const rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)}
  for(let i=0;i<count;i++){
    // A tight fan off the seam, mostly outwards and back, with a few thrown high.
    const a=rnd(i),b=rnd(i+999),c=rnd(i+1999),hard=.35+.65*rnd(i+2999)
    const v=[(a*7.5-1.6)*hard,(b*b*6.2+.3)*hard,(-c*10+2.5)*hard],life=.16+.62*rnd(i+3999)**2
    for(const [x,y] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){kick.push(...v);seed.push(life,rnd(i+4999));corner.push(x,y,0)}
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(corner,3));geo.setAttribute('kick',new T.Float32BufferAttribute(kick,3));geo.setAttribute('seed',new T.Float32BufferAttribute(seed,2))
  const streaks=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,...light,
    vertexShader:`uniform vec3 from,way,side;uniform float speed,ground,ball,t;attribute vec3 kick;attribute vec2 seed;varying vec3 heat;varying float across;
      vec3 at(float a){
        // Off two moving cars they keep the cars' speed and leap out of the seam; off a standing lorry the air stops them.
        a=max(0.,a);float K=mix(.5,3.1,ball);float carry=(1.-exp(-K*a))/K;
        vec3 p=from+(way*(speed+kick.z*mix(-.75,1.,ball)+2.5*(1.-ball))+side*(kick.x-1.6*(1.-ball)))*carry;
        float y=from.y-ground+kick.y*carry-4.9*a*a;
        // The road throws them up again, a little lower each time.
        p.y=ground+.015+(y<0.?abs(sin(min(3.14,-y*2.6)))*.16*seed.y:y);return p;
      }
      void main(){
        float left=1.-t/seed.x;across=position.x;
        vec4 a=viewMatrix*vec4(at(t),1.),b=viewMatrix*vec4(at(t-.011-.008*seed.y),1.);
        vec2 along=a.xy/-a.z-b.xy/-b.z;along=length(along)>1e-5?normalize(along):vec2(1.,0.);
        vec4 e=mix(b,a,position.y);e.xy+=vec2(-along.y,along.x)*position.x*(.0055+.0011*-e.z);
        heat=mix(vec3(.95,.20,.02),vec3(1.,.62,.22),clamp(left*1.4-.2,0.,1.))*(left>0.&&t>0.?1.:0.)*(.55+.75*left)*(.35+.65*position.y);
        gl_Position=left>0.?projectionMatrix*e:vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:'varying vec3 heat;varying float across;void main(){gl_FragColor=vec4(heat*(1.-across*across),1.);}'}))
  const bloom=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,...light,
    vertexShader:'uniform vec3 from,way;uniform float speed,t;varying vec2 q;void main(){q=position.xy;vec4 e=viewMatrix*vec4(from+way*speed*t,1.);e.xy+=q*(.55+2.2*min(.25,t));gl_Position=projectionMatrix*e;}',
    fragmentShader:'uniform float t,ball;varying vec2 q;void main(){float r=length(q),k=exp(-t*(17.+30.*(1.-ball)))*ball;gl_FragColor=vec4((vec3(1.,.86,.66)*exp(-r*r*26.)*2.2+vec3(1.,.44,.12)*exp(-r*4.6)*.8)*k*smoothstep(1.,.7,r),1.);}'}))
  const root=new T.Group();root.add(streaks,bloom);root.name='Sparks';root.visible=false
  for(const o of root.children){o.frustumCulled=false;o.renderOrder=145;o.layers.set(2)}
  game.scene.add(root)
  return {root,
    /** At a world point, with both cars moving along `way`. */
    burst(from,way,side,speed,ground,ball=1){u.ball.value=ball;u.from.value.copy(from);u.way.value.copy(way);u.side.value.copy(side);u.speed.value=speed;u.ground.value=ground;u.t.value=0;root.visible=true},
    step(dt){
      if(!root.visible)return
      const t=u.t.value+=dt,p=u.from.value,w=u.way.value,k=u.speed.value*t
      struck.value.set(p.x+w.x*k,p.y,p.z+w.z*k,1.15*Math.exp(-t*8))
      if(t>.8)this.hide()
    },
    hide(){root.visible=false;struck.value.w=0}}
}

// Paint, metal and reflective tape under this world's sky and the player's headlamps.
function surface(u,colour,{tape=0,glow=0,panel=0,shine=.5}={}){
  return new T.ShaderMaterial({
    uniforms:{...u,tone:{value:new T.Color(colour).convertLinearToSRGB()},tape:{value:tape},glow:{value:glow},panel:{value:panel},shine:{value:shine}},side:T.DoubleSide,
    vertexShader:'varying vec3 at,facing,own,out_;varying vec3 along;void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;own=position;out_=normal;along=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));facing=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:common+`
      uniform vec3 tone;uniform float tape,glow,lampsOn,panel,shine;varying vec3 at,facing,own,out_,along;
      void main(){
        vec3 v=normalize(cameraPosition-at),n=normalize(facing);if(dot(n,v)<0.)n=-n;
        // Road dirt, heaviest low down.
        vec4 dirt=texture2D(fields,vec2(at.x+at.z,at.y*1.7)*.11);
        vec3 c=tone*(.72+.5*dirt.r)*mix(1.,.6,smoothstep(2.4,.5,at.y-playerPos.y+dirt.g*.5));
        if(panel>0.&&abs(out_.x)>.5){
          // Pressed steel: shallow ribs, a rivet line at every seam, soot washed down in runs by years of rain.
          float w=own.z/.118,wide=fwidth(w),rib=cos(w*6.2832);
          n=normalize(n+along*sin(w*6.2832)*.42*(1.-smoothstep(.22,.6,wide)));
          float runs=texture2D(fields,vec2(own.z*.83,own.y*.045)).r,fine=texture2D(fields,vec2(own.z*3.1,own.y*.11+.3)).g;
          float down=smoothstep(1.36,-1.2,own.y);
          c*=mix(1.,.34,smoothstep(.46,.80,runs*.7+fine*.4)*(.35+.65*down));
          c*=.90+.10*rib*(1.-smoothstep(.22,.6,wide));
          vec2 r=vec2((fract(own.z/.7+.5)-.5)*.7,(fract(own.y/.11)-.5)*.11);
          float fw=max(.003,fwidth(own.y));
          c*=1.-.45*(1.-smoothstep(.010,.010+fw,length(vec2(abs(r.x)-.045,r.y))))*(1.-smoothstep(.02,.05,fw));
          // Rust creeps up from the sill and out of the seams.
          float rust=smoothstep(.60,.86,fine*.5+runs*.35+.42*smoothstep(-.75,-1.34,own.y)+.12*(1.-smoothstep(.0,.05,abs(r.x))));
          c=mix(c,vec3(.23,.11,.055)*(.6+.8*fine),rust*.82);
          float grime=smoothstep(-.35,-1.36,own.y+dirt.b*.5);c=mix(c,vec3(.10,.088,.074),grime*.72);
        }
        vec3 lit=c*(ambientLight(n,at)*1.1+keyLight*max(0.,dot(n,sun))*surfaceLight(at,n));
        vec3 beam=at-playerPos-vec3(0.,.65,0.);float far=length(beam);beam/=max(.01,far);
        float cone=(.35*smoothstep(.35,.95,dot(beam,playerDir))+.65*smoothstep(.80,.99,dot(beam,playerDir)))*lampsOn*(1.-.80*night.x)/(1.+far*far/900.);
        lit+=c*vec3(1.,.95,.86)*cone*(.25+max(0.,dot(n,-beam)))*1.25;
        if(night.x>0.){
          // Rain stands on it as a skin: the sky at a glancing look, and every lamp as a smear.
          vec3 r=reflect(-v,n);float graze=1.-max(0.,dot(n,v));graze*=graze;
          vec3 above=mix(vec3(.022,.027,.036),vec3(.16,.19,.25)*(1.+2.*night.y),smoothstep(-.05,.55,r.y));
          lit+=above*(.05+.75*graze*graze)*shine*1.4;
          lit+=vec3(1.,.95,.86)*pow(max(0.,dot(r,-beam)),26.)*cone*1.6*shine;
        }
        // Reflective tape throws the light straight back.
        lit+=tone*tape*cone*2.6+tone*glow;
        gl_FragColor=vec4(aerial(lit,at),.78);
      }`
  })
}

// A box lorry, jackknifed across the whole road.
export function lorry(game){
  const root=new T.Group(),u=game.u,box=(w,h,l,x,y,z,m)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,l),m);b.position.set(x,y,z);root.add(b);return b}
  const white=surface(u,0xa9aaa4,{panel:1,shine:.7}),dark=surface(u,0x101114,{shine:.35}),blue=surface(u,0x20364c,{shine:1}),glass=surface(u,0x07090c,{shine:1.6}),tail=surface(u,0xff1a0c,{glow:.55}),marker=surface(u,0xff9a2e,{glow:.75}),iron=surface(u,0x2c2e31,{shine:.8}),red=surface(u,0xd92014,{tape:1}),pale=surface(u,0xf2f2ea,{tape:1}),amber=surface(u,0xff8a12,{glow:1.4}),steel=surface(u,0x6d7074)
  const guard=[]
  box(2.5,2.72,7.4,0,2.52,1.1,white)
  for(let i=0;i<11;i++)for(const x of [-1.257,1.257])box(.014,2.62,.045,x,2.5,-2.4+i*.7,white)
  // Extrusions along the roof and the sill, corner posts, doors with their lock rods.
  for(const x of [-1.262,1.262]){box(.05,.10,7.42,x,3.86,1.1,steel);box(.045,.13,7.42,x,1.19,1.1,iron);for(const z of [-2.58,4.78])box(.06,2.74,.07,x,2.52,z,steel)}
  for(const x of [-.86,-.42,.42,.86])box(.035,2.5,.035,x,2.5,4.83,iron)
  box(.03,2.6,.02,0,2.5,4.81,iron)
  for(const x of [-1.05,1.05]){box(.34,.13,.05,x,1.02,4.72,tail);box(.07,.62,.07,x*.82,.68,-1.55,iron)}
  // Small marker lamps down the sill, mudguards over the axles, tanks and boxes hung under the floor.
  for(const x of [-1.285,1.285])for(let i=0;i<5;i++)box(.02,.045,.09,x,1.105,-2.1+i*1.6,marker)
  for(const x of [-1.04,1.04]){for(const [z,l] of [[-3.6,1.14],[3.1,2.4]])box(.34,.045,l,x,1.055,z,dark);box(.30,.42,.03,x,.52,4.36,dark)}
  box(2.1,.16,.14,0,.92,-1.2,iron);box(2.1,.14,.12,0,.62,2.5,iron);box(2.1,.14,.12,0,.62,3.7,iron)
  for(const x of [-.86,.86])box(.52,.5,1.1,x,.70,-.35,iron)
  for(const x of [-1.262,1.262]){
    for(let i=0;i<18;i++)box(.012,.075,.4,x,1.26,-2.38+i*.41,i%2?pale:red)
    const rail=box(.02,.36,3.1,x,.72,1.6,steel);rail.userData.x=x;guard.push(rail)
    for(const z of [-2.5,4.7])box(.03,.12,.2,x,1.08,z,amber)
  }
  box(1,.24,8.6,0,.98,.2,dark)
  box(2.34,1.62,1.75,0,1.72,-3.75,blue);box(2.28,.8,1.4,0,2.86,-3.6,blue)
  box(2.06,.72,.05,0,2.5,-4.645,glass);for(const x of [-1.176,1.176])box(.03,.66,.86,x,2.46,-3.86,glass)
  box(2.36,.42,.2,0,.78,-4.66,dark);for(const x of [-.9,.9])box(.36,.2,.05,x,.95,-4.78,pale)
  // A tyre with rounded shoulders, a dished rim sunk into it, ten hand holes and a hub.
  const turned=(p,n)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n).rotateZ(Math.PI/2)
  const tyre=turned([[.27,-.14],[.36,-.155],[.455,-.15],[.49,-.125],[.50,-.08],[.50,-.03],[.488,-.028],[.488,-.018],[.50,-.016],[.50,.016],[.488,.018],[.488,.028],[.50,.03],[.50,.08],[.49,.125],[.455,.15],[.36,.155],[.27,.14]],36)
  const rim=turned([[0,.075],[.075,.075],[.085,.045],[.15,.035],[.19,.055],[.245,.06],[.262,.135],[.28,.14]],32),hole=new T.CylinderGeometry(.022,.022,.02,10).rotateZ(Math.PI/2)
  for(const z of [-3.6,2.5,3.7])for(const x of [-1.04,1.04]){
    const w=new T.Group(),h=new T.Mesh(rim,iron);w.position.set(x,.5,z);w.add(new T.Mesh(tyre,dark),h)
    for(let i=0;i<10;i++){const o=new T.Mesh(hole,dark),a=i*Math.PI/5;o.position.set(-.058,Math.cos(a)*.215,Math.sin(a)*.215);w.add(o)}
    // The rim is turned facing one way; the other side of the lorry is its mirror image.
    if(x>0)w.rotation.y=Math.PI
    root.add(w)
  }
  root.traverse(o=>{o.layers.set(2);o.layers.enable(8)})
  root.name='Lorry';root.visible=false
  game.scene.add(root)
  const way=new T.Vector3(0,0,1),lamps=glare(game,{at:{value:root.position},way:{value:way},size:.9,up:.95,front:4.85,power:1.5})
  return {root,shape:[[-1.25,-4.8],[1.25,-4.8],[1.25,4.7],[-1.25,4.7]],
    /** Coming at you, in your lane, with everything lit. */
    come(d,l,speed){Object.assign(this,{d,l,speed,moving:true});root.visible=true;this.roll(0)},
    roll(dt){
      this.d-=this.speed*dt;roadPoint(this.d,this.l,0,root.position)
      const a=heading(this.d);root.rotation.set(0,Math.PI-a,0,'YXZ');way.set(-Math.sin(a),0,Math.cos(a));lamps.show(root.visible)
    },
    stand(d){
      this.moving=false;this.at=d;lamps.show(false)
      for(const g of guard){g.position.x=g.userData.x;g.position.y=.72;g.rotation.z=0}
      roadPoint(d,.2,0,root.position)
      root.rotation.set(0,-heading(d)+1.38,0,'YXZ');root.visible=true
    },
    lit:0,
    /** Struck in the side: it is shunted, rocks on its springs, and the guard rail folds in. t is seconds since. */
    knock(t,push=1){
      const a=heading(this.at),k=.38*push*(1-Math.exp(-t*9))
      roadPoint(this.at+k,.2,0,root.position)
      root.rotation.set(0,-a+1.38,.052*push*Math.sin(t*8.5)*Math.exp(-t*1.9),'YXZ')
      const e=Math.min(1,t/.07);for(const g of guard){g.position.x=g.userData.x*(1-.62*e);g.position.y=.72+.1*e;g.rotation.z=Math.sign(g.userData.x)*.7*e}
    },
    blink(t){this.lit=t%.8<.42?1:.05;amber.uniforms.glow.value=this.lit*1.5},
    hide(){root.visible=false;this.moving=false;lamps.show(false)}}
}

// The good ones: a tin of colouring pencils, coming open in the air.
export function pencils(game){
  const root=new T.Group(),parts=[]
  const colours=[0xffbf2e,0xe5402f,0x2f77d0,0x38a35a,0xf07f22,0x8a4bb8,0x22b0b8,0xe86aa0,0x7a4a2b,0x1d1d20,0x9bc53d,0xf4e04d]
  const matter=colour=>new T.ShaderMaterial({uniforms:{tone:{value:new T.Color(colour).convertLinearToSRGB()},flash:{value:0}},
    vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 tone;uniform float flash;varying vec3 n;void main(){float k=max(0.,dot(normalize(n),normalize(vec3(.25,.5,.8))));gl_FragColor=vec4(tone*(.10+.62*k+flash*.5)+pow(k,24.)*.22,1.);}'})
  const wood=matter(0xd8a870),mats=[wood]
  const body=new T.CylinderGeometry(.0042,.0042,.135,6),cut=new T.ConeGeometry(.0042,.017,12).translate(0,.076,0),tip=new T.ConeGeometry(.0017,.0068,8).translate(0,.0812,0)
  let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  const add=(o,x,y,z,vx,vy,vz)=>{root.add(o);parts.push({o,p:new T.Vector3(x,y,z),v:new T.Vector3(vx,vy,vz),spin:new T.Vector3(rnd()*5-2.5,rnd()*5-2.5,rnd()*5-2.5),r:new T.Euler(rnd()*3,rnd()*3,rnd()*3)})}
  for(let i=0;i<20;i++){
    const m=matter(colours[i%colours.length]),o=new T.Group();mats.push(m)
    o.add(new T.Mesh(body,m),new T.Mesh(cut,wood),new T.Mesh(tip,m))
    add(o,.02+rnd()*.28,-.31+rnd()*.08,-.5-rnd()*.24,-.36+rnd()*.36,.36+rnd()*.42,-.12+rnd()*.24)
  }
  const tin=matter(0x3d6fa8);mats.push(tin)
  add(new T.Mesh(new T.BoxGeometry(.16,.012,.09),tin),.3,-.33,-.6,.05,.42,-.05)
  add(new T.Mesh(new T.BoxGeometry(.16,.006,.09),tin),.22,-.27,-.56,-.2,.7,.08)
  root.traverse(o=>{o.layers.set(2);o.frustumCulled=false})
  root.name='Pencils';root.visible=false
  game.scene.add(root)
  return {root,age:0,
    throw(){
      this.age=0;root.visible=true
      for(const q of parts){q.p0??=q.p.clone();q.v0??=q.v.clone();q.r0??=q.r.clone();q.p.copy(q.p0);q.v.copy(q.v0);q.r.copy(q.r0)}
    },
    /** The car has stopped. The pencils have not. */
    burst(){
      const t=this.age;this.age=0
      for(const {p,v,spin,r} of parts){
        p.set(p.x+v.x*t,p.y+v.y*t-.62*t*t,p.z+v.z*t);r.set(r.x+spin.x*t,r.y+spin.y*t,r.z+spin.z*t)
        v.set(v.x*.6-p.x*.5,.35+v.y*.3,-1.9+v.z*2);spin.multiplyScalar(1.5).clampScalar(-9,9)
      }
    },
    /** t in slowed seconds. Placed against the camera each frame. */
    step(dt,camera,flash=0){
      this.age+=dt
      if(!root.visible)return
      const t=this.age
      root.position.copy(camera.position);root.quaternion.copy(camera.quaternion)
      for(const {o,p,v,spin,r} of parts){
        o.position.set(p.x+v.x*t,p.y+v.y*t-.62*t*t,Math.min(p.z+v.z*t,-.36))
        o.rotation.set(r.x+spin.x*t,r.y+spin.y*t,r.z+spin.z*t)
      }
      for(const m of mats)m.uniforms.flash.value=flash
      root.updateMatrixWorld(true)
    },
    hide(){root.visible=false}}
}

// Water off sliding tyres, and steam from a broken radiator. Each puff is lit by
// what is near it: your beams, your tail lamps, the lorry's amber, the lightning.
export function mist(game,most=240){
  const geo=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2)
  geo.index=quad.index;geo.attributes.position=quad.attributes.position
  const place=new T.InstancedBufferAttribute(new Float32Array(most*4),4).setUsage(T.DynamicDrawUsage),tone=new T.InstancedBufferAttribute(new Float32Array(most*4),4).setUsage(T.DynamicDrawUsage),form=new T.InstancedBufferAttribute(new Float32Array(most*2),2).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('place',place);geo.setAttribute('tone',tone);geo.setAttribute('form',form)
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
    vertexShader:'attribute vec4 place,tone;attribute vec2 form;varying vec4 c;varying vec2 q;varying float seed;void main(){q=position.xy;seed=form.x;float a=form.y,co=cos(a),si=sin(a);vec4 e=viewMatrix*vec4(place.xyz,1.);e.xy+=mat2(co,si,-si,co)*q*place.w;c=tone;c.a*=smoothstep(.25,1.4,-e.z);gl_Position=projectionMatrix*e;}',
    fragmentShader:`varying vec4 c;varying vec2 q;varying float seed;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){
        vec2 p=q*1.7+seed*37.;float w=n(p*1.4)*.55+n(p*3.1)*.3+n(p*6.7)*.15;
        float a=smoothstep(1.,.15,length(q)+(w-.5)*.95)*(.35+.9*w)*c.a;
        gl_FragColor=vec4(c.rgb*(.7+.6*w)*a,a);
      }`}))
  mesh.frustumCulled=false;mesh.renderOrder=130;mesh.layers.set(2);mesh.visible=false;mesh.name='Spray';geo.instanceCount=0
  game.scene.add(mesh)
  const live=[],to=new T.Vector3(),hot=new T.Vector3()
  return {mesh,
    puff(p,v,o){if(live.length>=most)live.shift();live.push({p:p.clone(),v:v.clone(),age:0,size:.2,grow:1.4,life:.8,thick:.35,fall:2.2,drag:1.8,seed:Math.random(),turn:Math.random()*6.28,...o})},
    step(dt,flash=0,amber=0){
      const u=game.u,lamp=u.playerPos.value,way=u.playerDir.value,tail=u.brakePower.value,hazard=u.hazardPos.value
      let i=0
      for(let k=live.length-1;k>=0;k--)if((live[k].age+=dt)>=live[k].life)live.splice(k,1)
      for(const q of live){
        const e=Math.exp(-q.drag*dt);q.v.multiplyScalar(e);q.v.y-=q.fall*dt;q.p.addScaledVector(q.v,dt)
        if(q.p.y<lamp.y+.05){q.p.y=lamp.y+.05;q.v.y=0}
        const t=q.age/q.life,size=q.size+q.grow*(1-Math.exp(-q.age*2.4))
        to.copy(q.p).sub(lamp);to.y-=.6;const far=Math.max(.6,to.length()),face=to.dot(way)/far
        const beam=.62*Math.max(0,(face-.62)/.38)**2*Math.min(1,far/3.2)/(1+far*far/90)+.03,red=(.16+.34*tail)*Math.max(0,-face-.2)/(1+far*far/7)
        const h=amber*.62/(1+hot.copy(q.p).sub(hazard).lengthSq()/14)
        place.setXYZW(i,q.p.x,q.p.y+size*.25,q.p.z,size)
        tone.setXYZW(i,.036+flash*.30+beam*1.+red+h,.043+flash*.34+beam*.97+red*.06+h*.46,.058+flash*.42+beam*.9+red*.03+h*.09,q.thick*Math.min(1,q.age/.03)*(1-t)**1.3)
        form.setXY(i,q.seed,q.turn+q.age*(q.seed-.5)*1.6);i++
      }
      geo.instanceCount=i;mesh.visible=i>0;place.needsUpdate=tone.needsUpdate=form.needsUpdate=true
    },
    clear(){live.length=0;mesh.visible=false}}
}

// Safety glass does not break into knives. It turns to a cloud of blunt green-white
// crumbs that fills the cabin, then hangs and falls. Placed against the camera.
export function crumbs(game,count=6500){
  const u={t:{value:9},lit:{value:new T.Vector3(1,1,1)}},cube=new T.BoxGeometry(1,.7,.55),geo=new T.InstancedBufferGeometry()
  geo.index=cube.index;geo.attributes.position=cube.attributes.position;geo.attributes.normal=cube.attributes.normal
  let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,from=[],kick=[],spin=[]
  for(let i=0;i<count;i++){
    const x=(rnd()-.5)*1.3,y=rnd(),near=rnd()**1.5
    // It starts as the windscreen, bursts inwards, and the finest of it hangs.
    from.push(x,-.20+y*.52,-.86+y*.36)
    kick.push(x*1.1+(rnd()-.5)*2.2,(rnd()-.42)*2.2,.6+6.4*near)
    spin.push(rnd()*6.28,rnd()*30-15,.0014+.0052*rnd()**2.8,1.8+5*rnd())
  }
  const put=(n,a,k)=>geo.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(a),k))
  put('from',from,3);put('kick',kick,3);put('spin',spin,4)
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,
    vertexShader:`uniform float t;attribute vec3 from,kick;attribute vec4 spin;varying vec3 n;varying float seen;
      void main(){
        // Too close to the eye it would only be a blur, so it shrinks away instead.
        float k=spin.w,carry=(1.-exp(-k*t))/k,a=spin.x+spin.y*carry*2.;
        vec3 c=from+kick*carry;c.y-=4.9*t*t*.55/(1.+k*t*.35);
        vec3 ax=normalize(vec3(sin(spin.x*3.),cos(spin.x*5.),sin(spin.x*7.)+.2));
        seen=smoothstep(-.09,-.20,c.z)*smoothstep(0.,.004,t);vec3 p=position*spin.z*seen;p=p*cos(a)+cross(ax,p)*sin(a)+ax*dot(ax,p)*(1.-cos(a));
        vec3 q=normal;q=q*cos(a)+cross(ax,q)*sin(a)+ax*dot(ax,q)*(1.-cos(a));n=q;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(c+p,1.);
      }`,
    fragmentShader:`uniform vec3 lit;varying vec3 n;varying float seen;
      void main(){
        vec3 v=normalize(n);float k=max(0.,dot(v,normalize(vec3(.2,.55,.8)))),g=pow(max(0.,v.z),14.);
        gl_FragColor=vec4(vec3(.50,.62,.57)*lit*(.25+.75*k)+lit*g*2.2,.04);
      }`}))
  mesh.frustumCulled=false;mesh.renderOrder=150;mesh.layers.set(2);mesh.visible=false;mesh.name='Windscreen'
  game.scene.add(mesh)
  return {mesh,burst(){u.t.value=0;mesh.visible=true},
    step(dt,camera,light=1,amber=0){
      if(!mesh.visible)return
      u.t.value+=dt;u.lit.value.set(.95*light+.95*amber,1.05*light+.55*amber,1.1*light+.2*amber)
      mesh.position.copy(camera.position);mesh.quaternion.copy(camera.quaternion);mesh.updateMatrixWorld(true)
    },
    hide(){mesh.visible=false}}
}

// The way out: a bright doorway at the end of the last tunnel.
export function doorway(game,d){
  const m=new T.Mesh(new T.PlaneGeometry(11,8),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{k:{value:0}},
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float k;varying vec2 u;void main(){float r=length(u*vec2(.9,1.));gl_FragColor=vec4(vec3(1.,.985,.94)*1.25,k*(1.-smoothstep(.55,1.05,r)));}'}))
  roadPoint(d,0,2.6,m.position);m.rotation.y=-heading(d);m.layers.set(2);m.visible=false;m.name='Doorway'
  game.scene.add(m)
  return {light(k){m.visible=k>0;m.material.uniforms.k.value=k}}
}

// Your own headlamps, for any camera that looks into them. The car's lenses are
// drawn as glass; in rain and fog what a lens sees is mostly the glare around it.
export function glare(game,{at:spot=game.u.playerPos,way=game.u.playerDir,size=.62,up=.66,front=2.12,power=1}={}){
  const u={...game.u,lampSpot:spot,lampWay:way,lampPower:{value:power}},geo=new T.BufferGeometry(),at=[],corner=[]
  for(const x of [-size,size])for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){at.push(x,up,-front);corner.push(a,b)}
  geo.setAttribute('position',new T.Float32BufferAttribute(at,3));geo.setAttribute('corner',new T.Float32BufferAttribute(corner,2))
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,...light,
    vertexShader:`uniform vec3 lampSpot,lampWay;uniform vec4 night;uniform float lampPower;attribute vec2 corner;varying vec2 q;varying float power;
      void main(){
        vec3 side=vec3(-lampWay.z,0.,lampWay.x),p=lampSpot+side*position.x+vec3(0.,position.y,0.)-lampWay*position.z;
        vec3 way=normalize(cameraPosition-p);
        float face=dot(way,lampWay);
        power=lampPower*night.x*smoothstep(.02,.75,face)*(.35+.65*pow(max(0.,face),6.));
        vec4 e=viewMatrix*vec4(p+way*.35,1.);
        float reach=.85+.03*length(cameraPosition-p);
        e.xy+=corner*vec2(3.1,1.7)*reach*(power>0.?1.:0.);q=corner*vec2(3.1,1.7);
        gl_Position=projectionMatrix*e;
      }`,
    fragmentShader:`varying vec2 q;varying float power;
      void main(){
        float r=length(q);
        // A small hot core, the wet haze around it, and the thin star an iris cuts out of a point of light.
        float a=atan(q.y,q.x)+.21,star=pow(abs(cos(a*4.)),90.)*.8+pow(abs(cos(a*4.+.4)),240.)*.4;
        float c=2.4*exp(-r*r*170.)+.46*exp(-r*11.)+.10*exp(-r*2.7)+star*.30*exp(-r*4.6)+.10*exp(-abs(q.y)*60.-abs(q.x)*1.7);
        c*=smoothstep(1.7,1.0,r*.62+abs(q.y)*.38);
        gl_FragColor=vec4(vec3(1.,.95,.85)*c*power,1.);
      }`}))
  mesh.frustumCulled=false;mesh.renderOrder=140;mesh.layers.set(2);mesh.visible=false;mesh.name='Headlamp glare'
  game.scene.add(mesh)
  return {show:on=>{mesh.visible=on}}
}

// Leaves torn off the trees, driven along the road in front of the storm.
export function litter(game,many=260){
  const base=new T.PlaneGeometry(.20,.13),geo=new T.InstancedBufferGeometry();geo.index=base.index;geo.attributes.position=base.attributes.position
  const seed=new Float32Array(many*4);for(let i=0;i<seed.length;i++)seed[i]=Math.random()
  geo.setAttribute('seed',new T.InstancedBufferAttribute(seed,4));geo.instanceCount=many
  const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:game.u,side:T.DoubleSide,
    vertexShader:`uniform vec4 offEdge;uniform vec3 playerPos;uniform float clock;attribute vec4 seed;varying vec3 tone;varying vec2 at;
      void main(){
        float t=clock*(.10+.10*seed.w)+seed.x,k=fract(t),turn=clock*(5.+9.*seed.y)+seed.z*40.;
        vec2 e=offEdge.xy,side=vec2(-e.y,e.x);
        // From the foot of the wall out over the road, rising and tumbling as it goes.
        float s=mix(12.,-78.,k),l=(seed.y-.5)*46.+5.*sin(t*9.+seed.z*20.),h=.25+(1.+10.*seed.z*seed.z)*sin(k*3.1416)+.6*sin(turn*.4);
        vec2 p=e*(offEdge.z-s)+side*(dot(playerPos.xz,side)+l);
        float a=cos(turn),b=sin(turn),c=cos(turn*.7+seed.x*9.),d=sin(turn*.7+seed.x*9.);
        vec3 q=vec3(position.x*a,position.x*b*c-position.y*d,position.x*b*d+position.y*c)*(.5+.7*seed.w)*smoothstep(3.,14.,distance(cameraPosition,vec3(p.x,playerPos.y,p.y)));
        tone=mix(vec3(.42,.20,.05),vec3(.62,.42,.10),seed.w)*(.55+.6*abs(b));at=position.xy*vec2(10.,15.4);
        gl_Position=projectionMatrix*viewMatrix*vec4(vec3(p.x,playerPos.y+max(.06,h),p.y)+q,1.);
      }`,
    fragmentShader:'varying vec3 tone;varying vec2 at;void main(){if(at.x*at.x+abs(at.y)*.9>1.)discard;gl_FragColor=vec4(tone,.78);}'}))
  m.frustumCulled=false;m.layers.set(2);m.visible=false;m.name='Leaves before the storm';game.scene.add(m)
  if(game.u.smoke&&!game.u.smoke.value)game.u.smoke.value=billows()
  return {show(on){m.visible=on}}
}
// One small block of tiling cloud: three sizes of swelling in three channels.
function billows(n=48){
  const data=new Uint8Array(n*n*n*4),cells=[4,6,8].map(c=>{const r=new Float32Array(c*c*c);for(let i=0;i<r.length;i++)r[i]=Math.random();return {c,r}})
  const ease=x=>x*x*(3-2*x)
  const value=({c,r},x,y,z)=>{ // smooth noise that wraps
    const X=x*c,Y=y*c,Z=z*c,i=Math.floor(X),j=Math.floor(Y),k=Math.floor(Z),u=ease(X-i),v=ease(Y-j),w=ease(Z-k),g=(a,b,d)=>r[(a%c)+(b%c)*c+(d%c)*c*c]
    const mix=(a,b,t)=>a+(b-a)*t
    return mix(mix(mix(g(i,j,k),g(i+1,j,k),u),mix(g(i,j+1,k),g(i+1,j+1,k),u),v),mix(mix(g(i,j,k+1),g(i+1,j,k+1),u),mix(g(i,j+1,k+1),g(i+1,j+1,k+1),u),v),w)
  }
  let q=0
  for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const a=x/n,b=y/n,c=z/n
    for(const s of cells){
      // Folded noise makes round, cauliflower heads instead of fog.
      const f=1-Math.abs(value(s,a,b,c)*2-1),g=1-Math.abs(value(s,(a*2)%1,(b*2)%1,(c*2)%1)*2-1)
      data[q++]=255*Math.min(1,f*.68+g*.32)
    }
    data[q++]=255
  }
  const t=new T.Data3DTexture(data,n,n,n);t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true
  return t
}
