import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./tests',workers:1,timeout:90000,expect:{timeout:30000},
  use:{channel:process.env.BENCH_BROWSER||'chrome',baseURL:'http://127.0.0.1:5202',viewport:{width:1440,height:900}},
  webServer:{command:'vite preview --host 127.0.0.1 --port 5202 --strictPort',url:'http://127.0.0.1:5202'}
});
