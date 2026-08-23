import assert from 'node:assert/strict'

import { test } from 'vitest'

import PACKAGE from '../package.json' with { type: 'json' }
import PRODUCT from '../product.json' with { type: 'json' }

import { canonicalGitHubRemote, OFFICIAL_REPO_CANONICAL, OFFICIAL_REPO_HTTPS_URL } from './update-remote'

test('desktop package identity agrees with the ENTI product contract', () => {
  assert.equal(PACKAGE.name, 'enti-app')
  assert.equal(PACKAGE.productName, PRODUCT.appName)
  assert.equal(PACKAGE.build.productName, PRODUCT.appName)
  assert.notEqual(PACKAGE.build.productName, 'Hermes')
  assert.equal(PACKAGE.repository.url, `git+${PRODUCT.repository.httpsUrl}`)
  assert.equal(PACKAGE.build.appId, PRODUCT.appId)
  assert.equal(PACKAGE.build.protocols[0]?.schemes[0], PRODUCT.deepLinkScheme)
  assert.equal(PACKAGE.build.mac.extendInfo.CFBundleDisplayName, PRODUCT.appName)
  assert.equal(PACKAGE.build.mac.extendInfo.CFBundleName, PRODUCT.appName)
  assert.equal(PACKAGE.build.mac.executableName, PRODUCT.appName)
  assert.equal(PACKAGE.build.mac.extendInfo.CFBundleExecutable, PACKAGE.build.mac.executableName)
  assert.equal(PRODUCT.allowDiscoveredHermesRuntime, false)
  assert.equal(PRODUCT.managedRuntimeDirectoryName, 'enti-agent')
  assert.equal(PRODUCT.showExistingGatewaySetup, false)
})

test('desktop updater recognizes the ENTI repository, not upstream, as official', () => {
  assert.equal(OFFICIAL_REPO_HTTPS_URL, PRODUCT.repository.httpsUrl)
  assert.equal(canonicalGitHubRemote(OFFICIAL_REPO_HTTPS_URL), OFFICIAL_REPO_CANONICAL)
  assert.notEqual(canonicalGitHubRemote(PRODUCT.upstream.httpsUrl), OFFICIAL_REPO_CANONICAL)
})

test('ENTI and Hermes use different app, storage, and deep-link identities', () => {
  assert.notEqual(PRODUCT.appId, 'com.nousresearch.hermes')
  assert.notEqual(PRODUCT.homeDirectoryName, '.hermes')
  assert.notEqual(PRODUCT.managedRuntimeDirectoryName, 'hermes-agent')
  assert.notEqual(PRODUCT.deepLinkScheme, 'hermes')
})
