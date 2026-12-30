/**
 * Turns a downloaded .gltf (Poly Haven) into one small .glb for the web: WebP pictures, fewer triangles.
 *   node pack-prop.mjs <in.gltf> <out.glb> [picture size, default 512] [triangles, default 12000]
 * Run it in a folder that has: @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions
 * meshoptimizer sharp.
 */
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const require = createRequire(join(process.cwd(), 'x.js'))
const load = async (name) => {
  const module = await import(pathToFileURL(require.resolve(name)).href)
  return { ...module.default, ...module }
}
const { NodeIO } = await load('@gltf-transform/core')
const { ALL_EXTENSIONS } = await load('@gltf-transform/extensions')
const { dedup, prune, quantize, simplify, textureCompress, weld } = await load('@gltf-transform/functions')
const { MeshoptSimplifier } = await load('meshoptimizer')
const sharp = require('sharp')

const [, , from, to, size = '512', budget = '12000'] = process.argv
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const document = await io.read(from)
const count = () => document.getRoot().listMeshes().flatMap((mesh) => mesh.listPrimitives())
  .reduce((sum, primitive) => sum + (primitive.getIndices() ?? primitive.getAttribute('POSITION')).getCount() / 3, 0)
const before = count()
await MeshoptSimplifier.ready
await document.transform(
  dedup(),
  weld(),
  simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, Number(budget) / before), error: 0.01 }),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [Number(size), Number(size)], quality: 82 }),
  prune(),
  quantize(),
)
const bytes = await io.writeBinary(document)
require('node:fs').writeFileSync(to, bytes)
console.log(`${to}: ${Math.round(before)} triangles became ${Math.round(count())}, ${(bytes.length / 1e6).toFixed(2)} MB`)
