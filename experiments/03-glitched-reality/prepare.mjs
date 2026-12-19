import {copyFileSync, readFileSync} from 'node:fs'
for(const file of ['Gneiss.png']){
  const src='../refinement/glitched-reality/v2/'+file
  if(readFileSync(src).length<512)throw Error('Fetch scene via Git LFS first. See README for the required texture.')
  copyFileSync(src,'public/'+file)
}
