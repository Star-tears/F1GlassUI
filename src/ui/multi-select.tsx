'use client'
import { useValue, type Selection } from '../runtime.js'
import { type SearchProps, SearchList } from './_search-list.js'

export type MultiSelectProps = SearchProps & Selection<string[]>
export function MultiSelect({ value, defaultValue = [], onValueChange, ...props }: MultiSelectProps) {
  const [chosen, set] = useValue(value, defaultValue, onValueChange)
  return (
    <SearchList
      {...props}
      multiple
      selected={chosen}
      choose={(v) => set(chosen.includes(v) ? chosen.filter((x) => x !== v) : [...chosen, v])}
    />
  )
}
