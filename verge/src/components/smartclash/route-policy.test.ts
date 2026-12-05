import { expect, test } from 'vitest'

import type { SmartClashSettings } from '@/services/smartclash-types'

import { routePolicy, routeDisplay } from './route-policy'

const settings: SmartClashSettings = {
  enabled: false,
  automatic: false,
  smartRules: false,
  mode: 'ai',
  preferNonHongKong: true,
  chainEnabled: true,
  entryNodes: ['entry'],
  exitNodes: ['exit'],
  globeAnimation: false,
  sourceProfiles: [],
  exploreMultihop: false,
}

test('switching policies preserves the carrier, candidate chain and user preferences', () => {
  const automatic = routePolicy(settings, true)
  const manual = routePolicy(automatic, false)
  expect(automatic).toEqual({
    ...settings,
    enabled: true,
    automatic: true,
    smartRules: true,
  })
  expect(manual).toEqual({ ...automatic, automatic: false })
  expect(settings.enabled).toBe(false)
  expect(manual).not.toHaveProperty('enable_tun_mode')
  expect(manual).not.toHaveProperty('enable_system_proxy')
})

test('a manual hold survives status changes, and global and direct display the effective route', () => {
  const state = {
    settings: routePolicy(settings, true),
    manual: true,
    status: 'error',
    selected: 'A',
    busy: false,
    measurements: [],
    chain: ['A'],
    error: null,
  }
  expect(routeDisplay(state, 'rule', 'A').policy).toBe('manual')
  expect(routeDisplay(state, 'global', 'A', 'B')).toMatchObject({
    name: 'B',
    paused: true,
  })
  expect(routeDisplay(state, 'direct', 'A')).toMatchObject({
    name: '直连',
    paused: true,
  })
  expect(routeDisplay({ ...state, manual: false }, 'rule', 'A')).toMatchObject({
    name: 'A',
    policy: 'auto',
  })
  expect(
    routeDisplay(state, 'global', 'A', 'Main', [
      { name: 'Main', now: 'SMARTCLASH' },
    ]),
  ).toMatchObject({ name: 'A', paused: false })
  expect(
    routeDisplay(state, 'global', 'A', 'Main', [{ name: 'Main', now: 'Main' }])
      .paused,
  ).toBe(true)
})
