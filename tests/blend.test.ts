import { expect, test } from 'claude-code/testing'

import { blend } from '../hooks/blend'

test('colors and numbers go from one to the other', () => {
  const from = { ink: '#100080', corners: [18, 5], width: 1 }
  const to = { ink: '#3080ff', corners: [18, 18], width: 2 }
  expect(blend(from, to, 0)).toEqual(from)
  expect(blend(from, to, 0.5)).toEqual({ ink: '#2040c0', corners: [18, 11.5], width: 1.5 })
  expect(blend(from, to, 1)).toEqual(to)
})

test('dark text turns light in one go, for in between it could not be read', () => {
  const inks = [0, 0.25, 0.49, 0.5, 0.75, 1].map(part => blend('#0a0a0a', '#ffffff', part))
  expect(inks).toEqual(['#0a0a0a', '#0a0a0a', '#0a0a0a', '#ffffff', '#ffffff', '#ffffff'])
})

test('what has no middle is the second one at once', () => {
  const from: Record<string, unknown> = { scene: 'day', isOn: false, corners: [1, 2], gone: '#111111' }
  const to: Record<string, unknown> = { scene: 'night', isOn: true, corners: [1, 2, 3], added: '#222222' }
  expect(blend(from, to, 0.25)).toEqual(to)
})
