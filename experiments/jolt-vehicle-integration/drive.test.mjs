import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dimensions} from '../route-graph/graph.ts';
import {course, nearest, short} from './track.ts';
import {create} from './jolt.ts';
import {Drive} from './drive.ts';
import {dt} from './vehicle.ts';

const track=course(2048,'living-wilds');
const world=await create(track);
const gas={gas:1,turn:0,slide:false};

test('Jolt wheel rays find continuous surfaces on every lane of all five worlds',async()=>{
  for(const dimension of dimensions){
    const c=course(2048,dimension);
    const physics=await create(c);
    try{
      for(const lane of c.lanes){
        assert.ok(c.exits(lane.road.to).length);
        for(let s=0;s<=lane.length;s+=.75){
          const p=lane.at(s);
          p.y+=.43;
          const hit=physics.ray(p);
          assert.ok(hit&&Math.abs(hit.length-.43)<.09&&hit.normal.y>.94,lane.road.id+' at '+s);
        }
      }
      const d=new Drive(c,physics);
      for(let i=0;i<6400;i++)d.step(gas);
      assert.ok(d.junctions>=8&&d.recoveries===0&&d.lastCrash===0,dimension);
    }finally{physics.dispose()}
  }
});

test('unassisted throttle, braking, reverse, steering, rear slip and barrier',()=>{
  function manual(action,steps){
    const d=new Drive(track,world);
    d.assist=false;
    let peak=0,slip=0,yaw=0,hit=0,stop=0;
    for(let i=0;i<steps;i++){
      d.step(action(i));
      const a=d.car;
      hit=Math.max(a.impact,hit);
      peak=Math.max(a.speed,peak);
      slip=Math.max(a.slip,slip);
      yaw=Math.max(yaw,Math.abs(a.pose.spin.y));
      if(i>=240&&a.speed<.1&&!stop)stop=i;
      assert.ok(nearest(d.lane,a.pose.p).d<5 && a.pose.p.y>0);
    }
    return {peak,slip,yaw,hit,stop,final:d.car.speed};
  }
  const brake=manual(i=>({...gas,gas:i<240?1:-1}),600);
  const steer=slide=>manual(i=>i<240?gas:{gas:0,turn:1,slide},311);
  const grip=steer(false),slide=steer(true);
  const wall=manual(i=>({...gas,turn:i>120?1:0}),480);
  console.log({brake,grip,slide,wall});
  assert.ok(brake.peak>11&&brake.stop>240&&brake.stop<500&&brake.final< -2);
  assert.ok(grip.yaw>.5&&slide.slip>grip.slip+1&&!slide.hit&&!grip.hit);
  assert.ok(wall.hit>2);
});

test('drive the first fork both ways, turn sharply, merge and complete loops',()=>{
  for(const shortcut of [false,true]){
    const d=new Drive(track,world);
    const path=[];
    let low=Infinity,high=-Infinity,load=0,peakRoll=0;
    for(let i=0;i<7200;i++){
      if(path.length===d.junctions){
        path.push(short(d.lane.road.from));
        const target=d.junctions===0&&shortcut?'JX':d.lane.road.to.endsWith('/X')?'J7':null;
        d.choose(d.options.findIndex(o=>target?short(o.lane.road.to)===target:!o.lane.road.to.endsWith('/X')));
      }
      d.step(gas);
      const car=d.car;
      low=Math.min(low,car.pose.p.y);high=Math.max(high,car.pose.p.y);
      peakRoll=Math.max(peakRoll,1-2*(car.pose.q.x**2+car.pose.q.z**2)<.9?1:0);
      if(!car.contact)load++;
    }
    console.log({path,low,high,load});
    assert.deepEqual(path.slice(0,9),['J2','J1',shortcut?'JX':'J8','J7','J6','J5','J4','J3','J2']);
    assert.ok(high-low>3&&!d.lastCrash&&!d.recoveries&&!peakRoll&&!load);
  }
});

test('sustained fixed-step run without teleports or lost contact',()=>{
  const d=new Drive(track,world);
  let hits=0,unloaded=0,peak=0,low=1,high=0,previous=-1;
  const seconds=process.env.SOAK==='1'?900:90;
  const started=performance.now();
  for(let i=0;i<seconds/dt;i++){
    if(d.junctions!==previous){
      previous=d.junctions;
      const next=previous%16===0?'JX':d.lane.road.to.endsWith('/X')?'J7':'';
      d.choose(d.options.findIndex(o=>next?short(o.lane.road.to)===next:!o.lane.road.to.endsWith('/X')));
    }
    d.step(gas);
    const car=d.car;
    if(!car.contact)unloaded++;
    if(car.impact>1)hits++;
    peak=Math.max(peak,car.speed);
    for(const y of car.wheels){low=Math.min(low,y);high=Math.max(high,y)}
    assert.ok(car.pose.p.y>0&&Number.isFinite(car.speed)&&car.speed<25);
  }
  console.log({seconds,elapsedMs:performance.now()-started,junctions:d.junctions,metres:d.distance,
    peak,hits,unloaded,low,high,recoveries:d.recoveries});
  assert.ok(!hits&&!unloaded&&!d.recoveries&&d.junctions>seconds/8&&high-low>.025);
  world.dispose();
});
