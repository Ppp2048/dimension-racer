// Run with Node 24 on Windows and Blender Agent Studio 0.6.4 installed.
import {fileURLToPath,pathToFileURL} from 'node:url'
import {homedir} from 'node:os'
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
const root=process.env.BLENDER_AGENT_STUDIO||join(homedir(),'.codex/plugins/cache/blender-agent-studio/blender-agent-studio/0.6.4')
const {createPolyHavenClient}=await import(pathToFileURL(join(root,'skills/blender-rendering-workflow/scripts/poly-haven.ts')))
const client=createPolyHavenClient()

for(const assetId of process.argv.slice(2)){
 const outputDir=fileURLToPath(new URL('./scans/'+assetId+'/',import.meta.url))
 const entries=JSON.parse(await readFile(new URL('./catalog.json',import.meta.url)))
 entries.push(...JSON.parse(await readFile(new URL('candidates.json',import.meta.url))))
 const {assetType}=entries.find(e=>e.assets.some(a=>a.id===assetId))
 try{
  const result=await client.download({assetType,assetId,resolution:'1k',maps:['diffuse','roughness','normal'],outputDir})
  console.log(result.manifest.status,result.manifest.assetId)
 }catch(e){console.error(assetId,e.message,e.cause?.message);process.exitCode=1}
}
