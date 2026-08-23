import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import plist from 'plist'
import { test } from 'vitest'

import { renameMacHelpers } from './after-pack.mjs'

const SUFFIXES = ['', ' (GPU)', ' (Plugin)', ' (Renderer)']

test('macOS helpers follow the visible ENTI bundle name', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'enti-after-pack-'))
  const frameworks = path.join(root, 'Hermes.app', 'Contents', 'Frameworks')

  try {
    for (const suffix of SUFFIXES) {
      const base = `Hermes Helper${suffix}`
      const contents = path.join(frameworks, `${base}.app`, 'Contents')
      fs.mkdirSync(path.join(contents, 'MacOS'), { recursive: true })
      fs.writeFileSync(path.join(contents, 'MacOS', base), '')
      fs.writeFileSync(
        path.join(contents, 'Info.plist'),
        plist.build({
          CFBundleDisplayName: base,
          CFBundleExecutable: base,
          CFBundleIdentifier: 'ai.enti.desktop.helper'
        })
      )
    }

    renameMacHelpers(root, 'Hermes', 'ENTI')

    for (const suffix of SUFFIXES) {
      const oldBase = `Hermes Helper${suffix}`
      const newBase = `ENTI Helper${suffix}`
      const bundle = path.join(frameworks, `${newBase}.app`)
      const info = plist.parse(fs.readFileSync(path.join(bundle, 'Contents', 'Info.plist'), 'utf8'))

      assert.equal(fs.existsSync(path.join(frameworks, `${oldBase}.app`)), false)
      assert.equal(fs.existsSync(path.join(bundle, 'Contents', 'MacOS', newBase)), true)
      assert.equal(info.CFBundleDisplayName, newBase)
      assert.equal(info.CFBundleExecutable, newBase)
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
