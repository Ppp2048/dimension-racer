// Writes the logo files, and puts the logo into pages that show it before any
// script runs. Run: node brand/build.mjs
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {icon,logo,mark,name,stack} from '../series/brand.js'
const root=new URL('../',import.meta.url),white={ink:'#fff',road:'#ffbd40'},dark={ink:'#12161c',road:'#ffbd40'}
const put=(f,s)=>{const to=new URL(f,root);mkdirSync(new URL('./',to),{recursive:true});writeFileSync(to,s)}
for(const [n,s] of Object.entries({icon:icon(),'logo-on-dark':logo(white),'logo-on-light':logo(dark),'sign-on-dark':mark(white),'sign-on-light':mark(dark),'title-on-dark':stack(white),'title-on-light':stack(dark),'logo-white':logo({ink:'#fff',road:'#fff'}),'logo-black':logo({ink:'#000',road:'#000'})}))put('brand/'+n+'.svg',s+'\n')
for(const f of ['public/mark.svg','connections/celestial/public/mark.svg','connections/glitch/public/mark.svg'])put(f,icon()+'\n')
// The worlds need a computer's graphics. A phone is asked to be the controller
// instead, before it downloads anything. ?touch skips the question for testing.
const page=`<!--big--><script>if(self===top&&navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600&&!/[?&]touch\\b/.test(location.search)){window.stop();document.documentElement.innerHTML='<head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title></head><body style="margin:0;min-height:100vh;box-sizing:border-box;padding:28px;display:grid;place-content:center;justify-items:center;gap:18px;text-align:center;background:#0b0f14;color:#fff;font:18px/1.5 system-ui"><div style="width:min(300px,70vw)">${stack()}</div><h1 style="margin:0;font-size:24px">Play this on a bigger screen</h1><p style="margin:0;max-width:32ch;color:#b8c4cf">Open this page in the browser of a computer or TV. There, choose <b>Phone</b> and scan the code to drive with this phone.</p></body>'}</script><!--/big-->`
// Hide this message's own tags from the build, which looks for the first closing head.
const big=page.replace(/(innerHTML=')([\s\S]*?)('(?=[;}]))/,(m,a,html,z)=>a+html.replaceAll('<','\\x3c')+z)
if(/innerHTML='[^']*</.test(big))throw Error('Hide the tags in the phone message')
const tab='data:image/svg+xml,'+encodeURIComponent(icon())
for(const f of ['garage/index.html','garage/phone.html','connections/paper/index.html','connections/wilds/work/index.html','connections/alpine/index.html','index.html','connections/celestial/index.html','connections/glitch/index.html']){
 const url=new URL(f,root);if(!existsSync(url))continue
 let s=readFileSync(url,'utf8')
 if(!s.includes('./mark.svg"'))s=s.replace(/<link rel="icon" href="[^"]*">/,`<link rel="icon" href="${tab}">`)
 s=s.replace(/<!--logo-->[\s\S]*?<!--\/logo-->/g,()=>`<!--logo-->${logo()}<!--/logo-->`)
 s=s.replace(/<!--title-->[\s\S]*?<!--\/title-->/g,()=>`<!--title-->${stack()}<!--/title-->`)
 s=s.replace(/<!--big-->[\s\S]*?<!--\/big-->/,'');if(f!=='garage/phone.html')s=s.replace('</head>',()=>big+'</head>')
 writeFileSync(url,s)
}
