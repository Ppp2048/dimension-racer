import {defineConfig} from '@playwright/test'
export default defineConfig({
  testMatch:'stage.spec.mjs',workers:1,timeout:100000,
  use:{channel:'chrome',baseURL:'http://127.0.0.1:5211',viewport:{width:960,height:600},hasTouch:true},
  webServer:{command:'node ../../node_modules/vite/bin/vite.js preview',url:'http://127.0.0.1:5211'}
})
