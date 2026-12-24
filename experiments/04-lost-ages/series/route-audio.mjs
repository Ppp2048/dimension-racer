// Bind the selected sample to the original route's audio context. Its
// volume, pause and context lifetime remain under the route's control.
import {fileURLToPath} from 'node:url'
export function routeAudio(alpine=false){
 const file=alpine?'/src/audio.js':'/strada-adoption/playable/audio/audio.ts'
 const changes=alpine?[
   ['this.engine=bus(ac,body,.81)',`this.engine=bus(ac,body,.81)
    this.take=selectedRecording(ac,body)`],
   ['this.perspective(camera)\n    this.cues.tailSpeed',`this.perspective(camera)
    this.take?.update(s.rpm,s.throttle)
    if(this.take?.ready){
      this.engine.gain.setTargetAtTime(.15,this.ac.currentTime,.04)
    }else this.engine.gain.setTargetAtTime(.81,this.ac.currentTime,.04)
    this.cues.tailSpeed`]
 ]:[
   ['this.output.gain.value=0',`this.output.gain.value=0
          this.take=selectedRecording(ctx,this.output)`],
   ['p[15]=v.engine/100;',`this.take?.update(s.rpm,s.throttle*(1-s.shiftCut),v.engine/100)
    p[15]=v.engine/100*(this.take?.ready?.13:1);`],
   ['this.output?.disconnect()','this.take?.stop();this.take=undefined;this.output?.disconnect()']
 ]
 return {name:'vehicle-recordings',enforce:'pre',transform(code,id){
   if(!id.endsWith(file))return
   for(const [match,replacement] of changes){
     if(code.split(match).length!==2)throw Error('Check audio adapter in '+id+' at '+match)
     code=code.replace(match,replacement)
   }
   const path=fileURLToPath(new URL('./recordings.js',import.meta.url))
   return 'import {selectedRecording} from '+JSON.stringify(path)+';\n'+code
 }}
}
