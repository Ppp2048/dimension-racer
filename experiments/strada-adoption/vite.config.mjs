import {defineConfig} from 'vite'
export default defineConfig({
  server:{host:'127.0.0.1',port:5210,strictPort:true,fs:{allow:['../..']}},
  preview:{host:'127.0.0.1',port:5211,strictPort:true}
})
