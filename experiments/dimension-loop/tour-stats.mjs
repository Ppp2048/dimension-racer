// The server only receives the kind of counter to increment.
// The lifetime of this closure is the host page, across every chapter.
export function counters(post){
  let opened=false,played=false
  function bump(event){
    // Best effort. Never block rendering or retry an ambiguous response.
    void post('/tour-stats',{method:'POST',keepalive:true,referrerPolicy:'origin',
      headers:{'X-Tour-Count':event}}).catch(()=>{})
  }
  return {
    open(){if(!opened){opened=true;bump('open')}},
    play(){
      if(played)return
      if(!opened){opened=true;bump('open')}
      played=true
      bump('play')
    }
  }
}
