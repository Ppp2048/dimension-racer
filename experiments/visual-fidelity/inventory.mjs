import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const root=process.env.STRADA||'E:/strada-reference'
const pin='49c6e860c5370dbeac152e8b1a59f57cb88c219a'
if(execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==pin)throw Error('Wrong revision')
fs.mkdirSync('work',{recursive:true})
fs.copyFileSync('../human-dimension/inspect_library.py','work/inspect_library.py')
execFileSync(process.env.BLENDER||'E:/Blender/blender.exe',['-b','--factory-startup','--disable-autoexec',
  '--python-exit-code','1','-t','4','-P','work/inspect_library.py','--',root+'/art'],{stdio:'inherit'})
const read=n=>JSON.parse(fs.readFileSync('work/work/'+n+'.json'))
const projects=read('projects'),scripts=read('scripts')
const previous=fs.readFileSync('../human-dimension/ASSET-INVENTORY.md','utf8')
if(Object.keys(projects).length!==26||Object.keys(scripts).length!==44)throw Error('Incomplete audit')
for(const [name,source] of Object.entries(projects)){
 if(!previous.includes(source.sha256))throw Error('Source mismatch '+name)
}
console.log('Verified 26 Blender sources and parsed 44 Python scripts')
