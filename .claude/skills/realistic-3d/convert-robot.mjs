/**
 * Turns a robot of the MuJoCo Menagerie (its .xml and its meshes) into one small .glb for the web.
 *   node convert-robot.mjs <model.xml> <out.glb> [triangles, default 60000] [body to leave out,...]
 * Run it in a folder that has: @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions
 * meshoptimizer three fast-xml-parser. Every body becomes a node with its own name; a body that turns has
 * extras { joint, axis }. The result is in meters, with y up.
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const require = createRequire(join(process.cwd(), 'x.js'))
const load = async (name) => {
  const module = await import(pathToFileURL(require.resolve(name)).href)
  return { ...module.default, ...module }
}
const { Document, NodeIO } = await load('@gltf-transform/core')
const { ALL_EXTENSIONS } = await load('@gltf-transform/extensions')
const { dedup, quantize } = await load('@gltf-transform/functions')
const { MeshoptSimplifier } = await load('meshoptimizer')
const { XMLParser } = await load('fast-xml-parser')
const THREE = await load('three')
const { OBJLoader } = await load('three/examples/jsm/loaders/OBJLoader.js')
const { STLLoader } = await load('three/examples/jsm/loaders/STLLoader.js')
const { mergeVertices, toCreasedNormals } = await load('three/examples/jsm/utils/BufferGeometryUtils.js')

const [, , file, out, budget = '60000', skip = ''] = process.argv
const left = new Set(skip.split(','))
const LISTS = ['body', 'geom', 'mesh', 'material', 'joint', 'default', 'worldbody', 'asset']
const xml = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', isArray: (name, path, leaf, attribute) => !attribute && LISTS.includes(name) })
  .parse(readFileSync(file, 'utf8')).mujoco
const numbers = (text) => text?.trim().split(/\s+/).map(Number)

/* The values a class gives to the geoms, joints and meshes that use it; a class inside another adds to it. */
const classes = {}
const readClass = (node, above) => {
  const own = { ...above }
  for (const tag of ['geom', 'joint', 'mesh', 'material'])
    own[tag] = { ...above[tag], ...(Array.isArray(node[tag]) ? node[tag][0] : node[tag]) }
  classes[node.class ?? 'main'] = own
  for (const child of node.default ?? []) readClass(child, own)
}
classes.main = {}
for (const node of xml.default ?? []) readClass(node, {})
const full = (tag, node, around) => ({ ...classes[node.class ?? around ?? 'main']?.[tag], ...node })

const assets = (xml.asset ?? []).flatMap((asset) => asset)
const meshes = new Map()
for (const mesh of assets.flatMap((asset) => asset.mesh ?? [])) {
  const all = full('mesh', mesh)
  meshes.set(mesh.name ?? mesh.file.split('/').pop().replace(/\.\w+$/, ''), all)
}
const colors = new Map(assets.flatMap((asset) => asset.material ?? []).map((m) => [m.name, numbers(m.rgba) ?? [0.8, 0.8, 0.8, 1]]))

const folder = join(dirname(file), xml.compiler?.meshdir ?? '')
const shape = (name) => {
  const { file: path, scale } = meshes.get(name)
  const bytes = readFileSync(join(folder, path))
  let list
  if (/stl$/i.test(path)) list = [new STLLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length))]
  else {
    list = []
    new OBJLoader().parse(bytes.toString()).traverse((node) => node.isMesh && list.push(node.geometry))
  }
  const points = list.flatMap((geometry) => Array.from((geometry.index ? geometry.toNonIndexed() : geometry).attributes.position.array))
  const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  return scale ? geometry.scale(...numbers(scale)) : geometry
}
const poseOf = ({ pos, quat }) => {
  const [w, x, y, z] = numbers(quat) ?? [1, 0, 0, 0]
  return { at: numbers(pos) ?? [0, 0, 0], turn: new THREE.Quaternion(x, y, z, w).normalize() }
}

