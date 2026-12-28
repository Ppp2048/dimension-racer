import {START} from './finale.js'
import {profile,distance,stops} from './instruments.js'
import {atlas} from './atlas.js'
import {LENGTH} from './course.js'

const icons={
  play:'M6 4 19 12 6 20Z',
  car:'M3 16v-5l3-6h12l3 6v5H3ZM4 10h16M6 13h2m8 0h2M5 16v3m14-3v3',
  route:'m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2ZM9 3v15m6-12v15',
  time:'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 10v4l3 2M10 2h4m4 5 2-2',
  race:'M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0M5 9c5-4 9 4 15 0M10 4v10m5-9v10',
  photo:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  settings:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h5m4 0h9M7 4h4v4H7Zm7 6h4v4h-4Zm-6 6h4v4H8Z',
  help:'M2 5h20v14H2ZM6 9h1m4 0h1m4 0h1M7 15h10',
  restart:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  spot:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  drive:'M5 21 9 3m6 0 4 18M12 5v2m0 4v2m0 4v2',
  back:'M20 12H4m8-8-8 8 8 8'
}
const $=id=>document.getElementById(id)
const panel=$('panel'),content=$('content')
import {tourPanel} from '../series/pause.js'
import {labels as cars,vehicles} from './garage.js'
export {cars}
export function menu({get,mode,launch,savePhoto,change,resume,format,skip}) {
  let rows=[],index=0,page='pause',cursor
  function focus(i){
    index=(i+rows.length)%rows.length
    rows.forEach((b,j)=>b.classList.toggle('active',index===j))
    rows[index].focus({preventScroll:true})
    rows[index].scrollIntoView({block:'nearest'})
    cursor?.(index)
  }
  function row(id,icon,label,action,detail=''){
    const b=document.createElement('button')
    b.className='row'
    b.id=id
    const token=icons[icon]?'<svg viewBox="0 0 24 24"><path d="'+icons[icon]+'"/></svg>':'<strong>'+icon+'</strong>'
    b.innerHTML=token+'<span>'+label+'</span><span>'+detail+'</span>'
    const i=rows.length
    b.onpointermove=e=>{if(e.pointerType==='mouse'&&index!==i)focus(i)}
    b.onclick=action
    rows.push(b)
    content.append(b)
  }
  const add=html=>content.insertAdjacentHTML('beforeend',html)
  function back(){
    if(document.body.classList.contains('hiddenPhoto'))document.body.classList.remove('hiddenPhoto')
    else if(page==='pause'||page==='finish')resume()
    else show('pause')
  }
  const refresh=(key,value)=>{change(key,value);show(page,index)}
  function show(key='pause',at=0){
    page=key
    mode(key)
    const {drive,model,type,best,metric,view,muted,saved,photo,rank,times,improved,limited}=get()
    const dist=s=>distance(s,metric)
    rows=[]
    cursor=null
    content.replaceChildren()
    $('heading').textContent=({pause:'Paused',route:'Route map',cars:'Garage',help:'Controls',settings:'Settings',photo:'Photo mode',finish:type==='Race'?'Finished  '+rank+' / 3':type==='Tour'?'Route complete':format(drive.elapsed)})[key]
    $('identity').innerHTML=cars[model]+'<span>'+dist(drive.s)+'</span>'
    $('back').innerHTML='<kbd>Esc</kbd> '+(key==='pause'?'Resume':key==='finish'?'New drive':'Back')
    if(key==='pause'){
      row('continue','play','Resume',resume)
      if(drive.finale?.phase==='clip')row('skip','play','Skip cinematic',skip)
      if(type==='Story'){
        row('restart','restart','Restart chapter',()=>launch('Story'))
        row('settings','settings','Settings',()=>show('settings'))
        row('help','help','Controls',()=>show('help'))
        row('free','drive','Leave the story',()=>{const url=new URL(location.href);url.searchParams.delete('story');location.assign(url)})
      }else{
      row('switch','car','Change car',()=>panel.querySelector('.sp-feature').click(),cars[model].replace('Porsche ',''))
      row('route','route','Route map',()=>show('route'),dist(LENGTH))
      if(saved>5&&saved<LENGTH-10&&Math.abs(saved-drive.s)>10)row('saved','spot','Saved drive',()=>launch('Tour',saved),dist(saved))
      row('finale','play','Last Gate',()=>launch('Tour',START-45,true),'Finale')
      row('race','race','Road race',()=>launch('Race'),'3 cars')
      row('start','time','Time trial',()=>launch('Trial'),best?format(best):'4 sectors')
      row('photo','photo','Photo mode',()=>show('photo'))
      row('settings','settings','Settings',()=>show('settings'))
      row('help','help','Controls',()=>show('help'))
      row('restart','restart',type==='Tour'?'Restart drive':'Restart '+type.toLowerCase(),()=>launch(type))
      if(type!=='Tour')row('home','drive','Free drive',()=>launch('Tour'))
      }
    }else if(key==='route'){
      add('<div class="meta">Elevation &nbsp; / &nbsp; '+dist(LENGTH)+'</div><canvas id="profile" width="840" height="190" aria-label="Elevation and sector markers"></canvas>')
      const points=stops.slice(0,-1)
      at=points.findLastIndex(([s])=>s<=drive.s)
      cursor=i=>{
        const target=points[i]?.[0]
        profile($('profile'),drive.s,target,metric)
        atlas($('atlas'),drive.s,target,dist(LENGTH))
      }
      $('atlas').onclick=e=>{
        // offsetX/Y stay in canvas CSS coordinates on rotated phones.
        const u=e.offsetX/$('atlas').clientWidth, v=e.offsetY/$('atlas').clientHeight
        const current=Number($('atlas').dataset.sector)
        const sector=v>.78?Math.floor((u-.044)*4/.912):current+(u<.5?-1:1)
        focus(points.length-4+Math.min(3,Math.max(0,sector)))
      }
      points.forEach(([s,label],i)=>row('point'+i,'0'+(i+1),label,()=>launch('Tour',s),dist(s)))
      add('<p>Select a starting point for a new free drive.</p>')
    }else if(key==='cars'){
      cars.forEach((name,i)=>row('car'+i,'car',name,async()=>{if(await change('model',i))show('pause',1)},i===model?'Driving':''))
      cursor=i=>change('preview',i)
      add('<p>Choose a car to continue from this position.</p>')
    }else if(key==='settings'){
      row('audio','settings','Sound',()=>refresh('muted',!muted),muted?'Off':'On')
      row('unit','settings','Units',()=>refresh('metric',!metric),metric?'km/h':'mph')
      row('camera','photo','Camera',()=>refresh('view',(view+1)%4),['Chase','Wide','Bonnet','Driver'][view])
      row('effects','settings','Reduced motion',()=>refresh('limited',!limited),limited?'On':'Off')
    }else if(key==='photo'){
      row('angle','photo','View',()=>refresh('photo',(photo+1)%4),['Rear quarter','Front quarter','Low chase','Overhead'][photo])
      row('save','photo','Save photograph',savePhoto,'PNG')
      row('hide','play','Hide controls',()=>document.body.classList.add('hiddenPhoto'))
      add('<p>Tap the image or press Esc to bring the controls back.</p>')
    }else if(key==='help'){
      for(const [label,control] of [['Accelerate / Brake','W / S  ·  ↑ / ↓'],['Steer','A / D  ·  ← / →'],['Handbrake','Space'],['Recover','R'],['Menu / Resume','Esc'],['Camera / Hide HUD','C / H'],['Sound / Fullscreen','M / F']])
        add('<div class="datum">'+label+'<span>'+control+'</span></div>')
      add('<p>Follow the gold line. In time trials, a rail strike adds 1.5 s and recovery adds 3 s. Road races use two non-contact rivals.</p><a id="notices" href="NOTICES.txt" download="Drift Delirium Credits.txt">Vehicle and asset credits ↓</a>')
    }else if(key==='finish'){
      if(type==='Trial'){
        add('<p>'+(improved?'New personal best':'Personal best · '+format(best))+'</p>')
        times.forEach((t,i)=>add('<div class="datum">Sector 0'+(i+1)+'<span>'+format(t-(times[i-1]||0))+'</span></div>'))
        add('<p>Includes '+drive.penalty.toFixed(1)+' s in penalties.</p>')
      }else add('<p>'+cars[model]+' &nbsp; / &nbsp; '+dist(LENGTH-drive.origin)+'</p>')
      if(type==='Tour')row('replay','play','Replay finale',()=>launch('Tour',START-45,true))
      row('continue','play',type==='Tour'?'Drive again':'Race again',resume)
      row('home','route','Route map',()=>show('route'))
    }
    if(key!=='pause'&&key!=='finish')row('return','back','Back',back)
    tourPanel(panel,2,key==='pause',async id=>{
      const index=vehicles.indexOf(id)
      if(index<0)return false
      mode('cars')
      const ok=await change('model',index)
      show('pause',1)
      return ok
    })
    if(!panel.open)panel.showModal()
    focus(at)
  }
  panel.oncancel=e=>{e.preventDefault();back()}
  panel.onclick=e=>{if(e.target===panel&&document.body.classList.contains('hiddenPhoto'))back()}
  panel.onkeydown=e=>{
    if(e.key==='Escape')return
    if(['ArrowDown','ArrowUp','Tab'].includes(e.key)){
      e.preventDefault()
      focus(index+((e.key==='ArrowUp'||e.shiftKey)?-1:1))
    }
    if(e.key==='Enter'&&e.repeat)e.preventDefault()
  }
  $('choose').onclick=()=>rows[index].click()
  $('back').onclick=back
  return show
}
