import { Vector3, Quaternion } from 'three';

export type Engine = 'rapier' | 'jolt';
export const dt = 1 / 120, mass = 1200, gravity = 9.81, reach = .81, radius = .33;
export const barrierZ = 168, impactStart = barrierZ - 24, impactSpeed = 14;
export const brake = 900, impact = 1380, ticks = impact + 360;
export const mounts = [-1.33, 1.33].flatMap(z => [-.8, .8].map(x => new Vector3(x,0,z)));
export const chassis = { x:0, y:.73, z:0, hx:.91, hy:.24, hz:2, angle:0 };
export type Box = typeof chassis;

// +Z is forward. Rotate around X and offset down the local normal so the top
// faces of the boxes meet at the exact grade changes.
const profile = [[-30,0],[18,0],[42,2.4],[62,2.4],[86,0],[185,0]];
export const surfaces = profile.slice(1).map(([end,h],i) => {
  const [start,y] = profile[i], grade = (h-y)/(end-start);
  const angle = -Math.atan(grade);
  return {start,end,grade, x:0, y:(h+y)/2-.5*Math.cos(angle), z:(start+end)/2-.5*Math.sin(angle),
    hx:9, hy:.5, hz:Math.hypot(end-start,h-y)/2, angle};
});
export const barrier = { x:0,y:1.25,z:barrierZ+.5,hx:9,hy:1.25,hz:.5,angle:0 };
export const fixtures = [...surfaces, barrier];
export const v = (x=0,y=0,z=0) => new Vector3(x,y,z);
export type Pose = { p:Vector3; q:Quaternion; velocity:Vector3; spin:Vector3 };
export interface World {
  read(): Pose;
  ray(p:Vector3): number;
  push(impulse:Vector3, point:Vector3): void;
  step(): void;
  reset(z:number, speed:number): void;
  dispose(): void;
}
export const phases = ['Launch','Ascent','S-turn','Descent','Braking','Impact'];
export function phase(tick:number) {
  return tick >= impact ? 5 : tick >= brake ? 4 : tick >= 720 ? 3 :
    tick >= 504 ? 2 : tick >= 336 ? 1 : 0;
}

export class Trial {
  tick = 0;
  pose: Pose;
  steer = 0;
  wheels = mounts.map(() => reach);
  brakeAt = 0;
  stats = { peakSpeed:0, peakHeight:0, maxRollDeg:0, maxPitchDeg:0, maxSide:0,
    maxYawRate:0, unloadedTicks:0, offTrackTicks:0, peakCompression:0,
    brakingMetres:0, impactDrop:0, maxIntrusion:0, impactExitSpeed:0 };
  private world:World;
  constructor(world:World) {
    this.world = world;
    world.reset(0,0);
    this.pose = world.read();
  }

  advance() {
    const i = this.tick++, m = this.stats;
    if (i === impact) {
      this.world.reset(impactStart,impactSpeed);
      this.pose = this.world.read();
    }
    const {p,q,velocity,spin} = this.pose;
    const yaw = Math.atan2(2*(q.w*q.y+q.x*q.z), 1-2*(q.x*q.x+q.y*q.y));
    this.steer = i >= 504 && i < 744 ? .065*Math.sin((i-504)*Math.PI/120) : 0;
    if (i === brake) this.brakeAt = p.z;
    let loaded = 0;
    for (const [j, mount] of mounts.entries()) {
      const point = mount.clone().applyQuaternion(q).add(p);
      const length = this.wheels[j] = this.world.ray(point);
      if (length >= reach) continue;
      point.y -= length;
      const grade = surfaces.find(s => point.z >= s.start && point.z < s.end)?.grade ?? 0;
      const speed = spin.clone().cross(point.clone().sub(p)).add(velocity);
      const normal = v(0,1,-grade).normalize();
      const compression = reach-length;
      const load = Math.max(0,34000*compression-3700*speed.dot(normal));
      if (!load) continue;
      loaded++;
      m.peakCompression = Math.max(m.peakCompression,compression);
      const angle = yaw + (mount.z > 0 ? this.steer : 0);
      const forward = v(Math.sin(angle),0,Math.cos(angle)).projectOnPlane(normal).normalize();
      const right = normal.clone().cross(forward);
      const drive = i < 660 ? 4.2 : i >= brake && i < impact ?
        -Math.max(-8,Math.min(8,speed.dot(forward)*9)) : 0;
      const tyre = right.multiplyScalar(-speed.dot(right)*13).addScaledVector(forward,drive);
      tyre.multiplyScalar(mass/4).clampLength(0,1.15*load);
      this.world.push(tyre.addScaledVector(normal,load).multiplyScalar(dt),point);
    }
    this.world.step();
    const next = this.pose = this.world.read();
    if (!Number.isFinite(next.p.lengthSq()+next.velocity.lengthSq()+next.spin.lengthSq()+next.q.lengthSq()))
      throw Error('Non-finite body at tick '+i);
    if (i < impact) {
      const up = v(0,1,0).applyQuaternion(next.q);
      m.maxRollDeg = Math.max(m.maxRollDeg,Math.abs(Math.atan2(up.x,up.y)*180/Math.PI));
      m.maxPitchDeg = Math.max(m.maxPitchDeg,Math.abs(Math.atan2(up.z,up.y)*180/Math.PI));
      m.maxYawRate = Math.max(m.maxYawRate,Math.abs(next.spin.y));
      m.maxSide = Math.max(m.maxSide,Math.abs(next.p.x));
      m.peakHeight = Math.max(m.peakHeight,next.p.y);
      m.peakSpeed = Math.max(m.peakSpeed,next.velocity.length());
      if (!loaded) m.unloadedTicks++;
      if (Math.abs(next.p.x)+chassis.hx > 9) m.offTrackTicks++;
      if (i>=brake && !m.brakingMetres && next.velocity.length()<.1) m.brakingMetres = next.p.z-this.brakeAt;
    } else {
      m.impactDrop = Math.max(m.impactDrop,velocity.z-next.velocity.z);
      m.maxIntrusion = Math.max(m.maxIntrusion,next.p.z+chassis.hz-barrierZ);
      m.impactExitSpeed = next.velocity.length();
    }
  }
}
