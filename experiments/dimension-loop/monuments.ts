import {MathUtils,Vector3,type PerspectiveCamera} from 'three'
import type {Cameras} from '../strada-adoption/playable/pass/camera'

// Metres along the survey, pan (positive left), elevation and lens widening.
// Ease both ends in distance so pausing and reversing leave no camera history.
const windows:Record<string,number[][]>={
 valdora:[[452,562,633,758,.18,.063,8],[2950,3045,3128,3250,-.134,.072,6]],
 celestial:[[413,493,556,640,-.21,.138,10],[663,745,810,897,-.24,.152,12],
   [1136,1242,1345,1455,.215,.146,11],[1860,1950,2026,2118,-.184,.134,9]],
 paper:[[995,1080,1156,1244,.15,.108,9],[3390,3490,3605,3700,-.078,.146,12]],
 ages:[[159,238,289,377,.128,.145,10],[1070,1165,1235,1300,.174,.148,10],
   [1310,1370,1420,1520,-.245,.145,11],[1770,1890,1990,2080,.205,.166,12],
   [2600,2720,2825,2930,-.09,.155,12]]
}
const up=new Vector3(0,1,0)
export function vista(camera:PerspectiveCamera,cams:Cameras,body:Vector3,chapter:string,s:number,limited:boolean){
 const shots=windows[chapter]
 if(!shots||limited||cams.index>1||cams.look.rear||cams.look.enabled)return
 for(const [start,a,b,end,pan,tilt,zoom] of shots){
   if(s<=start||s>=end)continue
   const k=MathUtils.smootherstep(s,start,a)*(1-MathUtils.smootherstep(s,b,end))
   const yaw=k*pan*(.75+.38*(s-start)/(end-start))
   camera.position.sub(body).applyAxisAngle(up,yaw).add(body)
   camera.rotateOnWorldAxis(up,yaw)
   camera.rotateX(k*tilt)
   camera.fov=Math.min(100,camera.fov+k*zoom)
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
   return
 }
}
