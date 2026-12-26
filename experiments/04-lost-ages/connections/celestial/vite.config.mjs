import {ownProcess} from './series/own-process.mjs'
import {defineConfig} from 'vite'
// The dial shows how fast, whichever way the car is rolling.
const dial={name:'dial',enforce:'pre',transform(code,id){
  if(!id.split('?')[0].endsWith('/src/instruments.js'))return
  if(code.split('Math.round(speed*').length!==2)throw Error('Review the speed on the dial')
  return code.replace('Math.round(speed*','Math.round(Math.abs(speed)*')
}}
export default defineConfig({plugins:[ownProcess(),dial]})
