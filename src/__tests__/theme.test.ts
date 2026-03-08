import { describe, it, expect } from 'vitest'
import { cn } from '@/lib/utils'

describe('Theme Setup', () => {
  it('cn utility merges classes correctly', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
    expect(cn('p-4', 'p-2')).toBe('p-2')
  })

  it('cn handles conditional classes', () => {
    expect(cn('base', true && 'active')).toBe('base active')
    expect(cn('base', false && 'inactive')).toBe('base')
  })

  it('cn handles undefined and null', () => {
    expect(cn('base', undefined, null, 'end')).toBe('base end')
  })
})
