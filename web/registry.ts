import type { PageItem } from './catalog'
export interface PropInfo {
  name: string
  type: string
  required: boolean
}
export interface ExampleRecord extends PageItem {
  module: string
  props: PropInfo[]
  parts?: { name: string; props: PropInfo[] }[]
  code: { zh: string; en: string }
  assets: string[]
  definitions: Record<string, string>
}