/* Read the bodies, and join the meshes of a body that have one material. */
const parts = []
const readBody = (body, around) => {
  const name = body.childclass ?? around
  const node = { name: body.name, ...poseOf(body), children: [], shapes: new Map() }
  const joint = body.joint?.map((one) => full('joint', one, name)).find((one) => (one.type ?? 'hinge') !== 'free')
  if (joint) node.extras = { joint: joint.name ?? body.name, axis: numbers(joint.axis) ?? [0, 0, 1], kind: joint.type ?? 'hinge' }
  for (const one of body.geom ?? []) {
    const geom = full('geom', one, name)
    const solid = geom.group === '3' || /collision/.test(geom.class ?? '')
    if (!geom.mesh || solid) continue
    const { at, turn } = poseOf(geom)
    const geometry = shape(geom.mesh).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...at), turn, new THREE.Vector3(1, 1, 1)))
    const key = geom.material ?? geom.rgba ?? 'plain'
    if (!colors.has(key)) colors.set(key, numbers(geom.rgba) ?? [0.8, 0.8, 0.8, 1])
    node.shapes.set(key, [...(node.shapes.get(key) ?? []), ...geometry.attributes.position.array])
  }
  for (const key of node.shapes.keys()) parts.push([node, key])
  node.children = (body.body ?? []).filter((child) => !left.has(child.name)).map((child) => readBody(child, name))
  return node
}
const roots = xml.worldbody.flatMap((world) => world.body ?? []).map((body) => readBody(body))

/* Fewer triangles where the shape stays the same, and sharp edges where the real part has them. */
await MeshoptSimplifier.ready
const total = parts.reduce((sum, [node, key]) => sum + node.shapes.get(key).length / 9, 0)
const keep = Math.min(1, Number(budget) / total)
const document = new Document()
const buffer = document.createBuffer()
const materials = new Map([...colors].map(([name, [r, g, b, a]]) => {
  const linear = new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace)
  return [name, document.createMaterial(name).setBaseColorFactor([linear.r, linear.g, linear.b, a]).setRoughnessFactor(0.5).setMetallicFactor(0)]
}))
let triangles = 0
for (const [node, key] of parts) {
  let geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(node.shapes.get(key), 3))
  geometry = mergeVertices(geometry, 1e-5)
  const count = geometry.index.count
  const target = Math.max(3 * 60, Math.floor((count * keep) / 3) * 3)
  const [index] = MeshoptSimplifier.simplify(new Uint32Array(geometry.index.array), geometry.attributes.position.array, 3, Math.min(count, target), 0.02)
  geometry.setIndex([...index])
  geometry = mergeVertices(toCreasedNormals(geometry.toNonIndexed(), THREE.MathUtils.degToRad(38)), 1e-5)
  triangles += geometry.index.count / 3
  const accessor = (type, array) => document.createAccessor().setType(type).setArray(array).setBuffer(buffer)
  const vertices = geometry.attributes.position.count
  const primitive = document.createPrimitive()
    .setAttribute('POSITION', accessor('VEC3', geometry.attributes.position.array))
    .setAttribute('NORMAL', accessor('VEC3', geometry.attributes.normal.array))
    .setIndices(accessor('SCALAR', vertices < 65536 ? new Uint16Array(geometry.index.array) : new Uint32Array(geometry.index.array)))
    .setMaterial(materials.get(key))
  node.mesh ??= document.createMesh(node.name)
  node.mesh.addPrimitive(primitive)
}
const write = (node) => {
  const result = document.createNode(node.name).setTranslation(node.at).setRotation(node.turn.toArray())
  // The shapes hang in a node of their own: quantize() moves and scales the node that holds a mesh.
  if (node.mesh) result.addChild(document.createNode().setMesh(node.mesh))
  if (node.extras) result.setExtras(node.extras)
  for (const child of node.children) result.addChild(write(child))
  return result
}
const up = document.createNode('up').setRotation([-Math.SQRT1_2, 0, 0, Math.SQRT1_2])
for (const root of roots) up.addChild(write(root))
document.createScene().addChild(up)
await document.transform(dedup(), quantize({ quantizePosition: 14, quantizeNormal: 8 }))
const bytes = await new NodeIO().registerExtensions(ALL_EXTENSIONS).writeBinary(document)
const { writeFileSync } = await import('node:fs')
writeFileSync(out, bytes)
const show = (node, depth = 0) => {
  console.log(`${'  '.repeat(depth)}${node.name}${node.extras ? `  [${node.extras.joint} ${node.extras.axis}]` : ''}`)
  node.children.forEach((child) => show(child, depth + 1))
}
roots.forEach((root) => show(root))
console.log(`${out}: ${Math.round(total)} triangles became ${Math.round(triangles)}, ${(bytes.length / 1e6).toFixed(2)} MB`)
