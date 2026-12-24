import {defineConfig} from 'vite'
const host='127.0.0.1',port=5271
export default defineConfig({publicDir:'../public',server:{host,port,strictPort:true,fs:{allow:['..']}},preview:{host,port,strictPort:true}})
