import type { ComponentType } from 'react'
import type { ComponentName } from '../catalog'
import * as basic from './basic'
import * as agent from './agent'
type Demo = ComponentType<{ animated?: boolean }>
const demos: Record<`${ComponentName}Demo`, Demo> = { ...basic, ...agent }
export function demoFor(name: ComponentName) {
  return demos[`${name}Demo`]
}
