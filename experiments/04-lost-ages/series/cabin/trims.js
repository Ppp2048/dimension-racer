// How each cabin is dressed and where the driver sits in it. Colours are linear.
// Numbers are the material ids in art/cockpit.py; both lists have to agree.
const HIDE=0,NUBUCK=2,CARBON=9,PAINTED=10,VENEER=13,TANNED=14,LINING=15,DASH=35,PAD=37,GLOVE=45,GAUNTLET=46,GLOVE_PAD=47,BRASS=58,SADDLE=59,BURL=65,SUEDE=67,RIM=75,RED=77,GRAIN=80
const black=[.052,.052,.055],char=[.085,.085,.089]
// eye: height above the road and distance behind the middle of the car, metres
export const trims={
  carbon:{paint:[.03,.03,.031],model:0,hoop:0,eye:[.95,.07],accent:'#f0b840',tones:[[.8,.5,.09],[.05,.046,.042],[.8,.5,.14]],
    skin:{[SADDLE]:[.056,.055,.057],[GRAIN]:[.075,.074,.076],[HIDE]:[.06,.058,.06],[BRASS]:[.85,.55,.13],[DASH]:black,[BURL]:[.1,.105,.11],[LINING]:[.12,.115,.11]}},
  fastback:{paint:[.009,.009,.0095],model:2,hoop:2,eye:[1.09,.16],accent:'#e8a24a',tones:[[.62,.12,.07],[.045,.038,.032],[.6,.32,.14]],
    skin:{[HIDE]:[.05,.049,.049],[TANNED]:[.058,.056,.056],[DASH]:[.055,.053,.052],[SADDLE]:[.3,.03,.024],[LINING]:[.2,.19,.18],[RIM]:[.34,.15,.06],[VENEER]:[.4,.2,.095],[NUBUCK]:[.05,.05,.05],[GLOVE]:[.24,.13,.07],[BRASS]:[.72,.73,.74]}},
  zonda:{paint:[.1,.1,.104],model:0,hoop:0,eye:[.9,-.1],accent:'#e6c27a',tones:[[.75,.55,.24],[.05,.036,.026],[.7,.42,.16]],
    skin:{[SADDLE]:[.21,.075,.032],[HIDE]:[.16,.06,.028],[GRAIN]:[.05,.048,.047],[SUEDE]:[.055,.052,.05],[BURL]:[.1,.1,.1],[BRASS]:[.83,.57,.2],[LINING]:[.09,.08,.07]}},
  nocturne:{paint:[.011,.012,.015],model:0,hoop:2,eye:[1.02,.12],accent:'#ff4141',tones:[[.7,.05,.045],[.04,.034,.034],[.75,.08,.07]],
    skin:{[SADDLE]:[.25,.018,.02],[HIDE]:black,[GRAIN]:[.062,.062,.065],[DASH]:[.055,.055,.058],[BURL]:[.13,.135,.14],[LINING]:[.1,.1,.105]}},
  aventador:{paint:[.013,.014,.017],model:0,hoop:0,eye:[.92,.04],accent:'#c7f03a',tones:[[.62,.78,.08],[.034,.034,.03],[.5,.72,.1]],
    skin:{[SADDLE]:[.045,.045,.047],[HIDE]:[.05,.05,.052],[GRAIN]:[.055,.055,.057],[SUEDE]:[.06,.06,.062],[DASH]:black,[BURL]:[.09,.09,.09],[NUBUCK]:[.04,.04,.042],[LINING]:[.06,.06,.062]}},
  amg:{paint:[.011,.017,.055],model:1,hoop:1,eye:[1.0,.5],accent:'#ffe14a',tones:[[.8,.72,.08],[.036,.036,.038],[.55,.6,.66]],
    skin:{[SUEDE]:[.05,.05,.052],[HIDE]:[.05,.05,.052],[NUBUCK]:[.038,.038,.04],[PAINTED]:[.34,.355,.37],[LINING]:[.055,.055,.058],[GRAIN]:[.06,.06,.06]}},
  hybrid:{paint:[.014,.03,.027],model:0,hoop:2,eye:[1.3,.17],accent:'#ff9c3c',tones:[[.85,.32,.05],[.09,.084,.075],[.95,.45,.12]],
    skin:{[SADDLE]:[.27,.235,.19],[HIDE]:[.1,.102,.1],[GRAIN]:[.13,.13,.125],[DASH]:[.12,.12,.115],[BURL]:[.23,.24,.235],[BRASS]:[.85,.33,.06],[LINING]:[.36,.345,.31]}},
  daytona:{paint:[.13,.009,.014],model:1,hoop:1,eye:[.93,.05],accent:'#ffd23b',tones:[[.7,.07,.05],[.036,.03,.032],[.72,.1,.05]],
    skin:{[SUEDE]:[.058,.055,.057],[NUBUCK]:[.02,.045,.15],[HIDE]:[.05,.048,.05],[TANNED]:[.022,.05,.16],[LINING]:[.055,.052,.054],[BRASS]:[.68,.67,.66]}},
  porsche:{paint:[.25,.255,.265],model:0,hoop:2,eye:[1.06,.12],accent:'#ff6a3a',tones:[[.5,.46,.42],[.05,.03,.028],[.7,.3,.16]],
    skin:{[SADDLE]:[.2,.026,.024],[HIDE]:[.065,.062,.062],[GRAIN]:[.075,.072,.072],[DASH]:[.06,.058,.058],[BURL]:[.2,.2,.205],[LINING]:[.13,.125,.12]}}
}
// How strong the light gets in each world, on top of the world's own lamps.
export const airs={
  alpine:{},garage:{sky:.5,sun:.8,mist:[.15,.145,.14]},
  celestial:{sky:1.9,mirrors:false},glitch:{sky:1.7},desert:{sky:1.05},sand:{sky:1.05},paper:{sky:1.2},wilds:{sky:1.45,tint:[1,1.02,.8],mist:[.2,.25,.17],tag:.04,mirrors:false}
}
