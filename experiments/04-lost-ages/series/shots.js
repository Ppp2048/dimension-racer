// Where each world shows itself. Metres along the road; see cinema.js.
// Each stretch is open and has no gate, crossing or drift zone to line up for.
export const shots={
  alpine:[
    {from:2090,to:2390,a:[4,2.6,11],b:[7,6,16],look:[-60,6,120],focus:.35,fov:60},
    {from:2830,to:3150,a:[4,3,12],b:[8,8,18],look:[-80,4,110],focus:.4,fov:60},
    {from:14010,to:14350,a:[-2,3,12],b:[-3,8,19],look:[-60,-2,130],focus:.3,fov:62},
    {from:20680,to:21000,a:[1,2.2,10],b:[0,3.1,13],look:[0,14,160],focus:.35,fov:62}
  ],
  celestial:[
    {from:690,to:930,a:[5,3,12],b:[-4,8,19],look:[-30,26,150],focus:.45,fov:64},
    {from:1290,to:1500,a:[-5,2.6,12],b:[4,7,18],look:[20,30,150],focus:.45,fov:64},
    {from:2200,to:2430,a:[5,3,12],b:[-5,9,20],look:[-30,28,140],focus:.4,fov:64}
  ],
  glitch:[
    {from:120,to:340,a:[-4,2.6,11],b:[5,7,18],look:[0,34,160],focus:.45,fov:64},
    {from:1770,to:1990,a:[5,3,12],b:[-5,8,18],look:[-40,18,120],focus:.4,fov:64}
  ],
  paper:[
    // The cardboard dragon, first over the hills and later between the houses.
    {from:1770,to:2050,a:[-4,2.2,11],b:[4,3.2,15],subject:'dragon',focus:.6,fov:66,lead:3,edge:.17},
    {from:2880,to:3090,a:[3,1.7,10],b:[-3,1.9,13],subject:'dragon',focus:.62,fov:68}
  ],
  sand:[
    // The caravan walks across the road in this one.
    {from:660,to:868,a:[-5,2.6,12],b:[5,4.6,17],subject:[3,2.4,-884],focus:.5,fov:58,edge:.3},
    {from:1080,to:1330,a:[-5,3,12],b:[6,9,20],look:[-30,24,130],focus:.4,fov:64},
    {from:1650,to:1880,a:[5,3,12],b:[-6,10,21],look:[0,24,170],focus:.4,fov:64},
    {from:2420,to:2650,a:[-4,2.4,11],b:[5,8,19],look:[20,26,130],focus:.4,fov:64}
  ],
  wilds:[
    // The drowned temple from the cloud bridge, then the falls.
    {from:520,to:700,a:[3,2.6,11],b:[5,6.4,16],look:[-70,12,120],focus:.4,fov:62},
    {from:865,to:1010,a:[-2,2.6,11],b:[2.5,5,14],look:[45,8,70],focus:.45,fov:62}
  ]
}
