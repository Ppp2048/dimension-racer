import {seriesTyres} from './series/tyres.mjs'
import {defineConfig} from 'vite'
export default defineConfig({plugins:[seriesTyres('wilds')],root:'work',resolve:{dedupe:['three']},build:{outDir:'../dist',emptyOutDir:true},preview:{host:'127.0.0.1',port:5250,strictPort:true}})
