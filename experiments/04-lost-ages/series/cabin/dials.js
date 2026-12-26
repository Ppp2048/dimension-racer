import {label} from './lettering.js'
import {arc,box,engravings,face,gradient,graduations,image,left,line,red,right,sheet,sideSweep,steel,white,orange} from './dialkit.js'

// Each cluster is a printed plate that is drawn once, plus the needles and
// figures on top of it. A plate knows its own size, so lettering never stretches.
const {PI,cos,sin,min,max,round}=Math,TAU=PI*2
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t
const back=(c,w,h,a='#0b0d10',b='#040506')=>{c.fillStyle=gradient(c,0,0,0,h,[[0,a],[1,b]]);c.fillRect(0,0,w,h)}
const needle=(c,x,y,r,a,tone='#ff4a26',wide=5,from=-.16)=>{
  c.save();c.translate(x,y);c.rotate(a)
  c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=7;c.shadowOffsetX=5;c.shadowOffsetY=6
  c.beginPath();c.moveTo(from*r,-wide*.8);c.lineTo(r*.2,-wide*.7);c.lineTo(r*.95,-1.1);c.lineTo(r*.95,1.1);c.lineTo(r*.2,wide*.7);c.lineTo(from*r,wide*.8);c.closePath()
  c.fillStyle=tone;c.fill();c.restore()
  arc(c,x,y,r*.115,0,TAU,gradient(c,x,y-r*.12,x,y+r*.12,[[0,'#454b50'],[.5,'#17191c'],[1,'#050506']]),0,true)
  arc(c,x,y,r*.115,0,TAU,'#5a6167',1.4)
}
const scale=(c,x,y,r,a0,a1,n,each,name,{tone=white,limit=2,size=.17,long=.13,at=.7,hot=red}={})=>{
  for(let i=0;i<=n*each;i++){
    const t=i/(n*each),a=mix(a0,a1,t),big=i%each===0,q=r*(big?1-long:1-long*.5),k=t>=limit?hot:big?tone:'#8b949b'
    line(c,x+cos(a)*r*.985,y+sin(a)*r*.985,x+cos(a)*q,y+sin(a)*q,k,big?r*.024:r*.011)
    if(big&&name){const v=name(i/each);if(v!=='')label(c,v,x+cos(a)*r*at,y+sin(a)*r*at,r*size,t>=limit?hot:tone,540)}
  }
}
const REV=[PI*.75,PI*2.25]
const turn=(v,a=REV)=>mix(a[0],a[1],clamp(v))
const bar=(c,x,y,w,h,v,tone,bed='#1c2126')=>{box(c,x,y,w,h,bed,h/2);if(v>.02)box(c,x,y,max(h,w*clamp(v)),h,tone,h/2)}
const small=(c,name,value,x,y,s=24,tone=white)=>{label(c,name,x,y-s*.95,s*.62,steel,480);label(c,value,x,y,s,tone,560)}
const signs=(c,s,x,y,gap=52)=>{
  const list=[[s.hand>.1,'(P)',red],[s.abs>.05,'ABS',orange],[s.tcs>.05,'TC',orange],[s.damage>.45,'SVC',red]].filter(v=>v[0])
  list.forEach(([,t,k],i)=>label(c,t,x+(i-(list.length-1)/2)*gap,y,20,k,620))
}

