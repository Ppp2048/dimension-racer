import {defineConfig} from 'vite'
export default defineConfig({
  publicDir:'public',
  server:{host:'127.0.0.1',port:5220,strictPort:true,fs:{allow:['../../..']}},
  preview:{host:'127.0.0.1',port:5221,strictPort:true}
})
