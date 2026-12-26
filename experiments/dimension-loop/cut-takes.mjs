// Run explicitly with a folder of the five original recordings. No originals
// are copied to the server. Each completed set is local, identified by content.
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync,mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'

const folder=process.argv[2]
if(!folder)throw Error('Usage: node cut-takes.mjs <folder of original recordings>')
const rate=24000
const sha=data=>createHash('sha256').update(data).digest('hex')
const root=resolve(import.meta.dirname,'fleet/local-audio')
const files=readdirSync(folder,{withFileTypes:true}).filter(f=>f.isFile()&&/\.mp3$/i.test(f.name))
// In/out in seconds, estimated playback anchors in RPM. The final array
// follows the strongest engine order in Hz across each acceleration.
const cuts={
 fastback:['mustang','25e36ae49e163081cd60451e69b47425820f382ab7f69753ccad184c7696f13b',
   [1.10,1.92,1270,[141,139,136,134]],
   [3.35,3.52,2760,[168,166,173,182,186,186]]],
 amg:['mercedes amg gt3','b3cb772b4535943609c211daf72160a3bbf038da2b3d2b4bb7712d3c2e633695',
   [62.14,62.94,3400,[299,289,279,269,268,261]],
   [47.62,49.48,6000,[397,400,398,400,401,402]]],
 nocturne:['toyota_supra_turbo','3dbf6e0df11a800eb3943cbabb9642f14bb766cfbd2d287e63955e207026daeb',
   [.79,1.79,3520,[180,178,176,178,182,185,185]],
   [9.98,10.90,5520,[256,258,268,276,285,288,289]],
   [7.34,7.86,0]],
 aventador:['aventador','fdc766fb678049f4cf69ea046ab392bf7ff74416eed68bd03b84b7740a09f464',
   [4.42,5.92,2090,[196,201,205,209,215,218,221]],
   [7.82,8.98,5660,[530,541,557,573,590,609]]],
 daytona:['ferrari sp3','f557114d3fb849480692b46b868e86176893abf3f41ee37d91e8fff5157031d4',
   [.135,.444,3600,[335,337,346,351,366,378,385]],
   [6.304,6.531,8800,[458,452,440,442,438]]]
}

// Integrate the measured order to undo the rev ramp. Invert that phase
// curve by interpolation. Keep enough bandwidth for upward pitch changes.
function holdPitch(input,hz){
 const target=hz.reduce((a,b)=>a+b)/hz.length
 const samples=[]
 let phase=0
 for(let i=1;i<input.length;i++){
   const x=(i-1)*(hz.length-1)/input.length,k=Math.floor(x)
   const step=(hz[k]+(x-k)*(hz[k+1]-hz[k]))/target
   while(samples.length<phase+step)
     samples.push(input[i-1]+(input[i]-input[i-1])*(samples.length-phase)/step)
   phase+=step
 }
 // Smooth level drift without flattening individual exhaust pulses.
 const energy=new Float64Array(samples.length+1)
 for(let i=0;i<samples.length;i++)energy[i+1]=energy[i]+samples[i]**2
 const avg=energy.at(-1)/samples.length
 for(let i=0;i<samples.length;i++){
   const a=Math.max(0,i-1200),b=Math.min(samples.length,i+1200)
   samples[i]*=Math.min(2.5,Math.sqrt(avg/((energy[b]-energy[a])/(b-a)+1e-8)))
 }
 return samples
}

// Find matching phases, then make a raised-cosine overlap. At wrap the
// last sample is the natural predecessor of the first emitted sample.
function wrap(s){
 const n=Math.floor(Math.min(.072*rate,s.length*.16))
 let best=Infinity,end=s.length
 for(let e=s.length;e>s.length-Math.min(2200,s.length*.19);e--){
   let error=0
   for(let i=0;i<n;i+=3)error+=(s[i]-s[e-n+i])**2
   if(error<best){end=e;best=error}
 }
 for(let i=0;i<n;i++){
   const j=end-n+i
   s[j]+=(s[i]-s[j])*(.5-.5*Math.cos(Math.PI*i/(n-1)))
 }
 return s.slice(n,end)
}

function extract(source,[a,b,rpm,hz]){
 // Probe by contents. Four of the .mp3 files contain AAC audio.
 const pcm=execFileSync('ffmpeg',['-v','error','-nostdin','-ss',String(a),'-i',source,'-t',String(b-a),
   '-map','0:a:0','-ac','1','-af','highpass=f='+(rpm?39:1350)+',lowpass=f=9250',
   '-ar',String(rate),'-f','f32le','pipe:1'])
 const raw=new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4)
 if(raw.length<rate*(b-a-.02))throw Error('Short recording')
 const s=rpm?wrap(holdPitch(raw,hz)):raw
 if(!rpm)for(let i=0;i<s.length;i++)s[i]*=Math.min(1,i/350,(s.length-1-i)/1400)
 const rms=Math.sqrt(s.reduce((sum,v)=>sum+v*v,0)/s.length)
 if(!(rms>1e-5))throw Error('Empty recording')
 const gain=(rpm?.175:.125)/rms
 const out=Buffer.alloc(44+2*s.length)
 out.write('RIFF');out.writeUInt32LE(out.length-8,4);out.write('WAVEfmt ',8)
 out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(1,22)
 out.writeUInt32LE(rate,24);out.writeUInt32LE(rate*2,28)
 out.writeUInt16LE(2,32);out.writeUInt16LE(16,34);out.write('data',36)
 out.writeUInt32LE(out.length-44,40)
 for(let i=0;i<s.length;i++)out.writeInt16LE(Math.round(30145*Math.tanh(s[i]*gain/.92)),44+2*i)
 return out
}

const manifest={},assets=new Map()
for(const [id,[match,digest,...ranges]] of Object.entries(cuts)){
 const source=files.find(f=>f.name.toLowerCase().includes(match)&&sha(readFileSync(join(folder,f.name)))===digest)
 if(!source)throw Error('Missing exact source for '+id)
 const tracks=ranges.map((range,i)=>{
   const wav=extract(join(folder,source.name),range)
   const name=id+'-'+(i===2?'release':i)+'-'+sha(wav).slice(0,12)+'.wav'
   assets.set(name,wav)
   console.log(name,((wav.length-44)/(2*rate)).toFixed(3)+' s')
   return name
 })
 manifest[id]={tracks,rpm:ranges.slice(0,2).map(r=>r[2])}
}
mkdirSync(root,{recursive:true})
for(const [name,data] of assets){
 const path=join(root,name)
 if(!existsSync(path))writeFileSync(path,data,{flag:'wx'})
 else if(!readFileSync(path).equals(data))throw Error('Different existing file '+name)
}
writeFileSync(join(root,'active.json'),JSON.stringify(manifest,null,2)+'\n')
