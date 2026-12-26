// Local audit only. Never add the original app or this build output to a distribution.
import {build,preview} from 'vite'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
export const pin='49c6e860c5370dbeac152e8b1a59f57cb88c219a'
const root=process.env.STRADA||'E:/strada-reference'
if(execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==pin)throw Error('Revision mismatch')
const config={configFile:false,root,cacheDir:resolve('reference/cache'),build:{outDir:resolve('reference/dist'),emptyOutDir:true},
 resolve:{alias:{three:resolve('reference/node_modules/three').replaceAll('\\','/'),'qrcode-generator':resolve('reference/node_modules/qrcode-generator').replaceAll('\\','/')}},
 preview:{host:'127.0.0.1',port:5241,strictPort:true}}
await build(config)
await preview(config)