const faces={
  // Ferrari: one yellow-ringed rev counter in the middle of a wide bowed screen
  daytona:{w:1400,h:398,limit:9500,
    plate(c,w,h,u){
      back(c,w,h,'#0c0a0b','#020202')
      arc(c,700,204,186,0,TAU,gradient(c,0,18,0,390,[[0,'#e9b91c'],[1,'#a97a06']]),0,true);arc(c,700,204,176,0,TAU,'#0a0a0b',0,true)
      face(c,700,204,170);scale(c,700,204,170,...REV,10,5,i=>i,{limit:.92,size:.17})
      label(c,'RPM ×1000',700,300,16,steel,480)
      for(const s of [-1,1]){const x=700+s*430;line(c,x-190,336,x+190,336,'#5b2320',2.2)}
      label(c,u,270,250,25,steel,500);label(c,'OIL',985,113,18,steel);label(c,'WATER',985,193,18,steel);label(c,'TYRES',985,273,18,steel)
    },
    draw(c,s){
      label(c,s.v,270,176,118,'#fbf7ee',560,'center','race',330)
      needle(c,700,204,164,turn(s.rpm/10000),'#ff3a22',6)
      box(c,664,230,72,64,'#0a0a0b',9);label(c,s.gear,700,262,54,s.hot?red:'#ffd23b',700,'center','race')
      const t=[[clamp(.42+s.warm*.35),113,round(72+s.warm*34)],[clamp(.45+s.warm*.2),193,round(70+s.warm*24)],[clamp(.3+s.grip*.6),273,round(38+s.grip*52)]]
      for(const [v,y,n] of t){bar(c,1040,y-6,190,11,v,v>.9?red:'#d9dde0');label(c,n+'°',1272,y,26,white,560)}
      signs(c,s,270,318)
    }},
  // Lamborghini: hexagonal screen, one large arc with the gear in its centre
  aventador:{w:1280,h:466,limit:8500,
    plate(c,w,h,u){
      back(c,w,h,'#0a0c0a','#020302')
      for(let i=0;i<9;i++)line(c,0,60+i*48,w,60+i*48,'rgba(210,255,90,.035)',1.2)
      face(c,640,250,208);scale(c,640,250,208,...REV,9,5,i=>i,{limit:.93,size:.15,at:.72})
      arc(c,640,250,216,...REV,'#c7f03a',3.2);arc(c,640,250,120,0,TAU,'#5b6a2a',2)
      label(c,'x1000 rpm',640,418,20,steel,480);label(c,u,210,290,30,steel,480)
      for(const [y,t] of [[130,'WATER'],[220,'OIL'],[310,'FUEL']])label(c,t,930,y,20,steel,500,'left')
      label(c,'CORSA',210,122,26,'#c7f03a',620,'center','wide')
    },
    draw(c,s){
      needle(c,640,250,202,turn(s.rpm/9000),'#ff4b1f',6)
      arc(c,640,250,82,0,TAU,'#0a0c0b',0,true);arc(c,640,250,82,0,TAU,'#48521f',2.4)
      label(c,s.gear,640,252,104,s.hot?red:'#eaf6c5',700,'center','race')
      label(c,s.v,210,220,122,'#f7f9ee',560,'center','race',310)
      bar(c,1010,124,190,12,.35+s.warm*.35,'#dfe4d2');bar(c,1010,214,190,12,.4+s.warm*.3,'#dfe4d2');bar(c,1010,304,190,12,s.fuel,'#c7f03a')
      signs(c,s,1010,380)
    }},
  // Porsche: an analogue rev counter between four round screens
  porsche:{w:1360,h:430,limit:7200,
    plate(c,w,h,u){
      back(c,w,h,'#0b0c0e','#040405')
      for(const [x,r] of [[168,104],[418,132],[942,132],[1192,104]]){arc(c,x,215,r,0,TAU,'#07090b',0,true);arc(c,x,215,r,0,TAU,'#30363b',2.4)}
      face(c,680,215,198);scale(c,680,215,196,...REV,8,5,i=>i,{limit:.9,size:.19,at:.68});label(c,'1/min x1000',680,132,17,steel,480)
      scale(c,418,215,126,...REV,6,3,i=>i*(u==='mph'?40:60),{size:.14,at:.7,long:.11});label(c,u,418,278,18,steel,480)
      scale(c,942,215,126,PI*.9,PI*2.1,4,4,()=>'',{long:.1});label(c,'G-FORCE',942,300,17,steel,480)
      for(const [x,t] of [[168,'OIL'],[1192,'FUEL']]){scale(c,x,215,98,PI*1.1,PI*1.9,4,2,()=>'');label(c,t,x,270,18,steel,520)}
    },
    draw(c,s){
      needle(c,418,215,120,turn(s.v/(s.imperial?240:360)),'#f3f4f2',4);arc(c,418,215,46,0,TAU,'#0a0c0e',0,true);label(c,s.v,418,216,48,white,580,'center','',86)
      needle(c,168,215,92,mix(PI*1.1,PI*1.9,.35+s.warm*.3),'#f3f4f2',3.4);needle(c,1192,215,92,mix(PI*1.1,PI*1.9,s.fuel),'#f3f4f2',3.4)
      arc(c,942,215,70,0,TAU,'#2f3a40',1.6);arc(c,942,215,35,0,TAU,'#2f3a40',1.2);line(c,872,215,1012,215,'#2f3a40',1.2);line(c,942,145,942,285,'#2f3a40',1.2)
      arc(c,942+clamp(s.gx,-1.4,1.4)*50,215+clamp(s.gz,-1.4,1.4)*50,8,0,TAU,'#ff5a30',0,true)
      needle(c,680,215,192,turn(s.rpm/8000),'#ff3322',5.4)
      box(c,622,286,116,72,'#07080a',10);label(c,s.gear,680,322,58,s.hot?red:white,640)
      signs(c,s,680,392)
    }},
  // Supra: rev counter in the centre of a flat screen, speed and gear beside it
  nocturne:{w:1200,h:480,limit:7000,
    plate(c,w,h,u){
      back(c,w,h,'#0a0b0e','#020203')
      c.save();c.beginPath();c.moveTo(0,h);c.lineTo(300,0);c.lineTo(340,0);c.lineTo(40,h);c.closePath();c.fillStyle='rgba(190,20,30,.32)';c.fill();c.restore()
      arc(c,600,246,220,0,TAU,'#1a1d22',10);face(c,600,246,212);scale(c,600,246,208,...REV,8,5,i=>i,{limit:.86,size:.17,at:.7})
      label(c,u,210,312,30,steel,480);label(c,'SPORT',210,110,28,'#ff3b3b',620,'center','wide')
      for(const [y,t] of [[140,'BOOST'],[240,'OIL'],[340,'FUEL']])label(c,t,900,y-22,20,steel,500,'left')
    },
    draw(c,s){
      needle(c,600,246,200,turn(s.rpm/8000),'#ff2f2f',6);arc(c,600,246,88,0,TAU,'#090a0c',0,true);arc(c,600,246,88,0,TAU,s.hot?red:'#50575e',3)
      label(c,s.gear,600,248,108,s.hot?red:white,680,'center','race')
      label(c,s.v,210,232,126,white,540,'center','race',310)
      bar(c,900,142,220,13,s.gas,'#ff3b3b');bar(c,900,242,220,13,.4+s.warm*.35,'#d5dade');bar(c,900,342,220,13,s.fuel,'#d5dade')
      signs(c,s,1010,418)
    }},
  // Koenigsegg: a small dark screen with one sweeping bar and very large figures
  carbon:{w:1080,h:405,limit:8250,
    plate(c,w,h,u){
      back(c,w,h,'#07090b','#010202')
      for(let i=0;i<=16;i++){const a=PI*(1.13+.74*i/16),k=i>14;line(c,540+cos(a)*470,560+sin(a)*470,540+cos(a)*(i%2?448:436),560+sin(a)*(i%2?448:436),k?red:'#93a0a8',i%2?2:4);if(i%2===0)label(c,i/2,540+cos(a)*408,560+sin(a)*408,27,k?red:white,540)}
      label(c,u,540,346,28,steel,480);label(c,'WATER',140,300,18,steel);label(c,'OIL',940,300,18,steel)
    },
    draw(c,s){
      const a=PI*(1.13+.74*clamp(s.rpm/8000));arc(c,540,560,488,PI*1.13,PI*1.87,'#1b2227',20);arc(c,540,560,488,PI*1.13,a,s.hot?red:'#f0b840',20)
      label(c,s.v,540,254,132,white,520,'center','race',330);label(c,s.gear,836,250,86,s.hot?red:'#f0b840',640,'center','race')
      label(c,round(s.rpm/50)*50,246,250,46,white,520,'center','race',150)
      label(c,round(70+s.warm*24)+'°',140,338,32,white);label(c,round(74+s.warm*34)+'°',940,338,32,white);signs(c,s,540,388)
    }},
  // GT3 race car: gear, lights and numbers in blocks, nothing for show
  amg:{w:1000,h:451,limit:7600,
    plate(c,w,h,u){
      back(c,w,h,'#050607','#050607')
      const cell=(x,y,a,b,t,k='#232a2f')=>{box(c,x,y,a,b,k,5,2);label(c,t,x+a/2,y+17,16,steel,520)}
      cell(16,92,232,108,'SPEED');cell(16,210,232,108,'RPM');cell(752,92,232,108,'WATER');cell(752,210,232,108,'OIL');cell(16,328,150,108,'ABS');cell(176,328,150,108,'TC');cell(674,328,150,108,'BRAKE BIAS');cell(834,328,150,108,'FUEL')
      box(c,262,92,476,226,'#0d1114',8)
    },
    draw(c,s){
      const n=16,on=clamp((s.rpm/7600-.55)/.42)*n
      for(let i=0;i<n;i++){const k=i<6?'#22d16b':i<11?'#ffb21f':'#ff2a1f';arc(c,60+i*58.6,46,19,0,TAU,i<on?k:'#161b1f',0,true)}
      label(c,s.gear,500,208,190,s.hot?red:'#ffe14a',760,'center','race')
      label(c,s.v,132,156,64,white,600,'center','race');label(c,round(s.rpm/10)*10,132,274,52,white,600,'center','race',210)
      label(c,round(74+s.warm*22)+'°',868,156,56,'#7fe0ff',600,'center','race');label(c,round(80+s.warm*34)+'°',868,274,56,'#ffb21f',600,'center','race')
      for(const [x,v,k] of [[91,s.abs>.05?'ON':'5',s.abs>.05?orange:white],[251,s.tcs>.05?'ON':'4',s.tcs>.05?orange:white],[749,'56.4',white],[909,round(s.fuel*100),white]])label(c,v,x,392,44,k,600,'center','race')
      c.fillStyle='#ffe14a';c.fillRect(340,346,320*clamp(s.gas),30);c.fillStyle='#ff3a2a';c.fillRect(340,392,320*clamp(s.brake),30);box(c,340,346,320,30,'#2b3338',2,2);box(c,340,392,320,30,'#2b3338',2,2)
    }},
  // Pagani: engraved cream dials in milled rings
  zonda:{w:1200,h:402,limit:8000,
    plate(c,w,h,u){
      back(c,w,h,'#17191b','#08090a')
      const dial=(x,r)=>{arc(c,x,201,r,0,TAU,gradient(c,0,201-r,0,201+r,[[0,'#d8cfba'],[.55,'#efe7d3'],[1,'#c4baa3']]),0,true);arc(c,x,201,r*.6,0,TAU,'rgba(80,60,30,.35)',1.5)}
      dial(189,168);dial(600,192);dial(1011,168)
      const ink={tone:'#1d1a15',hot:'#a81c12'}
      scale(c,189,201,164,...REV,8,5,i=>i*(u==='mph'?30:50),{...ink,size:.13,at:.72});label(c,u,189,292,20,'#3a3227',540)
      scale(c,600,201,188,...REV,9,5,i=>i,{...ink,limit:.89,size:.18,at:.7});label(c,'giri x1000',600,122,17,'#3a3227',520)
      scale(c,1011,201,164,PI*.8,PI*1.42,4,2,i=>60+i*20,{...ink,size:.1,at:.72});scale(c,1011,201,164,PI*1.58,PI*2.2,4,2,i=>['E','','1/2','','F'][i],{...ink,size:.1,at:.72});label(c,'OIL °C',940,290,16,'#3a3227',540);label(c,'FUEL',1082,290,16,'#3a3227',540)
    },
    draw(c,s){
      needle(c,189,201,158,turn(s.v/(s.imperial?240:400)),'#a81c12',5);needle(c,1011,201,130,mix(PI*.8,PI*1.42,clamp((74+s.warm*34-60)/80)),'#a81c12',4);needle(c,1011,201,130,mix(PI*1.58,PI*2.2,s.fuel),'#a81c12',4)
      needle(c,600,201,182,turn(s.rpm/9000),'#a81c12',6)
      box(c,562,262,76,58,'#15120d',8);label(c,s.gear,600,291,46,s.hot?'#ff5a3a':'#f3e7c8',640,'center','classic');signs(c,s,600,350,60)
    }},
  // Off-roader: a calm wide panel with speed, power and how far the body leans
  hybrid:{w:1300,h:462,limit:6400,
    plate(c,w,h,u){
      back(c,w,h,'#0c1213','#040607')
      label(c,u,300,322,32,steel,470);label(c,'POWER',300,400,18,steel);label(c,'LEAN',800,404,18,steel);label(c,'CLIMB',1090,404,18,steel)
      for(const x of [800,1090]){arc(c,x,220,130,0,TAU,'#0a0f10',0,true);arc(c,x,220,130,0,TAU,'#2c3a3c',2.4);scale(c,x,220,126,PI,TAU,6,2,i=>Math.abs(i-3)*15,{size:.13,at:.74})}
    },
    draw(c,s){
      label(c,s.v,300,208,176,white,440,'center','',440);label(c,s.gear,566,206,86,'#ff9c3c',600)
      bar(c,110,426,380,13,s.gas,'#ff9c3c')
      for(const [x,a] of [[800,clamp(s.lean,-.7,.7)],[1090,clamp(s.climb,-.7,.7)]]){
        c.save();c.translate(x,220);c.rotate(a);c.strokeStyle='#ff9c3c';c.lineWidth=5;c.beginPath();c.moveTo(-84,0);c.lineTo(84,0);c.stroke();box(c,-34,-34,68,30,'#e6ebec',8);box(c,-40,-8,14,20,'#8b979a',3);box(c,26,-8,14,20,'#8b979a',3);c.restore()
      }
      signs(c,s,566,330)
    }},
  // 1969: printed clocks. The needles are real parts, moved by the shader
  fastback:{w:960,h:360,limit:6500,
    plate(c,w,h,u){
      c.fillStyle='#0c0c0b';c.fillRect(0,0,w,h)
      const ink='#dfe6d8'
      graduations(c,329,180,137,u==='mph'?160:240,8,5,0,ink,true);graduations(c,631,180,137,8,8,5,.8,ink,true)
      label(c,u,329,142,19,ink,481);label(c,'RPM ×1000',631,142,16.3,ink,466,'center','classic')
      for(const [x,a,b,t] of [[94,'E','F','FUEL'],[866,'C','H','TEMP']]){
        graduations(c,x,180,71,1,1,8,0,'rgba(0,0,0,0)',true,sideSweep)
        for(let i=0;i<=4;i++){const q=mix(...sideSweep,i/4);line(c,x+cos(q)*66,180+sin(q)*66,x+cos(q)*54,180+sin(q)*54,ink,2.4)}
        label(c,a,x-42,176,17,ink,520,'center','classic');label(c,b,x+42,176,17,ink,520,'center','classic');label(c,t,x,214,15,ink,500,'center','classic')
      }
      for(const x of [329,631]){box(c,x-(x<400?41:22)-2,236,(x<400?82:43)+4,48,'#4c4030',3);box(c,x-(x<400?41:22),238,x<400?82:43,44,'#0a0a08',2)}
    },
    draw(c,s){label(c,s.v,329,260,45,'#f4efdc',589,'center','classic',76);label(c,s.gear,631,260,45,'#f4efdc',589,'center','classic',36);signs(c,s,480,52)}}
}

