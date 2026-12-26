// Shared by bank sampling and the two vegetation passes. Coordinates are
// metres along the ridge, with positive lateral offsets to the driver's right.
export const throat=[2698,2740]
export function aperture(d,l){
  if(d>2674&&d<2746&&Math.abs(l)<21)return true
  if(l<0)return d>2747&&d<2832&&l> -25
  return (d>2422&&d<2537||d>2555&&d<2620||d>2743&&d<2880)&&l<88
}
export function transplant(d,l){
  if(!aperture(d,l))return l
  if(l<0)return -22-Math.abs(l)*.55
  // Send the emergents and their attached epiphytes to the ends of the
  // stepped fields. Leave windows between the existing root arches.
  return (d>2745?121:87)+Math.abs(l)*.53+9*Math.sin(d*.27)
}
export function shelf(d,x,orig,y,smooth){
  const mask=(a,b)=>smooth(a-19,a,d)*(1-smooth(b,b+18,d))
  const opening=Math.max(mask(2434,2526),mask(2564,2611),mask(2744,2872))
  if(x>6&&opening>0){
    const low=12-5*smooth(2525,2555,d)
    const amount=opening*smooth(low,low+4,x)*(1-smooth(66,104,x))
    // Keep soil below the stairs and uphill of the creek. A shallower
    // apron leaves a clear diagonal from the road to the lowest flight.
    const bench=29-10*smooth(2525,2555,d)
    const bed=y+Math.max(0,x-bench)*.46+.53*Math.sin(.087*d+.24*x)
    orig+=(bed-orig)*amount
  }
  const shoulder=mask(2701,2735)*smooth(7,20,Math.abs(x))*(1-smooth(24,48,Math.abs(x)))
  return orig+shoulder*Math.max(0,y+10.9-orig)
}
