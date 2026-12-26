import {defineConfig} from '@playwright/test'
export default defineConfig({
  testMatch:['lab.spec.mjs','pass.spec.mjs'],workers:1,timeout:120000,expect:{timeout:15000},
  use:{channel:'chrome',baseURL:'http://127.0.0.1:5221',viewport:{width:1024,height:640}},
  webServer:{command:'node ../../../node_modules/vite/bin/vite.js preview --bypass-lock',url:'http://127.0.0.1:5221'}
})
