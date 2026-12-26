// QR codes, versions 1 to 6, byte mode, error correction M. Enough for a link of 106 characters.
const EC=[0,[10,1,16],[16,1,28],[26,1,44],[18,2,32],[24,2,43],[16,4,27]]   // [check bytes, blocks, data bytes] per block
const exp=new Uint8Array(512),log=new Uint8Array(256)
for(let i=0,x=1;i<255;i++){exp[i]=exp[i+255]=x;log[x]=i;x=x<<1^(x>127?0x11d:0)}
const mul=(a,b)=>a&&b?exp[log[a]+log[b]]:0
function check(data,n){
  let g=[1]
  for(let i=0;i<n;i++)g=[...g,0].map((v,k)=>v^(k?mul(g[k-1],exp[i]):0))
  const rest=[...data,...Array(n).fill(0)]
  for(let i=0;i<data.length;i++){const f=rest[i];if(f)for(let k=0;k<g.length;k++)rest[i+k]^=mul(g[k],f)}
  return rest.slice(data.length)
}
/** Rows of booleans, true for dark. */
export function qr(text){
  const bytes=[...new TextEncoder().encode(text)]
  const v=EC.findIndex((e,i)=>i&&e[1]*e[2]>=bytes.length+2)
  if(v<1)throw Error('Link too long for this QR code')
  const [ec,blocks,size]=EC[v],room=blocks*size
  const bits=[]
  const push=(x,n)=>{while(n--)bits.push(x>>n&1)}
  push(4,4);push(bytes.length,8);bytes.forEach(b=>push(b,8));push(0,Math.min(4,room*8-bits.length))
  while(bits.length%8)bits.push(0)
  const data=[]
  for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2))
  for(let i=0;data.length<room;i++)data.push(i%2?17:236)
  const parts=Array.from({length:blocks},(_,i)=>data.slice(i*size,i*size+size)),checks=parts.map(p=>check(p,ec))
  const stream=[]
  for(let i=0;i<size;i++)for(const p of parts)stream.push(p[i])
  for(let i=0;i<ec;i++)for(const c of checks)stream.push(c[i])
  const n=17+4*v,grid=Array.from({length:n},()=>Array(n).fill(null))
  const set=(r,c,on)=>{if(r>=0&&c>=0&&r<n&&c<n)grid[r][c]=!!on}
  for(const [r,c] of [[0,0],[0,n-7],[n-7,0]])for(let y=-1;y<8;y++)for(let x=-1;x<8;x++){
    const d=Math.max(Math.abs(x-3),Math.abs(y-3));set(r+y,c+x,d!==2&&d<4)
  }
  if(v>1)for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(n-7+y,n-7+x,Math.max(Math.abs(x),Math.abs(y))!==1)
  for(let i=8;i<n-8;i++){grid[6][i]??=i%2===0;grid[i][6]??=i%2===0}
  const format=mask=>{
    let f=mask<<10                                   // level M is 00
    for(let i=4;i>=0;i--)if(f>>(10+i)&1)f^=0x537<<i
    f=(mask<<10|f)^0x5412
    const bit=i=>f>>i&1
    for(let i=0;i<15;i++){
      set(i<6?i:i<8?i+1:n-15+i,8,bit(i))
      set(8,i<8?n-1-i:i<9?7:14-i,bit(i))
    }
    set(n-8,8,1)
  }
  format(0)
  const free=grid.map(r=>r.map(x=>x===null))
  let k=0
  for(let c=n-1,up=true;c>0;c-=2,up=!up){
    if(c===6)c--
    for(let i=0;i<n;i++){
      const r=up?n-1-i:i
      for(const x of [c,c-1])if(free[r][x]){grid[r][x]=!!(stream[k>>3]>>(7-k%8)&1);k++}
    }
  }
  const masks=[(r,c)=>(r+c)%2,r=>r%2,(r,c)=>c%3,(r,c)=>(r+c)%3,(r,c)=>(r>>1)+Math.floor(c/3)&1,(r,c)=>r*c%2+r*c%3,(r,c)=>(r*c%2+r*c%3)%2,(r,c)=>((r+c)%2+r*c%3)%2]
  const plain=grid.map(r=>[...r])
  let best,low=1e9
  masks.forEach((m,i)=>{
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)grid[r][c]=free[r][c]?plain[r][c]!==(m(r,c)===0):plain[r][c]
    format(i)
    const s=penalty(grid)
    if(s<low){low=s;best=grid.map(r=>[...r])}
  })
  return best
}
function penalty(g){
  const n=g.length,flip=g[0].map((_,i)=>g.map(r=>r[i]));let s=0,dark=0
  for(const rows of [g,flip])for(const r of rows){
    const t=r.map(Number).join('')
    for(const run of t.match(/0{5,}|1{5,}/g)||[])s+=run.length-2
    for(let i=0;i<n-10;i++)if(/^(10111010000|00001011101)/.test(t.slice(i,i+11)))s+=40
  }
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){
    dark+=g[r][c]
    if(r&&c&&g[r][c]===g[r-1][c]&&g[r][c]===g[r][c-1]&&g[r][c]===g[r-1][c-1])s+=3
  }
  return s+10*Math.floor(Math.abs(dark/n/n*20-10))
}
/** An SVG picture of the code with its quiet border. */
export function qrPicture(text){
  const g=qr(text),n=g.length+8
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#000" d="${
    g.flatMap((r,y)=>r.map((on,x)=>on?`M${x+4} ${y+4}h1v1h-1z`:'')).join('')}"/></svg>`
}
