const live='https://dimension-racer.leaflessmacaw256.chatgpt.site/creator'
const fmt=n=>Number(n).toLocaleString('en-US')
export function dashboard(totals,days,now,mode){
  const stamp=new Date(now).toISOString()
  const max=Math.max(1,...days.flatMap(row=>[row.opens,row.plays]))
  const recent=days.filter(row=>row.day>=new Date(now-6*86400000).toISOString().slice(0,10))
  const metric=(label,key)=>`<section><b>${label}</b><strong id="${key}">${fmt(totals[key])}</strong>
    <small>${fmt(recent.reduce((v,r)=>v+r[key],0))} in the last 7 days</small></section>`
  const cell=n=>`<td><i style="width:${Math.round(100*n/max)}%"></i>${fmt(n)}</td>`
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Tour totals · Dimension Racer</title>
  <style>
  *{box-sizing:border-box}body{background:#0d1015;color:#eff3fa;font:16px/1.5 system-ui;font-variant-numeric:tabular-nums;margin:0}
  main{max-width:850px;margin:auto;padding:5vh 5%}header,article,nav{display:flex;justify-content:space-between;gap:14px}
  header,small,th,p{color:#aab5c4;font-size:14px;font-weight:400}header{border-bottom:1px solid #38424f;padding-bottom:20px;flex-wrap:wrap}
  header b{font-style:italic;letter-spacing:1px;color:white}span{color:#ff7559}h1{font-size:clamp(32px,6vw,52px);margin:32px 0 0;letter-spacing:-.04em}
  article{margin:28px 0}section{flex:1;background:#181e26;padding:clamp(12px,3vw,24px);border-radius:12px;border-top:3px solid #7ab7f5}
  section+section{border-color:#ff7559}strong{display:block;font-size:clamp(25px,6vw,48px);letter-spacing:-.04em;overflow-wrap:anywhere}
  table{width:100%;border-collapse:collapse;text-align:right;white-space:nowrap}th,td{width:33%;padding:10px 0;border-bottom:1px solid #29323d}
  th:first-child,td:first-child{text-align:left}td{position:relative}i{position:absolute;bottom:0;right:0;height:3px;background:#7ab7f5}
  td:last-child i{background:#ff7559}a{color:#fcfcfc;text-underline-offset:4px}nav{margin:28px 0;flex-wrap:wrap}h2{font-size:18px}
  @media(max-width:450px){section small{font-size:12px}article{gap:7px}td,nav{font-size:14px}}
  </style><main><header><b>DIMENSION <span>RACER</span></b>${mode==='local'?'Local tests only':mode==='download'?'Offline copy':'Private · Creator'}</header>
  <h1>Tour totals</h1><small>Updated ${stamp.slice(0,10)} at ${stamp.slice(11,19)} UTC</small>
  <article>${metric('Opens','opens')}${metric('Plays','plays')}</article>
  <p>An open counts a visible game page. A play counts the first drive on that page. Reloads can count again. These totals can include repeat visitors and automated traffic.</p>
  <nav>${mode==='live'?'<a href="/creator">Refresh totals</a><a href="/creator/download">Save offline copy ↓</a>':'<a href="'+live+'">Open private live totals ↗</a>'}</nav>
  <h2>Daily activity</h2><small>Last 30 days · UTC · Active days only</small>
  ${days.length?'<table><thead><tr><th>Date</th><th>Opens</th><th>Plays</th></tr></thead><tbody>'+days.map(r=>'<tr><td>'+new Date(r.day).toISOString().slice(0,10)+'</td>'+cell(r.opens)+cell(r.plays)+'</tr>').join('')+'</tbody></table>':'<p>No activity yet.</p>'}
  </main></html>`
}
