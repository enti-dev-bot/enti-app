/**
 * after-pack.mjs — electron-builder afterPack hook.
 *
 * Keeps the visible product identity aligned with the inherited internal
 * executable identity on every platform build. On macOS the main bundle keeps
 * the internal `Hermes` executable, so Electron's helper bundles must be
 * renamed to the visible ENTI name when CFBundleName is ENTI. On Windows the
 * packed executable receives the ENTI icon and metadata via rcedit.
 *
 * The macOS helper rename is launch-critical and fails the build if the
 * expected bundle layout changes. The Windows rcedit stamp is cosmetic and
 * stays best-effort: a failure logs a warning rather than breaking the build.
 *
 * electron-builder passes a context with:
 *   - electronPlatformName: 'win32' | 'darwin' | 'linux'
 *   - appOutDir:            the unpacked app directory for this target
 *   - packager.appInfo.productFilename: the exe basename (e.g. 'Hermes')
 */

import fs from 'node:fs'
import path from 'node:path'

import plist from 'plist'

import { stampExeIdentity } from './set-exe-identity.mjs'

const MAC_HELPER_SUFFIXES = ['', ' (GPU)', ' (Plugin)', ' (Renderer)']

function renameMacHelpers(appOutDir, internalName, visibleName) {
  if (!visibleName || visibleName === internalName) {
    return
  }

  const frameworks = path.join(appOutDir, `${internalName}.app`, 'Contents', 'Frameworks')

  for (const suffix of MAC_HELPER_SUFFIXES) {
    const oldBase = `${internalName} Helper${suffix}`
    const newBase = `${visibleName} Helper${suffix}`
    const oldBundle = path.join(frameworks, `${oldBase}.app`)
    const newBundle = path.join(frameworks, `${newBase}.app`)
    const infoPath = path.join(oldBundle, 'Contents', 'Info.plist')
    const oldExecutable = path.join(oldBundle, 'Contents', 'MacOS', oldBase)
    const newExecutable = path.join(oldBundle, 'Contents', 'MacOS', newBase)

    if (!fs.existsSync(infoPath) || !fs.existsSync(oldExecutable)) {
      throw new Error(`missing Electron helper bundle: ${oldBundle}`)
    }

    const info = plist.parse(fs.readFileSync(infoPath, 'utf8'))
    info.CFBundleDisplayName = newBase
    info.CFBundleExecutable = newBase
    fs.writeFileSync(infoPath, plist.build(info))
    fs.renameSync(oldExecutable, newExecutable)
    fs.renameSync(oldBundle, newBundle)
  }

  console.log(`[after-pack] renamed macOS Electron helpers from ${internalName} to ${visibleName}`)
}

export default async function afterPack(context) {
  const desktopRoot = path.resolve(import.meta.dirname, '..')

  if (context.electronPlatformName === 'darwin') {
    const internalName = context.packager?.appInfo?.productFilename || 'Hermes'
    const product = JSON.parse(fs.readFileSync(path.join(desktopRoot, 'product.json'), 'utf8'))
    renameMacHelpers(context.appOutDir, internalName, product.appName)
    return
  }

  if (context.electronPlatformName !== 'win32') {
    return
  }

  const productName = context.packager?.appInfo?.productFilename || 'Hermes'
  const exe = path.join(context.appOutDir, `${productName}.exe`)
  try {
    await stampExeIdentity(exe, desktopRoot)
  } catch (err) {
    // Never fail the build over a cosmetic stamp.
    console.warn(`[after-pack] exe identity stamp failed (${err.message}); the app keeps the stock Electron icon`)
  }
}

export { renameMacHelpers }
