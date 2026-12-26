import type {Course} from '../jolt-vehicle-integration/track.ts'
import type {Drive} from '../jolt-vehicle-integration/drive.ts'
import {isPass,random,smooth,noise,type Pass} from '../strada-adoption/playable/pass/route.ts'

export const trees=['Farnia','Maple','Birch','Abete','Cipresso']
export const span=100
export const district='human'
export function bindRegion(road:Course){
  // This Course is a fresh, private copy produced by Session. Only namespace this instance.
  if(road.lanes.length!==10||!road.lanes.every(isPass))throw Error('Expected the Phase 4 mountain course')
  const tag=(id:string)=>id.replace('living-wilds/',district+'/')
  for(const l of [...road.lanes,...road.exits(road.lanes.at(-1)!.road.to)]){
    const r=l.road;r.from=tag(r.from);r.to=tag(r.to);r.id=tag(r.id)
  }
  for(const h of road.hubs)h.id=tag(h.id)
  Object.assign(road,{dimension:district})
}
export function cursor(d:Drive){
  if(!isPass(d.lane)||String(d.course.dimension)!==district)throw Error('Foreign cursor')
  return d.course.lanes.slice(0,d.course.lanes.indexOf(d.lane)).reduce((s,l)=>s+l.length,d.s)
}
export function windows(station:number){
  const middle=Math.floor(station/span)
  return Array.from({length:9},(_,i)=>middle-4+i).filter(i=>i>=0&&i<39)
}

export type Site={kit:string,id:string,s:number,x:number,scale:number,yaw:number,rise:number}
export const town=(s:number)=>smooth(140,190,s)*(1-smooth(420,483,s))
export function terrain(s:number,x:number){
  const w=Math.max(0,Math.abs(x)-5.45)
  const slope=x<0?.53+.32*noise(s*.012,x*.035):-.88+.24*noise(s*.016,x*.08)
  const forest=smooth(760,825,s)*(1-smooth(1550,1640,s))+smooth(1950,2030,s)*(1-smooth(2950,3160,s))
  const h=w*((x>0?slope*(1-forest)+forest*.23:slope)+.19*noise(x*.21,s*.043))
  return h*(1-town(s)) + .018*w*town(s)
}
export function sites(pass:Pass,index:number):Site[]{
  const rng=random(pass.road.seed+index*539)
  const start=index*span,end=start+span,out:Site[]=[]
  const add=(kit:string,id:string,s:number,x:number,scale=1,yaw=0,rise=0)=>{
    if(s>=start&&s<end)out.push({kit,id,s,x,scale,yaw,rise})
  }
  for(let s=start;s<end;s+=4){
    if(s>=520&&s<760||s>=1192&&s<1396)continue
    for(const sign of [-1,1]){
      if(s%24===0&&town(s)<.1)add('Stradali','*',s,sign*5.07,1,sign===1?0:Math.PI)
      const k=pass.rows[s].k
      if(s%16===0&&Math.abs(k)>.007&&k*sign<0)add('Segnali',k>0?'right':'left',s,sign*5.52,1,-sign*.24)
      if(town(s)>.16){
        if(s%16===0)add('Villages','lamp',s,sign*5.85,1,sign*Math.PI/2)
        if(s%24===0)add('Villages','hortus',s,sign*6.6,1,Math.PI/2)
        if(s%20===0)add('Passo','Cipresso',s,sign*7.75,.62)
        continue
      }
      if(s>1810&&s<1896&&sign===1)continue
      const tight=s>2010&&s<2200
      if(sign<0&&s%12===0){
        const r=2.9+rng()*4.5
        add('Falesia','Falesia'+Math.floor(rng()*6),s,-(7.6+r),r,rng()*.5,.13*r)
      }
      if(s%20===0)add('Ivy','*',s,sign*7.9,1.27,rng()*5)
      if(s%8===0)add('Pietra','Pietra'+Math.floor(rng()*4),s,sign*(6.4+rng()),.47+rng()*.38,rng()*6)
      if(s%12===0)add('Argine','Argine'+Math.floor(rng()*3),s,sign*6.2,1.24,rng()*5)
      for(let i=0;i<4;i++)add('Sottobosco','Sottobosco'+Math.floor(rng()*3),s+rng()*4,sign*(5.56+rng()*1.92),.62+.73*rng(),rng()*6,-.04)
      const dense=sign<0||(s>787&&s<1640)||(s>1960&&s<2940)
      for(let j=0;j<(dense?3:1);j++){
        if(!dense&&rng()<.73)continue
        const x=10.6+j*8+rng()*4
        if(tight&&x>15)continue
        const species=rng()<.47?3:Math.floor(rng()*3)
        add('Passo',trees[species],s+4*rng(),sign*x,.64+.56*rng(),6.28*rng(),-.18)
      }
    }
  }
  for(const sign of [-1,1]){
    const names=sign<0?['Pineta','Fiori','Sole','Rosa','Stella','Alba']:['Rosa','Sole','Alba','Pineta','Fiori','Stella']
    for(let i=0;i<11;i++){
      const s=205+i*20+(sign>0?4:0)
      add('Villages',i===6&&sign<0?'Cappella':names[i%6],s,sign*(10.25+(i%3)*1.1),1,sign*-Math.PI/2,.1)
      if(i%2===0)add('Villages','bench',s+6,sign*8.4,1,sign*-Math.PI/2)
    }
  }
  add('Villages','Torre',316,-17,1,Math.PI/2)
  add('Segnali','town',162,6.9)
  add('Segnali','town',1160,6.9)
  add('Osservatorio','*',1850,24,1,-Math.PI/2,1)
  return out
}
