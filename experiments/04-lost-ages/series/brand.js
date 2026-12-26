// Drift Delirium, the game's name, lettering and sign, drawn here once.
// A slanted cut splits DELIRIUM and shifts its top half: one road, sliced
// between worlds. The sign is the same cut through a single D.
export const name='Drift Delirium'
const line=d=>['s',d],area=d=>['f',d]
export const glyphs={
 D:[62,line('M9.5 9.5H27A25.5 25.5 0 0 1 52.5 35V65A25.5 25.5 0 0 1 27 90.5H9.5Z')],
 E:[55,line('M55 9.5H9.5V90.5H55'),area('M18 41H49V59H18Z')],
 F:[53,line('M53 9.5H9.5V100'),area('M18 43H47V61H18Z')],
 I:[19,area('M0 0H19V100H0Z')],
 L:[51,line('M9.5 0V90.5H51')],
 M:[80,area('M0 100V0H22L40 46 58 0H80V100H61.5V46L46 84H34L18.5 46V100Z')],
 R:[60,line('M9.5 100V9.5H35A13.5 13.5 0 0 1 48.5 23V43A13.5 13.5 0 0 1 35 56.5H9.5'),area('M23 60H43.5L60 100H39Z')],
 T:[58,area('M0 0H58V19H38.5V100H19.5V19H0Z')],
 U:[62,line('M9.5 0V77A13.5 13.5 0 0 0 23 90.5H39A13.5 13.5 0 0 0 52.5 77V0')]
}
let count=0
function text(letters,ink){
 let x=0,out=''
 ;[...letters].forEach((c,i)=>{
  const [width,...parts]=glyphs[c]
  out+=`<g transform="translate(${x} 0)">`+parts.map(([kind,d])=>kind==='s'?`<path d="${d}" fill="none" stroke="${ink}" stroke-width="19"/>`:`<path d="${d}" fill="${ink}"/>`).join('')+'</g>'
  x+=width+(i<letters.length-1?(c+letters[i+1]==='FT'?3:9):0)
 })
 return [out,x]
}
// The cut: everything above the slanted line moves by `shift`.
function sliced(body,width,at,shift,gap,rise){
 const id='dd'+count++,l=-60,r=width+60
 return `<clipPath id="${id}a"><path d="M${l} -9H${r}V${at-rise}L${l} ${at+rise}Z"/></clipPath><clipPath id="${id}b"><path d="M${l} ${at+rise+gap}L${r} ${at-rise+gap}V109H${l}Z"/></clipPath><g transform="translate(${shift} 0)"><g clip-path="url(#${id}a)">${body}</g></g><g clip-path="url(#${id}b)">${body}</g>`
}
const lean=(body,x=0,y=0,k=1)=>`<g transform="translate(${x} ${y}) scale(${k}) skewX(-12)">${body}</g>`
const svg=(box,body,more='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="${name}"${more}>${body}</svg>`
const inks={ink:'currentColor',road:'var(--brand,#ffbd40)'}
const lower=(road,shift=15,gap=5)=>{const [b,w]=text('DELIRIUM',road);return [sliced(b,w,48,shift,gap,11),w]}
// One line, for headers.
export function logo({ink,road}=inks){
 const [a,w]=text('DRIFT',ink),[b,v]=lower(road,10,4)
 return svg(`0 0 ${w+v+66} 100`,lean(a,22)+lean(b,w+44))
}
// Two lines, for titles.
export function stack({ink,road}=inks){
 const [a]=text('DRIFT',ink),[b,v]=lower(road)
 return svg(`0 0 ${v+42} 178`,lean(a,40,0,.72)+lean(b,22,78))
}
const sign=(road,strong)=>sliced(text('D',road)[0],62,48,strong?11:9,strong?9:6,strong?7:6)
export const mark=({road}=inks)=>svg('0 0 98 100',lean(sign(road),23))
export const icon=()=>svg('0 0 64 64','<rect width="64" height="64" rx="14" fill="#12161c"/>'+lean(sign('#ffbd40',true),18.5,9.5,.45))
// The sign as stencilled paint on a canvas, about 100 units high.
export function paint(g,ink){
 for(const top of [true,false]){
  g.save();g.transform(1,0,Math.tan(-Math.PI/15),1,23,0)
  if(top)g.translate(11,0)
  g.beginPath()
  if(top){g.moveTo(-60,-9);g.lineTo(122,-9);g.lineTo(122,41);g.lineTo(-60,55)}
  else{g.moveTo(-60,64);g.lineTo(122,50);g.lineTo(122,109);g.lineTo(-60,109)}
  g.clip();g.strokeStyle=ink;g.lineWidth=19;g.stroke(new Path2D(glyphs.D[1][1]));g.restore()
 }
}
