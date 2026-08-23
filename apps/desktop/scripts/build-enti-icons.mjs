import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const desktopRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetsRoot = path.join(desktopRoot, 'assets')
const sourceSvg = path.join(assetsRoot, 'enti-icon.svg')
const workRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'enti-icon-build-'))

function run(command, args) {
  execFileSync(command, args, { stdio: 'ignore' })
}

function resize(source, size, destination) {
  run('/usr/bin/sips', ['-z', String(size), String(size), source, '--out', destination])
}

function buildIco(sourcePng, destination) {
  const sizes = [16, 24, 32, 48, 64, 128, 256]
  const images = sizes.map(size => {
    const output = path.join(workRoot, `ico-${size}.png`)
    resize(sourcePng, size, output)

    return { size, bytes: fs.readFileSync(output) }
  })

  const headerSize = 6 + images.length * 16
  const header = Buffer.alloc(headerSize)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)

  let offset = headerSize

  images.forEach(({ size, bytes }, index) => {
    const entry = 6 + index * 16
    header.writeUInt8(size === 256 ? 0 : size, entry)
    header.writeUInt8(size === 256 ? 0 : size, entry + 1)
    header.writeUInt8(0, entry + 2)
    header.writeUInt8(0, entry + 3)
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(bytes.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += bytes.length
  })

  fs.writeFileSync(destination, Buffer.concat([header, ...images.map(image => image.bytes)]))
}

try {
  const masterPng = path.join(workRoot, 'icon.png')
  run('/usr/bin/sips', ['-s', 'format', 'png', sourceSvg, '--out', masterPng])

  const iconset = path.join(workRoot, 'ENTI.iconset')
  fs.mkdirSync(iconset)

  const iconsetSizes = [
    ['icon_16x16.png', 16],
    ['icon_16x16@2x.png', 32],
    ['icon_32x32.png', 32],
    ['icon_32x32@2x.png', 64],
    ['icon_128x128.png', 128],
    ['icon_128x128@2x.png', 256],
    ['icon_256x256.png', 256],
    ['icon_256x256@2x.png', 512],
    ['icon_512x512.png', 512],
    ['icon_512x512@2x.png', 1024]
  ]

  for (const [name, size] of iconsetSizes) {
    resize(masterPng, size, path.join(iconset, name))
  }

  const icns = path.join(workRoot, 'icon.icns')
  const ico = path.join(workRoot, 'icon.ico')
  run('/usr/bin/iconutil', ['-c', 'icns', iconset, '-o', icns])
  buildIco(masterPng, ico)

  fs.copyFileSync(masterPng, path.join(assetsRoot, 'icon.png'))
  fs.copyFileSync(icns, path.join(assetsRoot, 'icon.icns'))
  fs.copyFileSync(ico, path.join(assetsRoot, 'icon.ico'))
  fs.copyFileSync(masterPng, path.join(desktopRoot, 'public', 'apple-touch-icon.png'))
} finally {
  fs.rmSync(workRoot, { force: true, recursive: true })
}
