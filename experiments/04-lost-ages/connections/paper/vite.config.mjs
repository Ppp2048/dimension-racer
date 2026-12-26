import {routeAudio} from './series/route-audio.mjs'
import {seriesTyres} from './series/tyres.mjs'
import {defineConfig} from 'vite'
import {ownProcess} from './series/own-process.mjs'
export default defineConfig({plugins:[ownProcess(),routeAudio(false),seriesTyres('paper')],
  base:'./',
  publicDir:'../strada-adoption/playable/public',
  server:{host:'127.0.0.1',port:5260,strictPort:true,fs:{allow:['../..']}},
  build:{target:'esnext'}
})
