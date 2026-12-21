import {Vector3,Quaternion,MathUtils} from 'three'

// Play time only. The source pose follows the moving car throughout the
// blend so steering, suspension and the road grade remain live.
export function entryPose(lens,view){
  const eye=new Vector3().fromArray(lens.eye)
  const rotation=new Quaternion().fromArray(lens.rotation)
  const position=new Vector3(),orientation=new Quaternion()
  return {age:0,view,match(camera,root){
    const weight=1-MathUtils.smoothstep(this.age,.24,3.7)
    if(weight<=0)return
    position.copy(eye).applyQuaternion(root.quaternion).add(root.position)
    orientation.copy(root.quaternion).multiply(rotation)
    // These views have no shared cockpit mesh. Stay ahead of the glass
    // while retaining the outgoing pitch, roll and focal length.
    if(lens.forward)position.copy(camera.position)
    camera.position.lerp(position,weight)
    camera.quaternion.slerp(orientation,weight)
    camera.fov=MathUtils.lerp(camera.fov,lens.fov,weight)
  }}
}
