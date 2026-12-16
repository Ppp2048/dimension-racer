import {AudioListener,PositionalAudio,Vector3,type Camera} from 'three';
import {dimensions,type Dimension} from '../../route-graph/graph';
import type {Drive} from '../../jolt-vehicle-integration/drive';
import {anchors,rate,type Bank} from './bank';
import type {Powertrain} from './signal';

export const levels={master:78,engine:88,environment:60,effects:78};
export type Levels=typeof levels;
export const channels=Object.keys(levels) as (keyof Levels)[];
const beds=['leaves','ruins','sky','paper','digital'];
const unit=(x:number)=>Math.max(0,Math.min(x,1));
const halfPi=Math.PI/2;

class Voice {
  readonly volume:GainNode;
  readonly source:AudioBufferSourceNode;
  level=0;
  pitch=1;
  constructor(ctx:AudioContext,buffer:AudioBuffer,out:AudioNode,start:number){
    this.source=ctx.createBufferSource();
    this.source.buffer=buffer;
    this.source.loop=true;
    this.volume=ctx.createGain();
    this.volume.gain.value=0;
    this.source.connect(this.volume).connect(out);
    this.source.start(start);
  }
  set(now:number,level:number,pitch=1){
    if(this.level!==level){
      this.volume.gain.setTargetAtTime(level,now,.026);
      this.level=level;
    }
    if(level>0&&Math.abs(pitch-this.pitch)>.0008){
      this.source.playbackRate.setTargetAtTime(pitch,now,.015);
      this.pitch=pitch;
    }
  }
}

// Render data in parallel with the garage. No audio context, output or devices here.
let prepared:Promise<Bank|undefined>|undefined;
export function prepareBank(){
  return prepared??=new Promise<Bank|undefined>(resolve=>{
    const worker=new Worker(new URL('./render.worker.ts',import.meta.url),{type:'module'});
    worker.onmessage=({data}:MessageEvent<Bank>)=>{worker.terminate();resolve(data)};
    worker.onerror=()=>{worker.terminate();resolve(undefined)};
  });
}

// Construct only from a user gesture. One graph and one PCM bank per page.
export class VehicleAudio {
  private listener=new AudioListener();
  private ctx=this.listener.context;
  private motor=new PositionalAudio(this.listener);
  private rear=new Vector3();
  private engine=this.ctx.createGain();
  private effects=this.ctx.createGain();
  private environment=this.ctx.createGain();
  private gate=this.ctx.createGain();
  private gateBypass=this.ctx.createGain();
  private block=this.ctx.createBiquadFilter();
  private cabin=this.ctx.createBiquadFilter();
  private outside=this.ctx.createBiquadFilter();
  private buffers:Record<string,AudioBuffer>={};
  private loops:Record<string,Voice>={};
  private pull:Voice[]=[];
  private coast:Voice[]=[];
  private active=false;
  private inside?:boolean;
  private running=false;
  private ready=false;
  private bed?:Dimension;
  private sleep=0;
  private startTime=0;
  private counts:Record<string,number>={};

  constructor(){
    const c=this.ctx;
    void c.resume();
    const compressor=c.createDynamicsCompressor();
    compressor.threshold.value=-9;
    compressor.knee.value=6;
    compressor.ratio.value=8;
    compressor.attack.value=.003;
    compressor.release.value=.12;
    this.listener.setFilter(compressor);
    this.gate.gain.value=0;
    this.gate.connect(this.engine);
    this.gateBypass.connect(this.engine);
    this.motor.setNodeSource(this.engine.connect(this.block));
    this.motor.setRefDistance(5).setRolloffFactor(.25);
    this.effects.connect(this.cabin).connect(this.listener.getInput());
    this.environment.connect(this.outside).connect(this.listener.getInput());
    for(const filter of [this.block,this.cabin,this.outside])filter.Q.value=-3;

    void prepareBank().then(data=>{
      prepared=undefined;
      if(!data){console.warn('Vehicle audio bank failed to render');return}
      for(const [key,pcm] of Object.entries(data)){
        const b=c.createBuffer(1,pcm.length,rate);
        b.getChannelData(0).set(pcm);
        this.buffers[key]=b;
      }
      const start=c.currentTime+.02;
      const loop=(name:string,out:AudioNode)=>this.loops[name]=new Voice(c,this.buffers[name],out,start);
      for(const rpm of anchors){
        this.pull.push(loop('pull'+rpm,this.gate));
        this.coast.push(loop('coast'+rpm,this.gate));
      }
      loop('spool',this.gate);
      for(const name of ['road','brake','tyre'])loop(name,this.effects);
      for(const name of beds)loop(name,this.environment);
      for(const side of ['L','R']){
        const pan=c.createStereoPanner();
        pan.pan.value=side==='L'?-.77:.77;
        loop('wind'+side,pan);
        pan.connect(this.environment);
      }
      this.ready=true;
    });
  }

  volumes(v:Levels,enabled:boolean){
    const t=this.ctx.currentTime;
    this.listener.gain.gain.setTargetAtTime(enabled?.76*unit(v.master/100):0,t,.018);
    this.engine.gain.setTargetAtTime(unit(v.engine/100),t,.018);
    this.effects.gain.setTargetAtTime(unit(v.effects/100),t,.018);
    this.environment.gain.setTargetAtTime(unit(v.environment/100),t,.018);
  }

