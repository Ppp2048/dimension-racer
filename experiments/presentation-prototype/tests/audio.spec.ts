import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {synthesize} from '../audio/bank';

test('all PCM loop seams stay within ordinary signal steps',()=>{
  const bank=synthesize();
  expect(Object.keys(bank)).toHaveLength(29);
  for(const [name,x] of Object.entries(bank)){
    let peak=0,delta=0,energy=0;
    for(let i=1;i<x.length;i++){
      delta=Math.max(delta,Math.abs(x[i]-x[i-1]));
      peak=Math.max(peak,Math.abs(x[i]));
      energy+=x[i]**2;
    }
    expect(peak,name).toBeLessThan(1);
    expect(energy/x.length,name).toBeGreaterThan(.001);
    expect(Math.abs(x[0]-x.at(-1)!),name).toBeLessThan(delta);
  }
});

test('gesture, starter, idle, load, shifts, lift, brakes, cockpit, slide, impact and shutdown',async({page:p})=>{
  test.setTimeout(130000);
  const errors:string[]=[];
  p.on('pageerror',e=>errors.push(e.message));
  // Test-only, silent parallel tap after the master compressor. No microphone.
  await p.addInitScript(()=>{
    const w=window as any;
    const create=AudioContext.prototype.createDynamicsCompressor;
    AudioContext.prototype.createDynamicsCompressor=function(){
      const out=create.call(this);
      w.recording=[];
      w.rate=this.sampleRate;
      const src=`class Tap extends AudioWorkletProcessor{
        constructor(){super();this.data=new Float32Array(4096);this.i=0}
        process(inputs){
          const [l,r=l]=inputs[0];
          if(l)for(let i=0;i<l.length;i++){
            this.data[this.i++]=(l[i]+r[i])*.5;
            if(this.i===4096){this.port.postMessage(this.data);this.i=0}
          }
          return true;
        }
      }
      registerProcessor("tap",Tap)`;
      const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
      this.audioWorklet.addModule(url).then(()=>{
        URL.revokeObjectURL(url);
        const tap=new AudioWorkletNode(this,'tap');
        tap.port.onmessage=e=>w.recording.push(e.data);
        out.connect(tap).connect(this.destination);
      });
      return out;
    };
  });
  await p.goto('/?test');
  await p.waitForSelector('[data-go=enter]');
  expect(await p.evaluate(()=>window.probe().audio)).toBeUndefined();
  await p.locator('[data-go=enter]').click();
  await p.waitForSelector('#speed');
  await p.waitForFunction(()=>window.probe().audio?.events.start===1);
  const samples:any[]=[];
  async function mark(label:string){
    const s=await p.evaluate(()=>{
      const {speed,motor,audio}=window.probe();
      return {speed,rpm:motor.rpm,gear:motor.gear,load:motor.load,slip:motor.slip,
        brake:motor.brake,time:audio.time,cutoff:audio.cutoff,events:audio.events,
        peakTyre:audio.gains.tyre,road:audio.gains.road,wind:audio.gains.windL,
        spool:audio.gains.spool,coast:audio.gains.coast900};
    });
    console.log(label,Math.round(s.rpm),s.gear,s.events);
    samples.push({label,...s});
    return s;
  }
  await p.waitForTimeout(1850);
  expect((await mark('idle')).coast).toBeGreaterThan(.5);
  await p.keyboard.down('w');
  await p.waitForFunction(()=>window.probe().motor.gear>=2&&window.probe().motor.boost>.52);
  const pull=await mark('acceleration');
  expect(pull.events.shift).toBeGreaterThan(0);
  expect(Math.min(pull.spool,pull.road,pull.wind)).toBeGreaterThan(0);
  await p.keyboard.up('w');
  await p.waitForFunction(()=>window.probe().audio.events.valve>0&&window.probe().motor.load<.08);
  await mark('release');
  await p.keyboard.down('s');
  await p.waitForFunction(()=>window.probe().audio.gains.brake>.06);
  await mark('brake');
  await p.keyboard.up('s');
  await p.keyboard.press('c');
  await p.waitForFunction(()=>window.probe().audio.cutoff<1700);
  await mark('cockpit');
  await p.keyboard.press('c');
  await p.keyboard.press('r');
  await p.keyboard.press('f');
  await p.keyboard.down('w');
  await p.waitForFunction(()=>window.probe().speed>9);
  await p.keyboard.down('Space');
  await p.keyboard.down('a');
  await p.waitForFunction(()=>window.probe().audio.gains.tyre>.11);
  await mark('drift');
  await p.keyboard.up('Space');
  await p.waitForFunction(()=>window.probe().audio.events.impact>0);
  await mark('collision');
  await p.keyboard.up('w');await p.keyboard.up('a');
  await p.waitForTimeout(500);
  await p.keyboard.press('v');
  await p.waitForFunction(()=>window.probe().audio.state==='suspended');
  await p.keyboard.press('v');
  await p.waitForFunction(()=>window.probe().audio.state==='running');
  await p.keyboard.press('Escape');
  await p.locator('[data-go=settings]').click();
  await expect(p.locator('[data-volume]')).toHaveCount(4);
  await p.getByLabel('Engine volume').fill('64');
  expect(await p.evaluate(()=>JSON.parse(localStorage['dr-presentation']).engine)).toBe(64);
  await p.keyboard.press('Escape');
  await p.locator('[data-go=home]').click();
  await p.waitForFunction(()=>window.probe().audio.state==='suspended');
  expect(await p.evaluate(()=>window.probe().audio.events.stop)).toBe(1);
  const result=await p.evaluate(end=>{
    const w=window as any, rate=w.rate,buf=new Float32Array(w.recording.length*4096);
    w.recording.forEach((v,i)=>buf.set(v,4096*i));
    const pcm=new Int16Array(buf.length);
    let peak=0,jump=0,minRms=1,energy=0,first=-1;
    const windowSize=Math.round(rate*.05);
    for(let i=0;i<buf.length;i++){
      const x=buf[i];
      if(first<0&&Math.abs(x)>.001)first=i;
      peak=Math.max(peak,Math.abs(x));
      jump=Math.max(jump,Math.abs(x-(buf[i-1]||0)));
      energy+=x*x;pcm[i]=Math.round(x*32767);
      if((i+1)%windowSize===0){
        if(first>=0&&i>first+windowSize&&i<rate*(end-.5))minRms=Math.min(minRms,Math.sqrt(energy/windowSize));
        energy=0;
      }
    }
    let str='';
    const bytes=new Uint8Array(pcm.buffer);
    for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return {rate,peak,jump,minRms,firstSound:first/rate,seconds:buf.length/rate,b64:btoa(str)};
  },samples.at(-1).time);
  const {b64,...metrics}=result;
  console.log(metrics);
  fs.writeFileSync('test-results/drive.pcm',Buffer.from(b64,'base64'));
  fs.writeFileSync('test-results/audio.json',JSON.stringify({metrics,samples},null,2));
  expect(metrics.seconds).toBeGreaterThan(4);
  expect(metrics.firstSound).toBeGreaterThanOrEqual(0);
  expect(metrics.minRms).toBeLessThan(1);
  expect(metrics.peak).toBeGreaterThan(.05);
  expect(metrics.peak).toBeLessThan(.995);
  expect(metrics.minRms).toBeGreaterThan(.0005);
  expect(metrics.jump).toBeLessThan(.65);
  expect(errors).toEqual([]);
});
