import R from '@dimforge/rapier3d-compat';
import { Quaternion } from 'three';
import { fixtures, chassis, dt, gravity, mass, reach, v, type Box, type World } from './model.ts';

export async function create(): Promise<World> {
  await R.init();
  const world = new R.World(v(0,-gravity,0));
  world.timestep = dt;
  function box(b:Box, dynamic=false) {
    const desc = dynamic ? R.RigidBodyDesc.dynamic() : R.RigidBodyDesc.fixed();
    desc.setTranslation(b.x,b.y,b.z).setRotation(new Quaternion().setFromAxisAngle(v(1),b.angle));
    const body = world.createRigidBody(desc.setCanSleep(false));
    const shape = R.ColliderDesc.cuboid(b.hx,b.hy,b.hz).setFriction(0).setRestitution(0);
    if (dynamic) shape.setMass(mass);
    world.createCollider(shape,body);
    return body;
  }
  fixtures.forEach(b=>box(b));
  const car = box(chassis,true);
  const ray = new R.Ray(v(),v(0,-1));
  world.step(); // Synchronize the query pipeline before the first reset.
  return {
    read() {
      const {x,y,z,w} = car.rotation();
      return {p:v().copy(car.translation()),velocity:v().copy(car.linvel()),
        spin:v().copy(car.angvel()),q:new Quaternion(x,y,z,w)};
    },
    ray(point) {
      ray.origin = point;
      return world.castRay(ray,reach,false,R.QueryFilterFlags.ONLY_FIXED)?.timeOfImpact ?? reach;
    },
    push: (impulse,point)=>car.applyImpulseAtPoint(impulse,point,true),
    step: ()=>world.step(),
    reset(z,speed) {
      car.setTranslation(v(0,chassis.y,z),true);
      car.setRotation(new Quaternion(),true);
      car.setLinvel(v(0,0,speed),true);
      car.setAngvel(v(),true);
    },
    dispose: ()=>world.free(),
  };
}
