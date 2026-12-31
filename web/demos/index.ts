import type { ComponentType } from 'react'
import type { ButtonProps, ControlShape } from 'f1glass-ui'
import type { ComponentName } from '../catalog'
import * as basic from './basic'
import * as agent from './agent'

export type DemoProps = { animated?: boolean; shape?: ControlShape }
export type ButtonDemoProps = Pick<ButtonProps, 'shape'>
const demos = { ...basic, ...agent } satisfies Record<`${ComponentName}Demo`, ComponentType<DemoProps>>
export function demoFor<K extends ComponentName>(name: K) {
  return demos[`${name}Demo` as const]
}