  private play(key:string,out:AudioNode,amount:number,pitch=1){
    const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
    source.buffer=this.buffers[key];
    source.playbackRate.value=pitch;
    gain.gain.value=amount;
    source.connect(gain).connect(out);
    source.onended=()=>{source.disconnect();gain.disconnect()};
    source.start();
    this.counts[key]=(this.counts[key]??0)+1;
  }

  // Keep the shutdown transient audible after the continuous loops fade.
  state(active:boolean,end=false){
    clearTimeout(this.sleep);
    this.active=active;
    const t=this.ctx.currentTime;
    this.gateBypass.gain.setTargetAtTime(active?1:0,t,.02);
    if(active||end&&this.running)void this.ctx.resume();
    if(!active){
      this.gate.gain.setTargetAtTime(0,t,.024);
      for(const voice of Object.values(this.loops))voice.set(t,0);
      if(end&&this.running){
        this.play('stop',this.engine,.87);
        this.running=false;
      }
      this.sleep=window.setTimeout(()=>void this.ctx.suspend(),end?1160:350);
    }
  }

  update(d:Drive,s:Powertrain,camera:Camera,cockpit:boolean){
    if(!this.ready||!this.active){s.clearEvents();return}
    const t=this.ctx.currentTime;
    // Camera-space coordinates avoid teleporting the Web Audio listener between worlds.
    this.rear.set(0,-.16,-1.47).applyQuaternion(d.car.pose.q).add(d.car.pose.p)
      .applyMatrix4(camera.matrixWorldInverse);
    const pan=this.motor.panner;
    pan.positionX.setTargetAtTime(this.rear.x,t,.04);
    pan.positionY.setTargetAtTime(this.rear.y,t,.04);
    pan.positionZ.setTargetAtTime(this.rear.z,t,.04);
    if(this.inside!==cockpit){
      this.inside=cockpit;
      this.block.frequency.setTargetAtTime(cockpit?1430:9800,t,.1);
      this.cabin.frequency.setTargetAtTime(cockpit?2300:9700,t,.1);
      this.outside.frequency.setTargetAtTime(cockpit?810:8900,t,.1);
      this.motor.gain.gain.setTargetAtTime(cockpit?.78:1.12,t,.1);
    }
    if(!this.running){
      this.running=true;
      this.startTime=t;
      if(s.speed<1.2)this.play('start',this.gateBypass,.82);
      else this.startTime-=1;
    }
    const open=unit((t-this.startTime-.26)/.25);
    this.gate.gain.setTargetAtTime(open,t,.018);
    const rpm=s.rpm,load=s.load,rev=rpm/7200;
    // Equal-power interpolation in log pitch, plus a separate load crossfade.
    let lo=0;
    while(lo<anchors.length-2&&anchors[lo+1]<rpm)lo++;
    const x=unit(Math.log(rpm/anchors[lo])/Math.log(anchors[lo+1]/anchors[lo]));
    const drive=Math.sin(load*halfPi),lift=Math.cos(load*halfPi);
    for(let i=0;i<anchors.length;i++){
      const weight=i===lo?Math.cos(x*halfPi):i===lo+1?Math.sin(x*halfPi):0;
      this.pull[i].set(t,weight*drive*(.76+.21*rev)*(1-.45*s.shiftCut),rpm/anchors[i]);
      this.coast[i].set(t,weight*lift*(.64+.15*rev),rpm/anchors[i]);
    }
    this.loops.spool.set(t,.28*s.boost,.58+.94*s.boost+.27*rev);
    if(s.shifts){
      this.play('shift',this.gate,.67,1+.08*s.gear);
      if(s.throttle>.5)this.play('exhaust',this.gate,.54,.96+.1*rev);
    }
    if(s.vent){
      this.play('valve',this.gate,.87*s.vent,.9+.27*s.vent);
      this.play('exhaust',this.gate,.35*s.vent,.81+.25*rev);
    }
    if(s.strike)this.play('impact',this.effects,.48+1.16*s.strike,1.18-.42*s.strike);
    s.clearEvents();
    const speed=unit(s.speed/26),air=(cockpit?.39:.84);
    this.loops.road.set(t,.49*s.rolling,.62+.78*speed);
    this.loops.tyre.set(t,.89*s.slip,.86+.22*speed+.12*s.slip);
    this.loops.brake.set(t,.37*s.brake,.68+.48*speed);
    const wind=air*.54*speed**1.5;
    this.loops.windL.set(t,wind,.74+.44*speed);
    this.loops.windR.set(t,wind,.74+.44*speed);
    this.bed=d.course.dimension;
    const index=dimensions.indexOf(this.bed);
    for(let i=0;i<beds.length;i++)this.loops[beds[i]].set(t,i===index?air*.21:0);
  }

  inspect(){
    return {ready:this.ready,active:this.active,state:this.ctx.state,inside:this.inside,
      time:this.ctx.currentTime,events:this.counts,bed:this.bed,cutoff:this.block.frequency.value,
      gains:Object.fromEntries(Object.entries(this.loops).map(([k,v])=>[k,v.level]))};
  }
}
