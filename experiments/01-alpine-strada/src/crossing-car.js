// Clone only the selected coach's typed views during preload. Never transfer
// ownership of a buffer still used by the Alpine renderer or damage worker.
function mesh(geometry){
  const {position,normal,finish}=geometry.attributes
  return {position:position.array,normal:normal.array,finish:finish.array,index:geometry.index.array}
}

export function vehiclePacket(car){
  const {id,offset,radius,frontRadius,rear,front,body,wheel,calipers}=car.data
  return {id,offset,radius,frontRadius,rear,front,body:mesh(body),wheel:mesh(wheel),calipers,
    paint:car.params.paintRGB.value.toArray(),design:car.params.coachFinish.value.toArray()}
}

// A relative pose is independent of each road's origin, heading and grade.
// Sample the last presented frame instead of reconstructing it from speed.
export function departure({game,state,prefs}){
  const {car,camera}=game
  const inverse=car.quaternion.clone().invert()
  return {
    offset:state.l,yaw:state.yaw,steer:state.steer,
    // Sample the water, dirt and lamps at exit, well after mesh preload.
    surface:departureSurface(car.params),
    wheels:car.rims.map(r=>r.rotation.x),
    lens:{
      forward:prefs.camera>=2,
      eye:camera.position.clone().sub(car.position).applyQuaternion(inverse).toArray(),
      rotation:inverse.multiply(camera.quaternion).toArray(),fov:camera.fov
    }
  }
}

// Celestial has one forward mount. Move through the gap above the dash
// before the portal fills the windscreen. Keep orbit, photo and reduced
// motion views under the original camera's control.
export function forwardMount(game,mix){
  const {camera,car}=game
  const mount=car.position.clone().set(0,1.02,-1.88).applyQuaternion(car.quaternion).add(car.position)
  camera.position.lerp(mount,mix)
  camera.updateMatrixWorld()
  game.u.eyePos.value.copy(camera.position)
  if(game.cockpit.root.visible){
    game.cockpit.moveEye(camera)
    if(mix>.84)game.cockpit.root.visible=false
  }
}

export function departureSurface(u){
  return {
    coat:u.coatState.value.toArray(),sill:u.sillState.value.toArray(),
    damp:u.damp.value,lamps:u.lamps.value,under:u.under.value,
    tunnelHue:u.tunnelHue.value.toArray(),odometer:u.odometer.value
  }
}
