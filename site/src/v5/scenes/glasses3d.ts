import {
  ACESFilmicToneMapping, CanvasTexture, Color, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export type Pose = { pitch: number; yaw: number; roll: number }

/** The hero's glasses, live: the same Blender model with its temples open. Angles are in degrees. */
export async function mountGlasses(host: HTMLElement) {
  const gl = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  gl.outputColorSpace = SRGBColorSpace; gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1.12
  gl.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new Scene()
  const pm = new PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture
  const cam = new PerspectiveCamera(24, 1, 1, 300)
  const sun = new DirectionalLight(0xfff1dc, 2.6); sun.position.set(-14, 22, 26); scene.add(sun)

  const { scene: model } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('v5/glasses.glb')
  const acetate = new MeshPhysicalMaterial({ color: new Color('#0b0c0f'), roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.15 })
  const lens = new MeshPhysicalMaterial({ color: new Color('#1d2530'), roughness: 0.04, transparent: true, opacity: 0.66, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.5 })
  const steel = new MeshStandardMaterial({ color: new Color('#c9ced6'), roughness: 0.25, metalness: 1 })
  model.traverse((o) => { if (o instanceof Mesh) { const n = (o.name + (o.material?.name ?? '')).toLowerCase(); o.material = n.includes('lens') ? lens : n.includes('hin') ? steel : acetate } })
  // the head turns around its middle, not around the lenses. glTF is y-up, so the Blender front already faces +y: stand it up.
  model.rotation.x = Math.PI / 2; model.position.z = 7
  const head = new Group(); head.add(model); scene.add(head)

  // a soft shadow on the ground under the head
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(20,30,70,.42)'); r.addColorStop(0.5, 'rgba(20,30,70,.16)'); r.addColorStop(1, 'rgba(20,30,70,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  const shadow = new Mesh(new PlaneGeometry(26, 13), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -5.6, 1); scene.add(shadow)

  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; gl.setSize(w, h, false); cam.aspect = w / h
    // keep about 24 cm of width in view on any screen
    const fit = Math.max(12.6, 20.5 / cam.aspect); cam.position.set(0, 5.4, fit / 2 / Math.tan((cam.fov * Math.PI) / 360) + 8); cam.lookAt(0, -0.7, 2); cam.updateProjectionMatrix()
  }
  size(); const ro = new ResizeObserver(size); ro.observe(host); host.append(gl.domElement)
  const rad = Math.PI / 180
  return {
    draw(p: Pose) {
      head.rotation.set(p.pitch * rad, p.yaw * rad, p.roll * rad, 'YXZ')
      shadow.position.x = p.yaw * 0.03; shadow.scale.setScalar(1 + Math.abs(p.yaw) * 0.002)
      gl.render(scene, cam)
    },
    stop() { ro.disconnect(); pm.dispose(); gl.dispose(); gl.domElement.remove() },
  }
}
