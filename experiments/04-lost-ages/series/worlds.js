// One list of worlds for the garage, the loading screens and the pause menu.
export const worlds=[
 {id:'alpine',name:'Alpine Pass',line:'24 km of mountain road above the lake',port:5198,env:'VITE_ALPINE_URL',query:''},
 {id:'celestial',name:'Celestial Divide',line:'Marble causeways over a storm of light',port:5197,env:'VITE_CELESTIAL_URL',query:''},
 {id:'glitch',name:'Glitched Reality',line:'A broken road through the void',port:5195,env:'VITE_GLITCH_URL',query:''},
 {id:'paper',name:'Unfinished World',line:'A city on paper, still being drawn in pencil',port:5260,env:'VITE_PAPER_URL',query:'go&tour'},
 {id:'desert',name:'Lost Ages',line:'Open sand below the pharaohs',port:5196,env:'VITE_LOST_AGES_URL',query:''},
 {id:'wilds',name:'Living Wilds',line:'Rainforest, rivers and ruins',port:5250,env:'VITE_WILDS_URL',query:'wilds&go'}
]
export const art=id=>new URL(`./loading/${id}.jpg`,import.meta.url).href
export function address(world,car,room,env={},metric=true,phone=''){
 const w=worlds.find(w=>w.id===world)
 const url=new URL(env[w.env]||'http://127.0.0.1:'+w.port+'/',location.href)
 for(const key of w.query.split('&').filter(Boolean))url.searchParams.set(key,'1')
 url.searchParams.set('vehicle',car)
 // Every world starts in the units the player last used.
 url.searchParams.set('metric',metric?'1':'0')
 if(room)url.searchParams.set('room',room)
 if(phone)url.searchParams.set('phone',phone)
 return url
}
