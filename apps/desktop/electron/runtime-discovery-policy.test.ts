import assert from 'node:assert/strict'

import { test } from 'vitest'

import PRODUCT from '../product.json' with { type: 'json' }

import { resolveRuntimeDiscoveryPolicy } from './runtime-discovery-policy'

test('ENTI does not borrow a discovered Hermes command or system Python', () => {
  assert.deepEqual(resolveRuntimeDiscoveryPolicy(PRODUCT, {}), {
    probeHermesCommand: false,
    probeSystemPython: false
  })
})

test('an explicit deployment command remains available without enabling discovery', () => {
  assert.deepEqual(
    resolveRuntimeDiscoveryPolicy(PRODUCT, {
      HERMES_DESKTOP_HERMES: '/nix/store/enti/bin/hermes'
    }),
    {
      probeHermesCommand: true,
      probeSystemPython: false
    }
  )
})

test('the existing-runtime test override disables every external candidate', () => {
  assert.deepEqual(
    resolveRuntimeDiscoveryPolicy(
      { allowDiscoveredHermesRuntime: true },
      {
        HERMES_DESKTOP_HERMES: '/opt/hermes/bin/hermes',
        HERMES_DESKTOP_IGNORE_EXISTING: '1'
      }
    ),
    {
      probeHermesCommand: false,
      probeSystemPython: false
    }
  )
})

test('upstream-compatible products keep discovered runtime fallbacks by default', () => {
  assert.deepEqual(resolveRuntimeDiscoveryPolicy({}, {}), {
    probeHermesCommand: true,
    probeSystemPython: true
  })
})
