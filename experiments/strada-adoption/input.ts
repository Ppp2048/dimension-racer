// Adapted from Leonxlnx/Strada input.js and touch.js. MIT, see THIRD_PARTY_NOTICES.txt.
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x))
export const deadZone=(x:number)=>Math.sign(x)*clamp((Math.abs(x)-.098)/.902,0,1)
const actions:Record<number,string>={2:'KeyR',3:'KeyC',12:'Digit1',15:'Digit2',13:'Digit3',14:'Digit4'}
const groups=[['KeyA','KeyD'],['KeyW','KeyS']]
const aliases:Record<string,string>={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD',ShiftRight:'ShiftLeft'}
type Finger={key:string;lane:{key:string;bounds:DOMRect}[];y:number;level:number}

export class Controls {
  private held=new Set<string>()
  private fingers=new Map<number,Finger>()
  private pressed:boolean[]=[]
  private pad=-1
  private neutral=true
  private blocked=false

  clear(){
    this.held.clear()
    this.fingers.clear()
    this.pressed.length=0
    this.neutral=true
  }
  down(e:KeyboardEvent){
    if(!e.repeat)this.held.add(e.code)
  }
  up(code:string){this.held.delete(code)}
  bind(ui:HTMLElement){
    ui.onpointerdown=e=>{
      const node=(e.target as Element).closest<HTMLElement>('[data-key]')
      if(!node)return
      const key=node.dataset.key!
      const lane=groups.find(g=>g.includes(key))?.map(k=>({
        key:k,bounds:ui.querySelector<HTMLElement>('[data-key="'+k+'"]')!.getBoundingClientRect()
      }))??[]
      node.setPointerCapture(e.pointerId)
      this.fingers.set(e.pointerId,{key,lane,y:e.clientY,level:1})
    }
    ui.onpointermove=e=>{
      const c=this.fingers.get(e.pointerId)
      if(!c)return
      for(const {key,bounds:b} of c.lane){
        if(key===c.key||e.clientX<b.left+1||e.clientX>b.right-1||e.clientY<b.top-16||e.clientY>b.bottom+24)continue
        c.key=key
        c.y=e.clientY
        break
      }
      if(groups[1].includes(c.key))c.level=clamp(1-Math.max(0,e.clientY-c.y-7)/56,.08,1)
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'] as const)
      ui.addEventListener(name,e=>this.fingers.delete(e.pointerId))
    window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===this.pad)this.disconnect()})
  }
  private disconnect(){this.pad=-1;this.clear()}
  read(command:(code:string)=>void){
    let pad:Gamepad|undefined
    if(!this.blocked)try{
      for(const p of navigator.getGamepads?.()??[])if(p?.connected&&p.mapping==='standard'){pad=p;break}
    }catch{this.blocked=true}
    if(this.pad!==-1&&this.pad!==pad?.index)this.disconnect()
    let gas=0,brake=0,left=0,right=0,turn=0,boost=false,slide=false
    if(pad){
      this.pad=pad.index
      const val=(i:number)=>pad.buttons[i]?.value??0
      const axis=deadZone(pad.axes[0]??0)
      // Require a released pad on entry, resume and handover.
      if(!axis&&!pad.buttons.some(b=>b.value>.098))this.neutral=false
      if(!this.neutral){
        turn=-axis
        gas=deadZone(val(7));brake=deadZone(val(6))
        slide=val(0)>.52;boost=val(5)>.52
        for(let i=0;i<pad.buttons.length;i++){
          const active=val(i)>.52
          if(active&&!this.pressed[i]&&actions[i])command(actions[i])
          this.pressed[i]=active
        }
      }
    }
    for(const code of this.held){
      switch(aliases[code]??code){
        case 'KeyW':gas=1;break
        case 'KeyS':brake=1;break
        case 'KeyA':left=1;break
        case 'KeyD':right=1;break
        case 'Space':slide=true;break
        case 'ShiftLeft':boost=true
      }
    }
    for(const c of this.fingers.values()){
      if(c.key==='KeyW')gas=Math.max(gas,c.level)
      if(c.key==='KeyS')brake=Math.max(brake,c.level)
      if(c.key==='KeyA')left=1
      if(c.key==='KeyD')right=1
      if(c.key==='ShiftLeft')boost=true
    }
    return {gas:gas-brake,turn:clamp(turn+left-right,-1,1),slide,boost}
  }
}