// The centre screen: where you are, how far you have come, and the forces on the car.
const centre=(c,w,h,s,k,tall)=>{
  back(c,w,h,'#10171c','#05080a')
  const x=tall?w/2:w*.27
  label(c,s.world,x,h*(tall?.1:.2),tall?34:32,white,560,'center','',w*(tall?.86:.48))
  label(c,s.clock,x,h*(tall?.19:.41),tall?56:58,k,460)
  small(c,s.imperial?'TRIP mi':'TRIP km',(s.trip*(s.imperial?.621371:1)).toFixed(1),x-(tall?100:58),h*(tall?.33:.7),30);small(c,s.imperial?'AVG mph':'AVG km/h',round(s.avg*(s.imperial?.621371:1)),x+(tall?100:58),h*(tall?.33:.7),30)
  const gx=tall?w/2:w*.755,gy=tall?h*.66:h*.47,r=tall?w*.32:h*.36
  c.fillStyle='rgba(255,255,255,.02)';arc(c,gx,gy,r,0,TAU,'#0a1013',0,true)
  for(const q of [1,.66,.33])arc(c,gx,gy,r*q,0,TAU,'#304048',1.6)
  line(c,gx-r,gy,gx+r,gy,'#304048',1.4);line(c,gx,gy-r,gx,gy+r,'#304048',1.4)
  arc(c,gx+clamp(s.gx/1.5,-1,1)*r,gy+clamp(s.gz/1.5,-1,1)*r,tall?13:10,0,TAU,k,0,true)
  label(c,Math.hypot(s.gx,s.gz).toFixed(1)+' g',gx,gy+r+(tall?34:20),tall?28:21,steel,520)
}
const trip=(c,w,h,s)=>{
  back(c,w,h,'#1a1814','#0e0d0b')
  label(c,'TRIP',84,86,30,'#cfd5c4',520,'center','wide');label(c,'CLOCK',84,178,30,'#cfd5c4',520,'center','wide',110)
  const roll=(txt,y)=>[...txt].forEach((v,i)=>{const x=170+i*62;box(c,x,y-37,58,74,gradient(c,0,y-37,0,y+37,[[0,'#070706'],[.4,'#2e2b25'],[.6,'#24211c'],[1,'#070706']]),3);label(c,v,x+29,y,56,'#efe8d2',548,'center','classic')})
  roll((s.trip*10|0).toString().padStart(5,'0').slice(-5),82);roll(s.clock.replace(':','-').padStart(5,'0'),178)
}
export function dials(id,accent){
  const f=faces[id],plate=sheet(f.w,f.h),live=sheet(f.w,f.h),tall=id==='carbon',W=tall?480:512,H=tall?640:256,aux=sheet(W,H)
  let unit
  const main=image(live,'Cabin | instruments'),screen=image(aux,'Cabin | centre display'),stamps=engravings()
  main.anisotropy=4;screen.anisotropy=2;stamps.anisotropy=4
  let at=-1,slow=-1,gear
  function update(s,force){
    s.v=round(s.imperial?s.kmh*.621371:s.kmh)
    if(unit!==(s.imperial?'mph':'km/h')){unit=s.imperial?'mph':'km/h';plate.clearRect(0,0,f.w,f.h);f.plate(plate,f.w,f.h,unit);force=true}
    if(force||s.time-at>.032||s.gear!==gear){
      at=s.time;gear=s.gear
      live.drawImage(plate.canvas,0,0);f.draw(live,{...s,hot:s.rpm>f.limit*.94});main.needsUpdate=true
    }
    if(force||s.time-slow>.15){slow=s.time;(id==='fastback'?trip:centre)(aux,W,H,s,accent,tall);screen.needsUpdate=true}
  }
  // Angles for the four real needles of the classic cluster.
  function hands(s,out){return out.set(mix(left,right,clamp(s.rpm/8000)),mix(left,right,clamp((s.imperial?s.kmh*.621371/160:s.kmh/240))),mix(...sideSweep,s.fuel),mix(...sideSweep,.3+s.warm*.35))}
  return {main,screen,stamps,update,hands,limit:f.limit,dispose(){main.dispose();screen.dispose();stamps.dispose()}}
}
