// Original deterministic PCM. The same code runs in a one-shot browser worker and in Node.
export const rate=24000;
export const anchors=[900,1800,3000,4500,6000,7200];
const tau=Math.PI*2, sin=Math.sin, exp=Math.exp;
export type Bank=Record<string,Float32Array>;

export function synthesize():Bank {
  const bank:Bank={};
  let seed=0x9115;
  function noise(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/2147483648-1;
  }
  // Damped pipe/body modes, driven by pressure impulses or noise.
  function mode(hz:number,width:number){
    const r=exp(-Math.PI*width/rate),a=2*r*Math.cos(tau*hz/rate);
    const b=(1-r*r)*.5;
    let y=0,z=0,x1=0,x2=0;
    return (x:number)=>{
      const v=b*(x-x2)+a*y-r*r*z;
      x2=x1;x1=x;
      z=y;y=v;
      return v;
    };
  }
  function clip(name:string,duration:number,rms:number,loop:boolean,sample:(t:number)=>number){
    const n=Math.round(duration*rate),over=loop?rate/4:0;
    const pcm=bank[name]=new Float32Array(n);
    // Crossfade overscan onto the head. The join follows the original waveform through n.
    for(let i=0;i<n+over;i++){
      const v=sample(i/rate);
      if(i<n)pcm[i]=loop?v:v*Math.min(1,i/96,(n-1-i)/650);
      else{
        const f=.5+.5*Math.cos(Math.PI*(i-n)/over);
        pcm[i-n]=pcm[i-n]*(1-f)+v*f;
      }
    }
    let mean=0,energy=0,peak=0;
    if(loop)for(const x of pcm)mean+=x/n;
    for(const x of pcm){energy+=(x-mean)**2;peak=Math.max(peak,Math.abs(x-mean))}
    const gain=Math.min(.93/peak,rms/Math.sqrt(energy/n));
    for(let i=0;i<n;i++)pcm[i]=(pcm[i]-mean)*gain;
  }

  // Three firings per revolution. Alternating banks have unequal header delay,
  // pulse energy and resonance. Fast pressure front followed by a slower rarefaction.
  for(const rpm of anchors)for(const power of [false,true]){
    const rev=rpm/7200,hit=[1.15,.57,.85,.63,1.04,.72];
    const box=mode(113,54),pipe=mode(225+42*rev,105),chest=mode(426,153);
    const induction=mode(890+rev*540,380),metal=mode(2610,780);
    let last=-1,level=0;
    clip((power?'pull':'coast')+rpm,2,power?.222:.178,true,t=>{
      const beat=t*rpm/20 + (.057-.029*rev)*sin(tau*2*t)+.016*sin(tau*5.5*t);
      const k=Math.floor(beat);
      if(last!==k){level=hit[k%6]*(1+noise()*(.35-.15*rev));last=k}
      const phase=beat-k;
      const age=phase*20/rpm-(k%2?.00029:.00004);
      const pulse=age<0?0:level*(1-exp(-age*13000))*exp(-age*(460+280*rev));
      const grit=noise()*(.039+(power?.96:.57)*pulse);
      const source=pulse+grit;
      const low=box(source)*1.35+pipe(source)*1.05;
      const growl=chest(source)*(power?1.23:.61)+induction(source)*(power?1.05:.4);
      const combustion=Math.tanh((low+growl)*(power?3.6:2.7));
      return combustion+.26*low+metal(grit)*(1.3+rev)+.19*grit+
        .19*sin(tau*beat/3)*sin(tau*beat/2)+
        .15*sin(tau*beat/2)+.11*sin(tau*beat*2/3);
    });
  }
  const intake=mode(1620,920),whistle=mode(4020,1050);
  clip('spool',2,.13,true,t=>intake(noise())+.42*whistle(noise())+
    .04*sin(tau*1583*t+.8*sin(tau*3*t))+.018*sin(tau*2331*t));
  const rumble=mode(104,85),gravel=mode(481,340),hiss=mode(1930,1240);
  clip('road',3,.16,true,t=>rumble(noise())+.53*gravel(noise())+.22*hiss(noise())+
    .013*sin(tau*57*t+.3*sin(tau*3*t)));
  for(const side of ['L','R']){
    const air=mode(192,153),gust=mode(650,616),top=mode(1840,1300);
    clip('wind'+side,4,.15,true,t=>(air(noise())+.48*gust(noise())+.17*top(noise()))*
      (1+.12*sin(tau*.75*t)+.05*sin(tau*1.25*t)));
  }
  const rubber=mode(864,81),skid=mode(1350,186),grind=mode(440,277);
  clip('tyre',2,.17,true,t=>(rubber(noise())+.69*skid(noise())+.43*grind(noise())+
    .041*sin(tau*927*t+6*sin(tau*8*t)+sin(tau*25*t)))*(.83+.17*sin(tau*16*t)));
  const pad=mode(3160,132),disc=mode(1590,590);
  clip('brake',2,.14,true,t=>pad(noise())+.65*disc(noise())+.025*sin(tau*2158*t+3*sin(tau*13*t)));

  for(const name of ['leaves','ruins','sky','paper','digital']){
    const breeze=mode(325,225),wash=mode(1430,850);
    clip(name,6,.14,true,t=>{
      const flicker=sin(tau*t/3),flutter=sin(tau*5*t);
      const air=breeze(noise())*(1+.27*flicker);
      const high=wash(noise());
      switch(name){
        case 'leaves':{
          const chirp=(t+.8)%3;
          return air+.67*high+.035*exp(-((chirp-.24)**2)*54)*sin(tau*(1950*chirp+490*chirp*chirp)+3*flutter);
        }
        case 'ruins':return air+.4*high+.12*sin(tau*83*t+flicker);
        case 'sky':return air+.14*high+.08*(sin(tau*294*t)+sin(tau*440*t+flicker));
        case 'paper':return air+.72*high*(1+flutter*flicker);
        default:return .74*air+.14*sin(tau*110*t)+.08*sin(tau*330*t+2*flutter)*flicker;
      }
    });
  }

  function burst(t:number,start:number,decay:number){
    return t<start?0:(1-exp(-(t-start)*1000))*exp(-(t-start)*decay);
  }
  const starter=mode(1340,550),block=mode(177,78);
  clip('start',1.16,.17,false,t=>{
    const crank=burst(t,0,5)+burst(t,.14,6)+burst(t,.29,8);
    const fire=Math.max(0,t-.34);
    return crank*(starter(noise())+.17*sin(tau*(390*t+120*t*t)))+
      block(noise())*(burst(t,0,25)+burst(t,.34,9))+
      burst(t,.34,3)*Math.tanh(2*sin(tau*(45*fire+4*(1-exp(-6*fire))))+.23*noise());
  });
  clip('stop',.91,.16,false,t=>exp(-4*t)*(Math.tanh(2.1*sin(tau*(48*t-27*t*t)))+
    block(noise()))+burst(t,.42,24)*(block(noise())+.25*noise()));
  const valve=mode(2300,1320);
  clip('valve',.69,.135,false,t=>burst(t,0,6)*(valve(noise())+.64*intake(noise()))*(1+.35*sin(tau*(20*t-10*t*t))));
  const gear=mode(310,100);
  clip('shift',.27,.16,false,t=>burst(t,0,23)*(gear(noise())+.2*noise())+
    burst(t,.052,20)*(block(noise())+.57*sin(tau*84*t)));
  clip('exhaust',.44,.13,false,t=>(burst(t,0,17)+.41*burst(t,.13,26)+.24*burst(t,.23,33))*
    (block(noise())+.8*sin(tau*103*t)+.45*noise()));
  const panel=mode(94,49),rattle=mode(625,280);
  clip('impact',.72,.14,false,t=>(burst(t,0,10)+.42*burst(t,.1,18)+.25*burst(t,.23,23))*
    (panel(noise())+rattle(noise())+.37*noise()+.53*sin(tau*62*t)));
  return bank;
}
