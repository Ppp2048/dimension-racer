import * as T from 'three'

// One toroidal void-and-cluster rank map for complementary fades. The old
// screen lattice was especially visible through low-resolution reconstruction.
// Each threshold selects a well-spaced subset with no preferred row direction.
export function coverageRanks(){
 const side=64,n=side*side
 const used=new Uint8Array(n),density=new Float32Array(n),ranks=new Uint8Array(n)
 const kernel=[]
 for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)
   kernel.push([x,y,Math.exp(-(x*x+y*y)/4)])
 function set(i,on){
   const sign=on?1:-1
   used[i]=on
   for(const [dx,dy,k] of kernel){
     const x=(i+dx)&63,y=((i>>6)+dy)&63
     density[y*64+x]+=sign*k
   }
 }
 function find(on){
   let best=on?-Infinity:Infinity,at=-1
   for(let i=0;i<n;i++)if(used[i]===on&&(on?density[i]>best:density[i]<best)){
     best=density[i];at=i
   }
   return at
 }
 let seed=2048
 for(let j=0;j<n/8;){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const at=seed>>>20
   if(!used[at]){set(at,1);j++}
 }
 for(let j=0;j<n;j++){
   const cluster=find(1);set(cluster,0)
   const hole=find(0);set(hole,1)
   if(cluster===hole)break
 }
 const initial=used.slice()
 for(let j=n/8-1;j>=0;j--){
   const i=find(1);ranks[i]=j>>4;set(i,0)
 }
 density.fill(0)
 for(let i=0;i<n;i++)if(initial[i])set(i,1)
 for(let j=n/8;j<n;j++){
   const i=find(0);ranks[i]=j>>4;set(i,1)
 }
 return ranks
}

export function coverageMap(){
 const map=new T.DataTexture(coverageRanks(),64,64,T.RedFormat)
 map.name='Forest transition ranks'
 map.needsUpdate=true
 return {value:map}
}
