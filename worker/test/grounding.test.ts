import { describe, expect, it } from 'vitest'
import { groundNumbers, validate } from '../src/core'
import corpus from '../src/facts.json'

const C = corpus as Parameters<typeof groundNumbers>[2]

describe('numeric grounding', () => {
  it('repairs citations when a number comes from an uncited fact', () => {
    const out = groundNumbers('Atlas scored 72% vs 37% on BeeverBench.', ['f02'], C)
    expect(out).not.toBeNull()
    expect(out).toContain('f05')
  })

  it('refuses a number that no fact states (e.g. a computed duration)', () => {
    expect(groundNumbers('Alan has about 7 years of experience.', ['f21'], C)).toBeNull()
  })

  it('treats 3,400 and 3400 as the same number', () => {
    expect(groundNumbers('About 3400 tests gate Stamplx.', ['f12'], C)).toEqual(['f12'])
  })

  it('validate() abstains on an ungrounded number', () => {
    const r = validate({ answer: 'He has about 7 years of experience.', factIds: ['f21'], abstained: false }, 'en', C)
    expect(r.abstained).toBe(true)
  })
})
