import {handling} from '../series/native.js'
import {strike} from './encounters.js'
import { LENGTH, cornerSpeed, CAPTURE, ramp, halfWidth, curvature } from './course.js'

// Track coordinates in metres. Positive offset, steering and yaw point right.
// Enclose the 4.6 m x 2.05 m body, including a little clearance for wing mirrors.
function edge(yaw,s) {
  return halfWidth(s) - .20 - 1.1 * Math.cos(yaw) - 2.3 * Math.abs(Math.sin(yaw))
}
const REDLINE_SPEED = [0, 23, 34, 46, 58, 70, 84]
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt))

export function createDrive() {
  return {
    s: 0, offset: 0, speed: 0, lateral: 0, steer: 0, yaw: 0,
    gear: 1, rpm: 900, shift: 0, slip: 0, impact: 0, contactOffset: 0, strikePoint:null,
    started: false, finished: false, hits: 0, impacts:0, elapsed: 0, penalty: 0
  }
}

function penalize(d, seconds) {
  d.elapsed += seconds
  d.penalty += seconds
}

export function recover(d) {
  if (!d.started || d.finished) return
  const { s, hits, impacts, elapsed, penalty } = d
  Object.assign(d, createDrive(), { s, hits, impacts, elapsed, penalty, started: true })
  penalize(d, 3)
}

function advance(d, throttle, brake, steering, skid, dt, car) {
  d.steer = damp(d.steer, steering, steering ? 8 * car.steer : 12, dt)
  d.impact *= Math.exp(-6 * dt)

  // Automatic gearbox. During a shift the clutch briefly unloads the engine.
  d.shift = Math.max(0, d.shift - dt)
  if (!d.shift) {
    if (d.gear < 6 && d.speed > REDLINE_SPEED[d.gear] * 0.97) {
      d.gear++
      d.shift = 0.12
    } else if (d.gear > 1 && d.speed < REDLINE_SPEED[d.gear - 1] * 0.76) {
      d.gear--
      d.shift = 0.09
    }
  }
  const power = d.shift || skid || brake ? 0 : throttle
  const v = d.speed
  const thrust = Math.min(9.35 * Math.min(car.thrust,car.grip), 500 * car.thrust / Math.max(1, v))
  const drag = 0.28 + 0.009 * v + 0.000865 * car.drag * v * v
  const decel = Math.max(brake * 14.5 * Math.min(car.brake,car.grip), skid ? 8.5 : 0)
  d.speed = clamp(v + (power * thrust - drag - decel) * dt, 0, 83)
  const pull=ramp(d.s,CAPTURE,CAPTURE+75)
  if(d.s>=CAPTURE){
    d.speed=Math.min(83,Math.max(d.speed,v+(10+24*pull)*dt))
    d.offset=damp(d.offset,0,1.8+4*pull,dt)
    d.lateral*=Math.exp(-8*pull*dt)
    d.steer*=1-pull
  }else d.speed=Math.min(d.speed,cornerSpeed(d.s))
  const rpm = Math.max(900 + 1900 * power, d.speed / REDLINE_SPEED[d.gear] * (car.redline-100))
  d.rpm = damp(d.rpm, Math.min(car.redline, rpm), 17, dt)

  // Arcade steering assist handles most of the cornering load. Tight, fast
  // corners still push the car outwards. A released stick damps lateral drift.
  const bend = curvature(d.s)
  const push = bend * d.speed ** 2 * (skid ? 0.11 : 0.045)
  const turn = d.steer * car.steer * Math.min(18 * car.grip, d.speed * 1.6)
  const field = Math.sign(d.offset)*32*Math.max(0,Math.abs(d.offset)-halfWidth(d.s)+2.9)**2
  const acceleration = turn - push - field - d.lateral * (skid ? 1.2 : 2.8) * Math.sqrt(car.grip)
  const limit = Math.min(9, d.speed * 0.4)
  d.lateral = clamp(d.lateral + acceleration * dt, -limit, limit)
  d.offset += d.lateral * dt
  const slip = Math.abs(d.lateral) / 13 + (skid ? 0.85 : 0) + Math.abs(push) / 21
  d.slip = damp(d.slip, Math.min(1, slip, d.speed / 12), 8, dt)
  const yaw = Math.atan2(d.lateral, Math.max(12, d.speed)) + d.steer * (skid ? 0.32 : 0.045) * d.slip
  d.yaw = damp(d.yaw, yaw, 11, dt)

  // Project the rotated footprint onto the cross-section so that even in a
  // handbrake slide the nose and tail stay inside the current.
  const limitX = edge(d.yaw,d.s)
  if (Math.abs(d.offset) >= limitX) {
    const side = Math.sign(d.offset)
    d.offset = side * limitX
    if (!d.contactOffset && d.speed > 2) {
      d.contactOffset = d.offset
      d.hits++
      d.strikePoint={deltaV:Math.hypot(d.lateral,.2*d.speed),point:[side,.46,-1.22]}
      penalize(d, 1.5)
      d.impact = Math.min(1, 0.2 + Math.abs(d.lateral) * 0.14)
      d.speed *= 0.8 - 0.18 * d.impact
      d.lateral *= -0.38
    } else {
      d.lateral = 0
      d.speed *= Math.exp(-0.64 * dt)
    }
  } else if (d.contactOffset && Math.abs(d.offset - d.contactOffset) > 0.45 && Math.abs(d.offset) < limitX - 0.2) {
    d.contactOffset = 0
  }

  // A shorter line on the inside of a bend advances the route faster.
  const distance = 0.5 * (v + d.speed) * dt * Math.cos(d.yaw)
  const next = distance / (1 - d.offset * bend)
  const impact=strike(d.s,d.s+next,d.offset)
  if(impact){
    d.impacts++
    d.strikePoint={deltaV:d.speed*.49,point:[-impact.side*.48,.46,-2]}
    d.hits++
    d.speed*=.51
    d.lateral=impact.side*4.1
    d.impact=1
    penalize(d,2)
  }
  if (d.s + next >= LENGTH) {
    d.elapsed += dt * (LENGTH - d.s) / next
    d.s = LENGTH
    d.finished = true
  } else {
    d.s += next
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
    advance(d, throttle, brake, steer, input.handbrake, duration / count, car)
  }
}
