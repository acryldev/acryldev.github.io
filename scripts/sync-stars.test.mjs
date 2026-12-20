import { describe, expect, it } from 'vitest'
import { starsOf } from './sync-stars.mjs'

describe('the star count of the deploy', () => {
  it('is the number GitHub gives', () => {
    expect(starsOf({ stargazers_count: 762 })).toBe(762)
    expect(starsOf({ stargazers_count: 0 })).toBe(0)
  })
  it('is an error, never a default, when GitHub gives no whole number', () => {
    for (const body of [{}, null, { stargazers_count: '762' }, { stargazers_count: -1 }, { stargazers_count: 1.5 }]) expect(() => starsOf(body)).toThrow(/no stargazers_count/)
  })
})
