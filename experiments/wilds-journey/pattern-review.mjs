// Compare a specific diagonal screen lattice in matched 1280 x 720 captures.
// This measures only the old fade frequency. It is not a general quality score.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const width=1280,height=720
function response(file,fx,fy){
 const raw=execFileSync('ffmpeg',['-loglevel','error','-threads','1','-i',file,'-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:width*height*2})
 assert.equal(raw.length,width*height)
 let total=0,count=0
 for(let v=0;v<height/2;v+=60)for(let u=0;u<width;u+=64){
   let cos=0,sin=0
   for(let y=v+1;y<v+59;y++)for(let x=u+1;x<u+63;x++){
     const i=x+y*width
     const l=raw[i]-(raw[i+1]+raw[i-1]+raw[i+width]+raw[i-width])*.25
     const a=2*Math.PI*(fx*x-fy*y)
     cos+=l*Math.cos(a);sin+=l*Math.sin(a)
     count++
   }
   total+=Math.hypot(cos,sin)
 }
 return total/count
}

for(const d of [1950,1982,1995,222,1183]){
 const values=['before','after'].map(stage=>
   response('evidence/surface-'+stage+'/'+d+'.png',52.9829189*.06711056,52.9829189*.00583715))
 console.log(d,...values.map(v=>v.toFixed(4)),((values[1]/values[0]-1)*100).toFixed(1)+'%')
}
