import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
const cars=JSON.parse(await readFile('art/fleet/design.json','utf8'))
const destination=process.argv[2]||'captures'
const render=process.argv.includes('--renders')
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1440,height:960}})
const sheets=[]
for(const car of cars){
 const {name,no,type,id,paint,accent,glass:[a,b,c,d],sill,base,length,height,belt,wheel,tyre,track}=car
 const image=async view=>'data:image/jpeg;base64,'+(await readFile(destination+'/'+id+'-'+view+'.jpg')).toString('base64')
 const L=length/2,R=wheel/2,W=Math.max(track+tyre,car.body)
 const side=`<svg viewBox="0 0 980 540"><g transform="translate(490 440) scale(151 -120)" stroke-width=".011" stroke="#394653">
 <path d="M-3 0H3M${-base/2} -.4V${height+.15}M${base/2} -.4V${height+.15}" fill="none" stroke-dasharray=".03 .04"/>
 <path d="M${-L} ${sill+.09}V${belt-.14}L${a} ${belt} L${b} ${height}H${c}L${d} ${belt}H${L}V${sill}H${-L+.2}Z" fill="${paint}"/>
 <path d="M${a+.13} ${belt+.03}L${b+.04} ${height-.06}H${c-.04}L${d-.1} ${belt+.03}Z" fill="#1b2530"/>
 <path d="M${-L} ${sill+.12}H${L}" stroke="${accent}" stroke-width=".066"/>
 ${[-1,1].map(s=>`<g transform="translate(${s*base/2} ${R}) scale(.795 1)"><circle r="${R}" fill="#171d21"/><circle r="${R*.65}" fill="#333e46" stroke="#fafafa"/>${Array.from({length:10},(_,i)=>`<path transform="rotate(${36*i})" stroke="#aaaeb0" stroke-width=".033" d="M0 0V${R*.62}"/>`).join('')}<circle r=".09" fill="#171d21"/></g>`).join('')}
 <path d="M${-base/2} -.29h${base}" stroke="${paint}" stroke-width=".02"/></g></svg>`
 const dims=[['Length',length],['Width',W],['Roof',height],['Wheelbase',base],['Tyre Ø',wheel]]
 sheets.push(`<section style="--ink:${paint}"><header><b>DIMENSION &nbsp; SP &nbsp; / &nbsp; VEHICLE STUDIO</b><span>${render?'MODEL REVIEW':'DESIGN STUDY'} &nbsp; &nbsp; ${id.toUpperCase()} &nbsp; · &nbsp; ${no}</span></header><main><article><small>${type.toUpperCase()}</small><h1>${name} <i>${no}</i></h1><p>${car.brief}</p><ul>${car.details.map(t=>'<li>'+t+'</li>').join('')}</ul><div class="paint"><b></b><b style="background:${accent}"></b><b style="background:#242c33"></b>${car.finish}</div></article><div class="art">${render?'<img src="'+await image('hero')+'">':side}</div></main><aside>${dims.map(([k,v])=>'<span>'+k+'<strong>'+Math.round(v*1000)+' <em>mm</em></strong></span>').join('')}</aside>${render?'<figure>'+ (await Promise.all(['front','side','rear'].map(async v=>'<img src="'+await image(v)+'">'))).join('')+'</figure>':'<div class="note">Design targets in millimetres &nbsp; / &nbsp; Side profile study</div>'}<footer>Proportion reference &nbsp; / &nbsp; <a href="${car.url}">${car.ref}</a><span>Original design &nbsp; / &nbsp; Series 01</span></footer></section>`)
}
const height=render?1110:856
await page.setContent(`<style>@page{size:1440px ${height}px;margin:0}*{box-sizing:border-box}body{margin:0;font:18px Helvetica;color:#202629}section{height:${height}px;padding:32px 58px;break-after:page;overflow:hidden;background:#f7f7f5}header,footer,aside,main,.paint,figure{display:flex;justify-content:space-between;align-items:center}header,footer{font:16px monospace;border-bottom:1px solid #999;padding:8px 0 19px}article{width:390px;position:relative;z-index:1}.art{width:914px;height:548px;display:grid;align-items:center}.art img{width:100%;height:540px;object-fit:contain}small{letter-spacing:3px;font-weight:bold}h1{font-size:76px;letter-spacing:-4px;margin:10px 0}i{color:var(--ink)}p{line-height:1.45;font-size:21px}ul{list-style:none;padding:0;line-height:1.72}li:before{content:"—  ";color:var(--ink)}.paint{justify-content:start;gap:5px;font-size:16px}.paint b{width:41px;height:26px;background:var(--ink)}.paint b:last-child{margin-right:10px}aside{border-block:1px solid #babebb;padding:16px 0}aside span{font:16px monospace;text-transform:uppercase}strong{display:block;font:500 34px Helvetica;margin-top:7px;text-transform:none}em{font:18px Helvetica}footer{border:none;border-top:1px solid #bbb;margin-top:10px;justify-content:start;padding-top:17px;color:#4e585e}footer span{margin-left:auto}a{color:inherit}figure{margin:8px 0;height:257px}figure img{width:32.8%;height:100%;object-fit:contain}.note{margin:20px 0;color:#465562}</style>`+sheets.join(''))
await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
await page.pdf({path:destination+(render?'/Fleet.pdf':'/Design.pdf'),printBackground:true,preferCSSPageSize:true})
for(let i=0;i<3;i++)await page.locator('section').nth(i).screenshot({path:destination+'/'+cars[i].id+(render?'-sheet':'-design')+'.jpg',quality:92})
await browser.close()
