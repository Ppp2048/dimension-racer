import {labels,chapters} from '../../chapters.mjs'
const n=value=>value.toLocaleString('en-US')
const worlds=chapters.map(c=>c[2])
const icon='<svg viewBox="0 0 84 32" width="54" aria-hidden="true"><path fill="#ef4c2d" d="M12 2h28l6 8-6 13-11 7H1l8-18h12l-4 9h10l5-4 2-6H8z"/><path fill="currentColor" d="M47 2h29l6 7-4 9-9 5 6 7H60l-7-10-4 10H36l8-17h23l1-3H50z"/></svg>'
function chart(names,rows,sort){
  const ranked=names.map((name,i)=>({name,drives:rows.find(r=>r.item===i)?.drives??0}))
  if(sort)ranked.sort((a,b)=>b.drives-a.drives)
  const max=Math.max(1,...ranked.map(x=>x.drives))
  return ranked.slice(0,6).map(({name,drives})=>
    `<li><div>${name}</div><i><u style="width:${drives/max*100}%"></u></i><b>${n(drives)}</b></li>`).join('')
}
function gaps(rows,crossing){
  const list=rows.filter(x=>(x.segment===-1)===crossing).slice(0,6)
  const region=({world,segment})=>crossing?worlds[world]+' → '+worlds[(world+1)%worlds.length]:
    worlds[world]+' · '+n(segment*250)+'–'+n(segment*250+250)+' m'
  if(!list.length)return '<p class="quiet">No '+(crossing?'handoffs':'road frames')+' over the threshold in this period.</p>'
  return `<div class="scroll"><table><thead><tr><th>${crossing?'Transition':'Section'}</th><th>Drives</th><th>Slow</th><th>Share</th><th>Longest</th></tr></thead>
   <tbody>${list.map(x=>`<tr><td>${region(x)}</td><td>${n(x.drives)}</td><td>${n(x.hitches)}</td><td>${(x.hitches/x.frames*100).toFixed(1)}%</td><td>${n(x.peak)} ms</td></tr>`).join('')}</tbody></table></div>`
}
function panel({totals:t,cars,worlds:reach,sections},index){
 const card=(label,v,more)=>`<div><span>${label}</span><strong>${n(v)}</strong><small>${more}</small></div>`
 const completion=t.players?Math.round(t.finishers/t.players*100)+'% of players':'No drives yet'
 return `<section id="period${index}">
   <div class="numbers">
    ${card('Page views',t.views,n(t.visitors)+' unique browsers')}
    ${card('Drives',t.drives,n(t.players)+' unique players')}
    ${card('Returning players',t.returners,n(t.repeat)+' played multiple times')}
    ${card('Finished a tour',t.finishers,completion+' · '+n(t.laps)+' laps')}
   </div>
   ${t.views?'':'<p class="notice">Waiting for the first visit. Players can enable <b>Share play stats</b> in Settings.</p>'}
   <div class="charts">
     <article><h2>Most driven cars <span>Drives</span></h2><ol>${chart(labels,cars,true)}</ol></article>
     <article><h2>Worlds reached <span>Drives</span></h2><ol>${chart(worlds,reach,false)}</ol></article>
   </div>
   <article class="wide">
    <h2>Slow spots <span>80 ms or longer</span></h2>
    <div class="switch">
     <input type="radio" name="type${index}" id="road${index}" checked><label for="road${index}">Road frames</label>
     <input type="radio" name="type${index}" id="join${index}"><label for="join${index}">World transitions</label>
     <div>${gaps(sections,false)}</div><div>${gaps(sections,true)}</div>
    </div>
   </article>
   <div class="actions"><span>Sound tests <b>${n(t.tests)}</b></span><span>Pauses <b>${n(t.pauses)}</b></span><span>Mid-drive swaps <b>${n(t.swaps)}</b></span></div>
 </section>`
}
export function dashboard(periods,time){
 return `<!doctype html><html lang="en"><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 <title>Tour overview · Dimension Racer</title><link rel="icon" href="data:,">
 <style>
 *{box-sizing:border-box}body{margin:0;background:#f5f6f8;color:#18212c;font:1rem/1.5 "Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums}
 header{background:white;border-bottom:1px solid #e2e5eb}main,header>div{width:min(1120px,93%);margin:auto}
 header>div,nav,.brand,h2,.actions,.private{display:flex;align-items:center;gap:12px}header>div,nav,h2{justify-content:space-between}
 header>div{height:62px}.brand{font-weight:700;letter-spacing:-.03em}.private,small,p,h2 span,.numbers span,footer,.actions,th{font-weight:400;color:#556274;font-size:.88rem}
 .private{gap:6px}h1{margin:0;font-size:clamp(1.6rem,4vw,2.15rem);letter-spacing:-.045em;line-height:1.2}nav{margin:30px 0 20px;flex-wrap:wrap}
 p{margin:6px 0 0}a{color:inherit;text-underline-offset:3px}.filters{display:flex;background:#e8ebf0;padding:4px;border-radius:10px}
 label{cursor:pointer;font-size:.9rem;font-weight:600;color:#526074;padding:6px 14px;border-radius:7px}input{position:absolute;opacity:0;width:1px}
 main:has(#p0:focus-visible) [for=p0],main:has(#p1:focus-visible) [for=p1],main:has(#p2:focus-visible) [for=p2],input:focus-visible+label{outline:2px solid #ca3d23}
 main:has(#p0:checked) [for=p0],main:has(#p1:checked) [for=p1],main:has(#p2:checked) [for=p2]{background:white;box-shadow:0 1px 3px #12254324;color:#101b2a}
 section{display:none}#p0:checked~#period0,#p1:checked~#period1,#p2:checked~#period2{display:block}
 .numbers,article{background:white;border:1px solid #e3e6ec;border-radius:14px;padding:20px 24px}
 .numbers{display:grid;grid-template-columns:repeat(4,1fr);padding:22px 0}.numbers>div{padding:0 24px;border-left:1px solid #e4e7ec}.numbers>div:first-child{border:0}
 strong{display:block;font-weight:650;font-size:2.15rem;line-height:1.35;letter-spacing:-.045em}
 .charts{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:18px 0}h2{margin:0;font-size:1.15rem;letter-spacing:-.025em}h2 span{letter-spacing:0}
 ol{list-style:none;margin:14px 0 0;padding:0}li{display:grid;grid-template-columns:minmax(0,1.6fr) 1fr minmax(28px,auto);gap:14px;align-items:center;font-size:.935rem;min-height:35px}li b{text-align:right;font-weight:600}
 i,u{display:block;height:7px;border-radius:4px}i{background:#f0f2f5}u{background:#ef5938}article+article u{background:#405977}
 .notice,.quiet{background:#f0f3f7;padding:12px 16px;border-radius:8px;margin-top:16px}
 .switch{margin-top:16px}.switch>div{display:none}.switch label{display:inline-block;color:#596574;border-radius:0;padding:5px 0 8px;margin-right:20px}
 .switch input:checked+label{border-bottom:2px solid #ef5938;color:#18212c}.switch input:first-of-type:checked~div:first-of-type,.switch input:last-of-type:checked~div:last-of-type{display:block}
 .scroll{overflow:auto}table{border-collapse:collapse;text-align:right;width:100%;white-space:nowrap;font-size:.94rem}td,th{border-top:1px solid #e6e9ed;padding:10px 0 10px 22px}td:first-child,th:first-child{text-align:left;padding-left:0}
 .actions{gap:24px;padding:15px 0;flex-wrap:wrap}.actions b{margin-left:5px;color:#121d2a}
 footer{border-top:1px solid #dfe4e9;padding:14px 0 30px}details{max-width:830px}summary{cursor:pointer}
 @media(max-width:870px){.charts{grid-template-columns:1fr}.numbers{grid-template-columns:1fr 1fr;row-gap:18px}.numbers>div:nth-child(3){border:0}.numbers>div,article{padding-inline:15px}li{grid-template-columns:2fr 1fr auto}}
 @media(max-width:520px){.brand{font-size:.92rem;gap:6px}.brand svg{width:39px}.private{font-size:.8rem}nav{margin:20px 0 14px}.numbers{padding:14px 0}strong{font-size:1.8rem}li{font-size:.875rem;gap:10px;line-height:1.26}h2{font-size:1rem}.actions{gap:8px 18px}.switch label{margin-right:14px}}
 </style>
 <header><div><div class="brand">${icon}Dimension Racer</div><div class="private"><svg width="16" height="16" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.6"><path d="M6 9V6a4 4 0 0 1 8 0v3"/><rect x="3.5" y="9" width="13" height="9" rx="2"/></svg>Creator only</div></div></header>
 <main>
 ${[0,1,2].map(i=>`<input id="p${i}" aria-label="${['Today','7 days','30 days'][i]}" type="radio" name="period" ${i===1?'checked':''}>`).join('')}
 <nav><div><h1>Tour overview</h1><p>Opted-in activity · ${time.toISOString().slice(0,16).replace('T',' ')} UTC · <a href="">Refresh</a></p></div>
 <div class="filters"><label for="p0">Today</label><label for="p1">7 days</label><label for="p2">30 days</label></div></nav>
 ${periods.map(panel).join('')}
 <footer><details><summary>How these numbers work</summary>
 <p>Each game page load counts once. A drive counts once per page when the car moves. Each player represents a browser ID. Repeat players drove on multiple visits, returning players on multiple UTC days within the period. Clearing storage or changing devices can split a player.</p>
 <p>A lap crosses all six worlds in order and returns to the starting world. Each car and world counts once per drive. The charts show up to six entries.</p>
 <p>Road samples measure time between moving frames in 250 m stretches. Transitions measure the wait from exit to first paint. The Sphinx crossing stays in one renderer. The table ranks the six most frequent slow spots and shows the share of slow samples in each.</p></details></footer>
 </main></html>`
}
