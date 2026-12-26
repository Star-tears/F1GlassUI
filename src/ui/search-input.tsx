'use client'
import { forwardRef } from 'react'
import { Search } from '../icons.js'
import { type InputProps, Input } from './input.js'

export const SearchInput = forwardRef<HTMLInputElement, InputProps>(function SearchInput(props, ref) {
  return (
    <Input data-slot="search-input" prefix={<Search aria-hidden />} {...props} ref={ref} type="search" />
  )
})
