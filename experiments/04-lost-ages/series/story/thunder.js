// Thunder, built the way the air builds it. A lightning channel is kilometres long
// and crooked, and all of it goes off at once. Every short piece sends one sharp
// N-shaped shock; near pieces arrive first and crack, far ones arrive late, dulled
// by the air, and roll. Hills then answer. Returns two channels of samples.
export function thunder({rate=44100,near=90,length=9,seed=1}={}){
  let r=seed*48271%2147483647
  const rnd=()=>(r=r*48271%2147483647)/2147483647,gauss=()=>rnd()+rnd()+rnd()+rnd()-2
  const n=Math.floor(rate*length),c=343,out=[new Float32Array(n),new Float32Array(n)]
  // Sorted by how far the sound has travelled, so each group shares one amount of air.
  const bands=[0,1,2,3,4,5].map(()=>[new Float32Array(n),new Float32Array(n)])
  const first=near/c
  function shock(x,y,z,power){
    const d=Math.hypot(x,y,z),at=Math.floor((d/c-first+.012)*rate)
    if(at<0||at>=n)return
    const band=bands[Math.max(0,Math.min(5,Math.floor(Math.log2(1+Math.max(0,d-near)/90)+Math.log2(1+near/260)*1.4)))],pan=Math.max(-1,Math.min(1,x/d*1.3))
    const wide=Math.floor(rate*(.0007+.0019*Math.sqrt(d/300)*(.6+.8*rnd()))),loud=power*(near/d)**.95
    const l=loud*Math.sqrt((1-pan)/2),q=loud*Math.sqrt((1+pan)/2)
    for(let i=0;i<wide&&at+i<n;i++){const v=1-2*i/wide;band[0][at+i]+=v*l;band[1][at+i]+=v*q}
  }
  function channel(x,y,z,dx,dy,dz,steps,power,forks){
    // A few long bends give the separate claps; small kinks give the tearing.
    let bx=dx,by=dy,bz=dz,left=0,strength=1
    for(let i=0;i<steps;i++){
      if(left--<=0){left=14+rnd()*46;bx=dx+gauss()*.75;by=dy+gauss()*.45;bz=dz+gauss()*.75;strength=.25+1.5*rnd()**2}
      const ux=bx+gauss()*.55,uy=by+gauss()*.4,uz=bz+gauss()*.55,m=3.2/Math.hypot(ux,uy,uz)
      x+=ux*m;y=Math.max(4,y+uy*m);z+=uz*m
      shock(x,y,z,power*strength*(.4+rnd()))
      if(forks&&rnd()<.012)channel(x,y,z,gauss()*1.2,-.35,gauss()*1.2,60+rnd()*160,power*.45,0)
    }
  }
  // From the ground beside you up into the cloud, then sideways through it for kilometres.
  channel(near*.35,2,near*.93,.1,1,.15,430,1,1)
  channel(near*.35+60,1250,near*.93+80,-.9,.05,.75,900,.85,1)
  channel(near*.35+60,1250,near*.93+80,.8,.04,.95,760,.7,1)
  const cut=[15000,6500,2900,1300,620,330]
  bands.forEach((b,k)=>b.forEach((x,ch)=>{
    const a=1-Math.exp(-2*Math.PI*cut[k]/rate);let p=0,q=0
    for(let i=0;i<n;i++){p+=a*(x[i]-p);q+=a*(p-q);out[ch][i]+=q}
  }))
  // The valley answers from both sides.
  const dry=out.map(x=>x.slice())
  for(const [t,g,swap,f] of [[.31,.34,1,1500],[.74,.27,0,900],[1.35,.24,1,560],[2.2,.19,0,380],[3.3,.13,1,280]]){
    const at=Math.floor(t*rate),a=1-Math.exp(-2*Math.PI*f/rate)
    for(let ch=0;ch<2;ch++){let p=0;const src=dry[swap?1-ch:ch];for(let i=0;i+at<n;i++){p+=a*(src[i]-p);out[ch][i+at]+=p*g*1.6}}
  }
  // The bends of the channel that happen to face you clap; the rest mutters between them.
  const close=near<200,claps=close?[[0,1.5,.16]]:[[.12+.5*rnd(),1,.5]]
  for(let t=.45+.5*rnd();t<length-1.4;t+=.55+1.25*rnd())claps.push([t,(close?1.1+1.5*rnd():.35+.75*rnd())*Math.exp(-t/(close?3.6:4.2)),.28+.75*rnd()])
  const roll=new Float32Array(n)
  for(const [t,g,fall] of claps){
    const a=Math.floor(t*rate),up=rate*(close&&t===0?.002:.03+.09*rnd())
    for(let i=a;i<Math.min(n,a+rate*fall*7);i++){const k=i-a;roll[i]+=g*Math.min(1,k/up)*Math.exp(-Math.max(0,k-up)/(rate*fall))}
  }
  for(const x of out)for(let i=0;i<n;i++)x[i]*=roll[i]+.085*Math.exp(-i/rate/4.5)
  // Small speakers cannot play the deepest part, so it is pressed gently into overtones they can.
  for(const x of out){
    let slow=0,peak=0
    for(let i=0;i<n;i++){slow+=.0021*(x[i]-slow);x[i]-=slow*.6;peak=Math.max(peak,Math.abs(x[i]))}
    let env=0
    for(let i=0;i<n;i++){
      const v=x[i]/peak;env=Math.max(Math.abs(v),env*(1-1/(rate*.22)))
      const lift=(env+.02)**-.16,y=Math.tanh(v*lift*2.1)
      x[i]=y*.9*Math.min(1,(n-i)/(rate*1.6))
    }
  }
  let top=0;for(const x of out)for(const v of x)top=Math.max(top,Math.abs(v))
  for(const x of out)for(let i=0;i<n;i++)x[i]*=.96/top
  return out
}
