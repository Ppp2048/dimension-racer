/*
  What each car is, in real units. Published figures are used where one was
  found; DRIVING.md lists the sources and says which values are estimates.
    mass    kg with a 75 kg driver        power   kW        torque  Nm
    front   share of static weight on the front axle
    wb, track, cg   wheelbase, track and centre of gravity height, m
    awd     share of drive sent to the front axle
    top     road speed at the redline in each gear, km/h
    shift   s without drive during a gear change
    mu      peak grip of the tyre, dry tarmac         edge  slip angle at the peak, degrees
    fall    share of grip left when fully sliding
    cda     drag area, m²                 down    downforce in kg at 250 km/h
    lag     s for the engine to answer    engine  layout, used by the sound
*/
const row=(name,mass,power,torque,redline,front,wb,track,cg,awd,top,shift,mu,edge,fall,cda,down,lag,engine)=>
  ({name,mass,power,torque,redline,front,wb,track,cg,awd,top,shift,mu,edge,fall,cda,down,lag,engine})
export const cars={
  porsche:row('Porsche 911 Turbo S',1715,478,800,7200,.39,2.45,1.59,.46,.32,[68,111,159,207,253,298,340,372],.09,1.17,6.4,.84,.69,85,.13,'flat6'),
  aventador:row('Lamborghini Aventador Roadster',1775,515,690,8350,.425,2.70,1.71,.44,.30,[98,139,183,229,275,318,352],.05,1.03,6.2,.83,.72,110,.05,'v12'),
  daytona:row('Ferrari Daytona SP3',1660,618,697,9500,.44,2.651,1.68,.42,0,[82,119,160,206,254,303,345],.06,1.22,5.8,.82,.70,230,.04,'v12'),
  carbon:row('Koenigsegg',1470,865,1280,8250,.44,2.662,1.68,.41,0,[97,140,190,242,298,357,410],.08,1.30,5.6,.81,.72,485,.15,'v8flat'),
  zonda:row('Pagani Zonda R',1205,552,710,7500,.46,2.785,1.63,.40,0,[104,142,183,226,274,325],.02,1.50,5.2,.80,.85,900,.03,'v12'),
  amg:row('Mercedes-AMG GT3',1360,404,650,7500,.485,2.665,1.70,.40,0,[98,138,176,214,250,284],.045,1.50,5.2,.80,1.05,820,.03,'v8cross'),
  nocturne:row('Toyota GR Supra Widebody',1600,341,600,7000,.50,2.47,1.65,.48,0,[62,98,146,190,240,292,335,370],.14,1.12,6.6,.85,.66,45,.19,'i6'),
  fastback:row('1969 Ford Mustang Mach 1',1640,254,597,5800,.593,2.743,1.486,.56,0,[85,123,170,232],.31,.86,9.2,.90,.92,-30,.07,'v8cross'),
  hybrid:row('All-Terrain Hybrid Concept',2155,395,820,6200,.51,2.95,1.80,.74,.5,[52,84,122,165,210,250],.10,.96,8.4,.91,1.12,0,.02,'v6')
}
// How well each tyre works on loose sand, beside its grip on tarmac.
export const loose={porsche:1,aventador:1.02,daytona:.86,carbon:.82,zonda:.70,amg:.70,nocturne:.97,fastback:1.16,hybrid:1.34}
export const spec=id=>Object.hasOwn(cars,id||'')?cars[id]:cars.porsche
