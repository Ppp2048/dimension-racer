import {STORY} from './route.js'

// The story's longer road passes a second row of the same places.
const far=list=>STORY?[...list,...list.filter(([s])=>s>300&&s<2560).map(([s,...rest])=>[s+2850,...rest])]:list
// Shared by the 3D world, navigator and route chart. Distances start at Bifröst.
// Each site is [metres along the bridge, lateral offset, elevation, scale, ...].
// Alternate the occupied bank. Leave the skyline open opposite the landing,
// the upper falls and the long exposed turn through the fracture.
export const citadels=far([
  [181,-121,-15,1.28,0],[454,148,-19,1.22,1],
  [735,-208,-38,1.5,0],[1208,-141,-3,1.19,1],
  [1517,126,2,.86,2],[1717,-119,-23,1.5,0],
  [1992,110,8,1.09,2],[2167,-104,-19,.88,2],
  [2583,172,-18,1.56,1],[3004,-154,-24,1.72,0]
])
export const temples=far([
  [412,-178,3,.87,.3,0],[654,122,-15,.83,-.5,2],
  [842,138,3,1.27,-.2,0],[1075,-92,-14,1,.8,1],
  [1342,168,-5,1.11,-.7,0],[1833,188,-16,.87,-.4,2],
  [2300,-155,-9,1.14,.32,0],[2492,-89,-23,1.13,.9,1],
  [2762,101,2,.86,-.86,0],[3104,91,-18,1.24,-.33,2]
])
export const skywalks=STORY?[315,979,2450,3829,5120]:[315,979,2450]
export const shrines=far([
  [137,35,-3,1.18],[137,-35,-3,1.18],
  [802,-33,-5,1.72],[1467,48,-9,1.86],
  [2362,39,-7,1.27],[2900,-41,-6,1.44]
])
export const wards=far([
  [278,67,12,1.21],[533,-98,-6,1.21],
  [958,-63,14,1.42],[1033,93,-7,1.12],
  [1292,57,9,.94],[1892,-87,-15,1.25],
  [2422,-66,11,1.13],[2646,-80,6,1.03],[2846,116,-12,1.07]
])
export const hasFalls=([,,height])=>height>=8
// Scanned granite outcrops, with their crests set in metres above the bridge.
export const crags=far([
  [219,67,10,1.28],[388,-56,18,1.37],[580,-43,9,.9],
  [692,57,12,1.32],[896,-55,19,1.25],[1114,51,14,1.11],
  [1254,70,20,1.46],[1396,-63,6,1.04],[1696,84,5,1.36],
  [2033,-68,4,.96],[2192,59,16,1.17],[2342,-53,7,1.14],
  [2498,50,12,1.29],[2693,-54,23,1.16],[2843,63,7,1.14]
])
