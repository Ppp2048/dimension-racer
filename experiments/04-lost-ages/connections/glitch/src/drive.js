import {boost} from '../series/tour.js'
import {handling} from '../series/native.js'
import {roadStep} from '../series/road-car.js'
import { LENGTH, cornerSpeed, CAPTURE, ramp, halfWidth, curvature } from './course.js'

// Track coordinates in metres. Positive offset, steering and yaw point right.
// Enclose the 4.6 m x 2.05 m body, including a little clearance for wing mirrors.
function edge(yaw,s) {
  return halfWidth(s) - .20 - 1.1 * Math.cos(yaw) - 2.3 * Math.abs(Math.sin(yaw))
}
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt))

export function createDrive() {
  return {
    s: 0, offset: 0, speed: 0, lateral: 0, steer: 0, yaw: 0,
    gear: 1, rpm: 900, shift: 0, slip: 0, impact: 0, contactOffset: 0, strikePoint:null,
    started: false, finished: false, hits: 0, elapsed: 0, penalty: 0
  }
}

function penalize(d, seconds) {
  d.elapsed += seconds
  d.penalty += seconds
}

export function recover(d) {
  if (!d.started || d.finished) return
  const { s, hits, elapsed, penalty } = d
  d.body = undefined; d.stick = 0
  Object.assign(d, createDrive(), { s, hits, elapsed, penalty, started: true })
  penalize(d, 3)
}

function advance(d, throttle, brake, steering, skid, dt, car, reverse) {
  d.impact *= Math.exp(-6 * dt)
  // Move the stick at the speed of a hand, a little slower for heavy steering.
  d.stick = damp(d.stick || 0, steering, steering ? 7.5 * car.steer : 11, dt)
  const v = d.speed, bend = curvature(d.s)
  // The pull at the end takes the controls away little by little.
  const pull=ramp(d.s,CAPTURE,CAPTURE+75),free=1-pull
  roadStep(d, { throttle, brake: brake * free, steer: d.stick * free, hand: skid ? free : 0, reverse: reverse && pull < .05 }, dt, {
    surface: 'glitch', bend, curve: curvature, carry: .55, tight: .0036,
    push: boost('glitch', v, throttle, brake, dt, d.rpm, d.gear)
  })
  if(d.s>=CAPTURE){
    d.speed=Math.min(83,Math.max(d.speed,v+(10+24*pull)*dt))
    d.offset=damp(d.offset,0,1.8+4*pull,dt)
    d.lateral*=Math.exp(-8*pull*dt)
    d.yaw*=Math.exp(-6*pull*dt)
    d.steer*=1-pull
  }else d.speed=Math.min(d.speed,cornerSpeed(d.s))
  // The edge of the stream pushes back before the car reaches it.
  d.lateral-=Math.sign(d.offset)*32*Math.max(0,Math.abs(d.offset)-halfWidth(d.s)+2.9)**2*dt
  d.offset += d.lateral * dt

  // Project the rotated footprint onto the cross-section so that even in a
  // handbrake slide the nose and tail stay inside the current.
  const limitX = edge(d.yaw,d.s)
  if (Math.abs(d.offset) >= limitX) {
    const side = Math.sign(d.offset)
    d.offset = side * limitX
    if (!d.contactOffset && d.speed > 2 && d.lateral * side > 0.8) { // a brush is not a hit
      d.contactOffset = d.offset
      d.hits++
      d.strikePoint={deltaV:Math.hypot(d.lateral,.2*d.speed),point:[side,.46,-1.22]}
      penalize(d, 1.5)
      d.impact = Math.min(1, 0.2 + Math.abs(d.lateral) * 0.14)
      d.speed *= 0.8 - 0.18 * d.impact
      d.yaw *= 0.35
      d.lateral *= -0.2
      if (d.body) d.body.r = 0
    } else {
      if (d.yaw * side > 0) d.yaw *= Math.exp(-9 * dt)
      d.lateral = Math.min(0, d.lateral * side) * side
      d.speed *= Math.exp(-0.64 * dt)
    }
  } else if (d.contactOffset && Math.abs(d.offset - d.contactOffset) > 0.45 && Math.abs(d.offset) < limitX - 0.2) {
    d.contactOffset = 0
  }

  // A shorter line on the inside of a bend advances the route faster.
  const distance = 0.5 * (v + d.speed) * dt * Math.cos(d.yaw)
  const next = distance / (1 - d.offset * bend)
  if (d.s + next >= LENGTH) {
    d.elapsed += dt * (LENGTH - d.s) / next
    d.s = LENGTH
    d.finished = true
  } else {
    d.s += next
    if (d.s < 0) { d.s = 0; d.speed = Math.max(0, d.speed) }
    d.elapsed += dt
  }
}

// Accept render deltas or a fixed timestep. Never integrate a hidden tab's
// entire backlog in one frame. Timing starts on the first throttle input.
export function step(d, input, dt) {
  if (d.finished || !(dt > 0)) return
  const throttle = clamp(Number(input.throttle) || 0, 0, 1)
  if (!d.started && !throttle) return
  d.started = true
  const brake = clamp(Number(input.brake) || 0, 0, 1)
  const steer = clamp(Number(input.steer) || 0, -1, 1)
  const car=handling('glitch')
  const duration = Math.min(dt, 0.25)
  const count = Math.ceil(duration * 120)
  for (let i = 0; i < count && !d.finished; i++) {
    advance(d, throttle, brake, steer, input.handbrake, duration / count, car, !!input.reverse)
  }
}
