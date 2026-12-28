// Ask the browser to run each world in a process of its own, so that loading
// the next world cannot interrupt the drive. A published build needs the same
// header from its web host, and an address (origin) of its own for each world.
export const headers={'Origin-Agent-Cluster':'?1'}
// Hide a world's older loading page before its first paint, until the shared
// one covers it. If that never comes, show the older page and its messages.
const cover=`(()=>{const h=document.documentElement,p=new URLSearchParams(location.search)
if((window!==top&&p.has('journey'))||(/paper|wilds/.test(h.dataset.spWorld)&&!p.has('go')))return
h.classList.add('sp-booting');setTimeout(()=>{if(!document.getElementById('sp-loading'))h.classList.remove('sp-booting')},6000)})()`
const paint='html.sp-booting{background:#0a0d12}.sp-booting :is(#load,#loading,#cover,#setup){visibility:hidden}'
// A published game stores its models with Mesh Optimizer, so every loader can read them.
export const packedModels=()=>({
  name:'packed-models',
  transform(code,id){
    if(!/\/loaders\/GLTFLoader\.js$/.test(id.split('?')[0]))return
    if(code.split('this.meshoptDecoder = null').length!==2)throw Error('Review the model loader')
    return {code:"import {MeshoptDecoder} from '../libs/meshopt_decoder.module.js';"+code.replace('this.meshoptDecoder = null','this.meshoptDecoder = MeshoptDecoder'),map:null}
  }
})
export const ownProcess=()=>({
  ...packedModels(),
  name:'own-process',
  config:()=>({server:{headers},preview:{headers}}),
  transformIndexHtml:html=>html.includes('data-sp-world')?[
    {tag:'style',children:paint,injectTo:'head-prepend'},
    {tag:'script',children:cover,injectTo:'head-prepend'}
  ]:undefined
})
