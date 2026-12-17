import {wards,citadels,temples,shrines} from './asgard.js'
import {asset} from './assets.js'
import {frame,LENGTH} from './route.js'

// tools/survey-scene.js renders the actual road and islands at two angles.
// Each image covers the next 1,024 metres of northing, with its origin at
// world Z = +170. The driving chart rotates with the road. The survey reads left to right.
const sheets={nav:[],asgard:[]}
export async function loadAtlas(){
  await Promise.all(Object.keys(sheets).flatMap(name=>Array.from({length:4},async(_,i)=>{
    const image=new Image()
    image.src=asset(name+'-'+i+'.webp')
    await image.decode()
    sheets[name][i]=image
  })))
}
function strip(c,name,lo,hi){
  sheets[name].forEach((image,i)=>{
    const x=i*1024-170
    if(x<hi&&x+1024>lo)c.drawImage(image,x,-290,1024,640)
  })
}
export function localChart(c,p){
  c.save()
  c.rotate(-Math.PI/2)
  c.beginPath();c.rect(0,-290,3560,640);c.clip()
  c.globalAlpha=.87
  strip(c,'nav',-p.z-185,-p.z+185)
  c.restore()
}
const names=['Bifröst','Ivory Terraces','The Fracture','Stillness','Last Gate']
const places=[
  [[shrines[1],'Sun shrine'],[wards[0],'Lower falls']],
  [[wards[2],'High falls'],[citadels[3],'West keep']],
  [[citadels[5],'Broken crown'],[citadels[6],'East ruins']],
  [[wards[6],'Mist falls'],[temples[8],'Observatory']]
]
const gold='#ffcf78'
export function atlas(canvas,position,selection,total){
  const c=canvas.getContext('2d')
  const here=position,selected=selection
  const sector=Math.min(3,Math.max(0,Math.floor((selected>=0?selected:here)/900)))
  canvas.dataset.sector=String(sector)
  canvas.setAttribute('aria-label','Asgard sector '+(sector+1)+' of 4, '+names[sector]+' to '+names[sector+1]+'. Select a sector on the overview to preview.')
  const start=sector*900, end=start+900
  const centre=-(frame(start).z+frame(end).z)/2
  const x=p=>500+(.94*(-p.z-centre))
  const y=p=>311+.94*(.8*(p.x-30)-.6*p.y)
  const point=s=>{const p=frame(s);return [x(p),y(p)]}
  function label(text,x,y,size,align='left',color='white'){
    c.fillStyle=color;c.font='600 '+size+'px Barlow, sans-serif';c.textAlign=align;c.fillText(text,x,y)
  }
  function stroke(color,width){
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function marker(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  c.save();c.scale(2,2)
  c.fillStyle='#08121d';c.fillRect(0,0,1000,650)
  c.save()
  c.translate(500-centre*.94,311-30*.94);c.scale(.94,.94)
  strip(c,'asgard',centre-540,centre+540)
  c.restore()
  const vignette=c.createLinearGradient(0,0,0,650)
  for(const [at,alpha] of [[0,.95],[.22,.23],[.48,0],[.68,.18],[.87,.94],[1,1]])
    vignette.addColorStop(at,'rgba(5,13,22,'+alpha+')')
  c.fillStyle=vignette;c.fillRect(0,0,1000,650)
  label('ASGARD',35,56,36,'left',gold)
  label('0'+(sector+1)+'    /    04',960,56,28,'right')
  label(names[sector]+'   →   '+names[sector+1],35,103,33)
  // Body of the road and named start/finish points.
  c.lineCap='round';c.lineJoin='round'
  c.beginPath()
  for(let s=start;s<=end;s+=3)c.lineTo(...point(s))
  stroke('#211714be',9);stroke(gold,5)
  for(const s of [start,end]){
    const [u,v]=point(s)
    marker(u,v,12,'#101721');stroke('white',3);marker(u,v,5,gold)
  }
  c.shadowColor='#020915';c.shadowBlur=9
  for(const [[s,offset,altitude],title] of places[sector]){
    const p=frame(s,offset)
    p.y+=altitude
    const u=x(p),v=y(p)
    const h=offset<0?157:465
    c.beginPath();c.moveTo(u,v);c.lineTo(u,h);stroke('#f6f5ebcc',2)
    marker(u,v,6,'#fff')
    label(title,u,h+(offset<0?-10:33),28,'center')
  }
  const live=(u,v,r)=>{
    c.fillStyle='#ffffff'
    c.beginPath();c.moveTo(u+r,v);c.lineTo(u-r*.8,v+r*.74);c.lineTo(u-.45*r,v);c.lineTo(u-r*.8,v-r*.74);c.closePath()
    stroke('#071018',6);c.fill()
  }
  if(here>=start&&here<=end)live(...point(here),20)
  label('N  →',957,491,26,'right')
  c.shadowBlur=0
  // The entire drive stays visible below the detailed sheet.
  const overview=s=>[44+912*frame(s).z/frame(LENGTH).z,562+(frame(s).x-26)*.29]
  for(let i=0;i<4;i++){
    c.beginPath()
    for(let j=0;j<=900;j+=6)c.lineTo(...overview(i*900+j))
    stroke(i===sector?gold:'#97a8b7',i===sector?7:4)
    marker(...overview(i*900),6,'white')
  }
  marker(...overview(LENGTH),6,'white')
  if(here>=0)live(...overview(here),14)
  label('Celestial Divide',36,628,27)
  label(total,960,628,27,'right',gold)
  c.restore()
}
