import test from 'node:test'
import assert from 'node:assert/strict'
import {Entry} from './entry.ts'
import {Controls} from '../strada-adoption/input.ts'
import {buildPass} from '../strada-adoption/playable/pass/route.ts'
import {bindJourney} from './journey.ts'

test('live standard pad, keyboard and multitouch all pass through the same lock',()=>{
 const oldNav=Object.getOwnPropertyDescriptor(globalThis,'navigator')
 const pad={connected:true,mapping:'standard',index:0,axes:[0],buttons:Array.from({length:8},()=>({value:0}))}
 const ui={addEventListener(){},querySelector(){return {getBoundingClientRect:()=>({})}}}
 try{
   Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>[pad]}})
   globalThis.window={addEventListener(){}}
   const controls=new Controls()
   controls.bind(ui)
   const read=()=>({...input,...controls.read(()=>{})})
   read()
   pad.axes[0]=1
   for(const i of [6,5,0])pad.buttons[i].value=1
   const press=(key,id)=>ui.onpointerdown({pointerId:id,clientY:0,target:{closest:()=>({dataset:{key},setPointerCapture(){}})}})
   const entry=new Entry(),d=driver()
   d.remaining=3
   for(let i=0;i<72;i++){
     if(i===24){
       pad.axes[0]=0
       pad.buttons.forEach(x=>x.value=0)
       press('KeyS',1);press('KeyD',2)
     }
     if(i===48){
       controls.clear()
       controls.down({code:'KeyS'});controls.down({code:'KeyD'})
     }
     const raw=read()
     assert.equal(raw.gas,-1)
     assert.equal(raw.turn,-1)
     entry.step(d,raw,x=>assert.ok(x.gas>=0&&!x.turn&&!x.boost&&!x.slide))
   }
   entry.step(d,read(),x=>assert.equal(x.gas,-1))
 }finally{
   delete globalThis.window
   if(oldNav)Object.defineProperty(globalThis,'navigator',oldNav)
   else delete globalThis.navigator
 }
})
const course=buildPass().road
bindJourney(course)
const input={gas:-1,slide:true,boost:true,turn:1,recover:true,choice:2,assist:false}
function driver(speed=63){
 return {course,lane:course.lanes.at(-2),next:course.lanes.at(-1),remaining:11,tick:4,car:{speed},appliedGas:.4}
}
test('entry starts at the graph exit only, suppresses all driving requests, expires after 72 ticks',()=>{
 const entry=new Entry(),d=driver()
 const live=x=>assert.equal(x,input)
 d.remaining=41
 entry.step(d,input,live)
 d.remaining=5
 for(let i=0;i<72;i++){
   if(i===10)d.lane=d.next
   entry.step(d,input,x=>{
      assert.equal(x.gas>=0,true)
      assert.deepEqual({...x,gas:0},{gas:0,assist:true,turn:0,slide:false,boost:false,recover:false,choice:-1})
   })
 }
 assert.equal(entry.locked,false)
 entry.step(d,input,live)
 d.lane=course.lanes.at(-2)
 for(let i=0;i<100;i++)entry.step(d,input,live)
})
test('entry is configurable and fails open, wrong portal and reverse drive stay manual',()=>{
 const e=new Entry(.35),d=driver(-5)
 assert.equal(e.duration,42)
 d.remaining=.2
 const live=x=>assert.equal(x,input)
 e.step(d,input,live)
 e.step({...driver(),remaining:1,lane:course.lanes[0],next:course.lanes[1]},input,live)
 d.car.speed=4
 assert.throws(()=>e.step(d,input,()=>{throw Error('fault')}),/fault/)
 assert.equal(e.locked,false)
 e.step(d,input,live)
})
