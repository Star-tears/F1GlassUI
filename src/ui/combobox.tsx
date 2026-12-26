'use client'
import { useValue, type Selection } from '../runtime.js'
import { type SearchProps, SearchList } from './_search-list.js'

export type ComboboxProps = SearchProps & Selection<string>
export function Combobox({ value, defaultValue = '', onValueChange, ...props }: ComboboxProps) {
  const [chosen, set] = useValue(value, defaultValue, onValueChange)
  return <SearchList {...props} selected={chosen ? [chosen] : []} choose={set} />
}
export type { SearchChoice } from './_search-list.js'
