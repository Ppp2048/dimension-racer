import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

// Standard responses (including Content-Encoding: gzip) stay on the browser path.
export async function loadModel(url){
  const response=await fetch(url)
  const stride=Number(response.headers.get('X-Meshopt-Stride'))
  if(!stride)return response
  const length=Number(response.headers.get('X-Meshopt-Length'))
  const count=Math.ceil(length/stride)
  const source=new Uint8Array(await response.arrayBuffer())
  await MeshoptDecoder.ready
  const decoded=new Uint8Array(count*stride)
  MeshoptDecoder.decodeGltfBuffer(decoded,count,stride,source,'ATTRIBUTES')
  return new Response(decoded.subarray(0,length))
}
