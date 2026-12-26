// Build the isolated production distribution from the reviewed Tour bundle.
import {readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs'
const read=name=>readFileSync(name,'utf8')
const server=['view.mjs','store.mjs','worker.mjs','link-worker.mjs'].map(file=>read(file).replace(/^import .*$/gm,'')).join('\n')
mkdirSync('dist/server',{recursive:true})
cpSync('client','dist/client',{recursive:true})
cpSync('.openai/hosting.json','dist/.openai/hosting.json')
const aliases=JSON.parse(read('aliases.json'))
writeFileSync('dist/server/index.js',server+`
const aliases=${JSON.stringify(aliases)}
export default {
  async fetch(request,env){
    const response=await pairing(request,env)??await countsRoute(request,env)
    if(response)return response
    if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405})
    const url=new URL(request.url)
    if(Object.hasOwn(aliases,url.pathname)){
      return new Response(null,{status:302,headers:{location:aliases[url.pathname]+url.search,'cache-control':'public, max-age=1800'}})
    }
    if(env.ASSETS)return env.ASSETS.fetch(request)
    return new Response(null,{status:404})
  }
}
`)
