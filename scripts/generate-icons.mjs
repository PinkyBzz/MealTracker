/**
 * Script to generate PWA icons from an SVG source.
 * 
 * Usage: node scripts/generate-icons.mjs
 * 
 * Requires: npm install --save-dev sharp (run once)
 */

import { createWriteStream, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicDir = join(__dirname, '..', 'public', 'icons')

// Create directory if not exists
mkdirSync(publicDir, { recursive: true })

// SVG icon template (emerald leaf)
const svgIcon = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="#10b981"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="${size * 0.5}" font-family="system-ui">🌿</text>
</svg>`

const sizes = [72, 96, 128, 144, 152, 192, 384, 512]

// Write placeholder SVGs as PNGs (use sharp in production for real PNGs)
for (const size of sizes) {
  const svg = svgIcon(size)
  const path = join(publicDir, `icon-${size}x${size}.svg`)
  const ws = createWriteStream(path)
  ws.write(svg)
  ws.end()
  console.log(`Created: icon-${size}x${size}.svg`)
}

// Apple touch icon
const appleIcon = svgIcon(180)
const appleWs = createWriteStream(join(publicDir, 'apple-touch-icon.svg'))
appleWs.write(appleIcon)
appleWs.end()
console.log('Created: apple-touch-icon.svg')

console.log('\n✅ Icons generated in public/icons/')
console.log('📝 For production PNG icons, use: https://realfavicongenerator.net')
