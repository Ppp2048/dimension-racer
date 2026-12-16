import { Trial, ticks, dt, type World, type Engine } from './model.ts';
import { view } from './view';

const scene = view(document.getElementById('scene')!);
let world:World;
async function init(engine:Engine) {
  const start=performance.now();
  const module=await (engine==='rapier' ? import('./rapier') : import('./jolt'));
  world=await module.create();
  return performance.now()-start;
}
function batch(count:number) {
  const start=performance.now();
  const results=[];
  for (let n=0;n<count;n++){
    const trial=new Trial(world);
    while(trial.tick<ticks) trial.advance();
    results.push(trial.stats);
  }
  return {ms:performance.now()-start, results};
}

export type Display = (trial:Trial,fps:number)=>void;
async function drive(update?:Display) {
  const trial=new Trial(world);
  const frame=()=>new Promise<number>(resolve=>requestAnimationFrame(resolve));
  let previous=await frame(), elapsed=0, debt=0;
  const intervals:number[]=[];
  while(trial.tick<ticks) {
    const now=await frame(), ms=now-previous;
    previous=now;
    intervals.push(ms);
    elapsed+=ms;
    debt+=ms;
    while (debt>=1000*dt && trial.tick<ticks) {
      trial.advance();
      debt-=1000*dt;
    }
    scene.draw(trial);
    update?.(trial,1000*intervals.length/elapsed);
  }
  return {elapsed,intervals,fps:1000*intervals.length/elapsed,stats:trial.stats};
}
const lab = {init,batch,drive,gpu:scene.gpu,dispose:()=>world.dispose(),
  capture(tick:number){
    const trial=new Trial(world);
    while(trial.tick<tick) trial.advance();
    scene.draw(trial);
    return trial.stats;
  }};
export type Lab = typeof lab;
if (location.search.includes('capture')) Object.assign(window,{lab});
else import('./dashboard').then(m=>m.mount(lab));
