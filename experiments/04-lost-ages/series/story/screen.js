import {trace} from './pulse.js'
import {stack} from '../brand.js'
import './screen.css'

const choices=[['again','Drive it again'],['free','Free drive'],['home','Garage']]
/** names: {who:shown}. title and next are the last card's heading and small print, chapter picks her drawing for it. */
export function screen({names,chapter=1,title,next,buttons=choices,ink='244,241,234',hot='255,198,90'}){
  const root=document.createElement('div')
  root.id='story'
  root.innerHTML=`<div class="cover"></div>
<div class="ask" role="status"><kbd></kbd><span></span></div>
<div class="low"><p class="line" aria-live="polite"><b></b><span></span></p></div>
<div class="beat"><canvas width="600" height="88" role="img" aria-label="Pulse"></canvas><b aria-hidden="true"></b></div>
<div class="card open"><p>Headphones on.</p><small>Press any key</small></div>
<div class="card title">${stack({ink:'#f4f1ea',road:'#ffbf42'})}</div>
<div class="card end"><div class="words"><h2>${title}</h2><ul class="gap"></ul><p>${next}</p><nav>${buttons.map(([to,text])=>`<button type="button" data-to="${to}">${text}</button>`).join('')}</nav></div><img src="${new URL(`./drawings/${chapter}.webp`,import.meta.url).href}" alt="" width="780" height="576"></div>`
  document.body.append(root)
  const $=q=>root.querySelector(q),line=$('.line'),ask=$('.ask'),cover=$('.cover'),pen=$('canvas').getContext('2d'),count=$('.beat b')
  let phase=0,tape=[],shown=0
  return {root,
    /** The colours of the line: at rest, and when the heart is racing. */
    tint(a,b=hot){ink=a;hot=b},
    cover(opacity,colour='#000'){cover.style.background=colour;cover.style.opacity=opacity},
    mode(name){document.body.dataset.story=name},
    card(name){for(const c of root.querySelectorAll('.card'))c.classList.toggle('on',!!name&&c.classList.contains(name));root.toggleAttribute('data-over',name==='open'||name==='end')},
    say(who,text){
      line.className='line on '+who
      line.firstChild.textContent=names[who];line.lastChild.textContent=text
    },
    quiet(){line.classList.remove('on')},
    /** A key with a minus in front is one to let go of. */
    ask(key,text){
      if(!text){ask.classList.remove('on');return}
      const lift=key[0]==='-';ask.className='ask on'+(lift?' lift':'');ask.firstChild.textContent=lift?key.slice(1):key;ask.lastChild.textContent=text
    },
    answered(){ask.classList.add('done')},
    /** Draw the heartbeat as it happens. alive=false draws the flat line. */
    pulse(dt,bpm,value,alive=true){
      phase+=dt*bpm/60
      tape.push(alive?trace(phase%1)*(.55+value/220):0)
      if(tape.length>220)tape=tape.slice(-220)
      // The figure changes with the beat, or it would only flicker.
      const beat=alive?Math.floor(phase):-1;if(beat!==shown){shown=beat;count.textContent=alive?Math.round(bpm):'0'}
      pen.clearRect(0,0,600,88)
      pen.lineWidth=4;pen.lineJoin=pen.lineCap='round'
      const colour=!alive||value<22?'255,92,78':value>78?hot:ink
      // The line fades towards the old end, as on a real monitor.
      for(let i=1;i<tape.length;i++){
        pen.strokeStyle='rgba('+colour+','+(.08+.92*(i/tape.length)**1.6).toFixed(3)+')'
        pen.beginPath();pen.moveTo((i-1)*600/220,58-tape[i-1]*46);pen.lineTo(i*600/220,58-tape[i]*46);pen.stroke()
      }
    },
    end(text,act){
      $('.gap').replaceChildren(...text.split(/(?<=[.!?]) (?=[A-Z])/).map(t=>Object.assign(document.createElement('li'),{textContent:t})))
      for(const b of root.querySelectorAll('.end button'))b.onclick=()=>act(b.dataset.to)
      this.card('end');root.querySelector('.end button').focus({preventScroll:true})
    }}
}
