import {random,creekExtent} from './route.js'
// Tree locations are shared by the botanical mesh pass and the crown worker.
export function emergents(){
 const sites=[],rng=random(3961)
 for(const sign of [-1,1])for(let d=104;d<3060;d+=14+rng()*22){
    if(d>481&&d<788||sign>0&&creekExtent(d)>.12||inCourt(d,sign*10))continue
    const scale=.93+.31*rng()
    sites.push([d,sign*(6.4+4.24*scale),scale,rng()*6])
 }
 return sites
}
export function inCourt(d,l){
 return Math.abs(l)<23&&(Math.abs(d-408)<36||Math.abs(d-1470)<42||d>3026&&d<3120)
  ||l<0&&d>1690&&d<1890||d>92&&d<172&&l>0&&l<19
}
