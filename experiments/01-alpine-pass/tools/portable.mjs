// Convert a production build to a self-contained document. Blob URLs allow
// GLTFLoader, the texture decoders and the motor worklet to run from file://.
import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs'
import {extname} from 'node:path'
const mime={'.jpg':'image/jpeg','.glb':'model/gltf-binary','.bin':'application/octet-stream','.png':'image/png',
  '.webp':'image/webp','.js':'text/javascript','.woff2':'font/woff2','.woff':'font/woff','.svg':'image/svg+xml'}
const data=name=>'data:'+mime[extname(name)]+';base64,'+readFileSync('dist/'+name,'base64')
const read=name=>readFileSync('dist/'+name,'utf8')
let html=read('index.html')
const script=read(html.match(/<script[^>]*src="([^"]+)"/)[1])
const styles=read(html.match(/rel="stylesheet"[^>]*href="([^"]+)"/)[1])
const table={}
for(const name of readdirSync('public')){
  if(!mime[extname(name)]||name==='mark.svg'||name==='grid.jpg')continue
  table[name]=[mime[extname(name)],readFileSync('dist/'+name,'base64')]
}
const prelude=`globalThis.dimensionAssets={};
for(const [name,[type,text]] of Object.entries(${JSON.stringify(table)})){
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(text):Uint8Array.from(atob(text),c=>c.charCodeAt(0));
 dimensionAssets[name]=URL.createObjectURL(new Blob([bytes],{type}));
}`
const css=styles.replace(/url\(([^)]+)\)/g,(_,url)=>'url('+data('assets/'+url)+')')
html=html.replaceAll('./grid.jpg',data('grid.jpg')).replaceAll('./mark.svg',data('mark.svg'))
  .replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
  .replace(/<script type="module"[^>]+><\/script>/,'')
  .replace('</body>',()=>'<script type="module">'+prelude+'\n'+script.replaceAll('</script','<\\/script')+'</script></body>')
  .replace('href="NOTICES.txt"', 'href="data:text/plain;charset=utf-8;base64,'+readFileSync('dist/NOTICES.txt','base64')+'"')
mkdirSync('play',{recursive:true})
writeFileSync('play/Dimension SP.html',html)
console.log('Dimension SP.html',Math.ceil(html.length/1048576),'MiB')
