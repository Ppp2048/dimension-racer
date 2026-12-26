// Shared build and delivery policy. Lighting bakes and lookup tables are data,
// not vertex streams. Real-time effects must not re-encode meshes every frame.
export function modelFile(path){
  const name=path.replaceAll('\\','/').toLowerCase()
  return name.endsWith('.glb')||/(^|\/)models\/.*\.bin$/.test(name)
}
