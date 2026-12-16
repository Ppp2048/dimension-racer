// Run with Node 24 on Windows and Blender Agent Studio 0.6.4 installed.
import {pathToFileURL} from 'node:url'
import {homedir} from 'node:os'
import {writeFile} from 'node:fs/promises'
import {join} from 'node:path'
const root=process.env.BLENDER_AGENT_STUDIO||join(homedir(),'.codex/plugins/cache/blender-agent-studio/blender-agent-studio/0.6.4')
const {createPolyHavenClient}=await import(pathToFileURL(join(root,'skills/blender-rendering-workflow/scripts/poly-haven.ts')))
const client=createPolyHavenClient()
const results=[]
for(const [type,queries] of [['textures',['bark','forest floor','moss','rock','stone floor','marble','paper','concrete','asphalt']],['hdris',['forest','sunrise','night']]]){
 for(const q of queries){
 const result=await client.search(q,type,7)
 results.push(result)
 console.log(q,result.assets.map(a=>a.id).join(' '))
 await writeFile(new URL('catalog.json',import.meta.url),JSON.stringify(results,null,2))
 }
}
