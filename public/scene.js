import { skin } from './fun.js'
import { balls } from './balls.js'
import * as T from 'three'
import { profile, radius, width, start, slope } from './physics.js'

function texture(w, h, draw, scale = 1) {
  const c = document.createElement('canvas')
  c.width = w * scale
  c.height = h * scale
  const ctx = c.getContext('2d')
  ctx.scale(scale, scale)
  draw(ctx)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}
function boards(c) {
  c.fillStyle = '#e1a161'
  c.fillRect(0, 0, 512, 2048)
  for (let i = 0; i < 24; i++) {
    for (let j = -1; j < 6; j++) {
      c.fillStyle = [
        '#ffdb8980',
        '#a0553336',
        '#ffd69560',
        '#ffdca330',
        '#91462b30',
      ][(i * 13 + j + 5) % 5]
      c.fillRect((i * 512) / 24, 401 * j + ((i * 133) % 370), 20.6, 400)
    }
    for (let k = 0; k < 12; k++) {
      c.fillStyle = '#61262216'
      c.fillRect((i * 512) / 24 + k * 1.73, (k * 733 + i * 67) % 2048, 1, 213)
    }
  }
  for (let i = -3; i <= 3; i++) {
    const x = 256 + i * 60,
      y = 1100 + Math.abs(i) * 29
    c.fillStyle = '#713c36'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x - 9, y + 45)
    c.lineTo(x + 9, y + 45)
    c.fill()
  }
  const gloss = c.createLinearGradient(0, 0, 512, 0)
  for (const [offset, color] of [
    [0, '#fff1b675'],
    [0.08, '#fda06a22'],
    [0.26, '#ffefe248'],
    [0.42, '#ffce8905'],
    [0.71, '#ffefbf33'],
    [0.91, '#d8714409'],
    [1, '#fff5be85'],
  ])
    gloss.addColorStop(offset, color)
  c.fillStyle = gloss
  c.fillRect(0, 0, 512, 2048)
  const g = c.createLinearGradient(0, 0, 0, 2048)
  g.addColorStop(0, '#ff855930')
  g.addColorStop(0.52, '#fffaaa40')
  g.addColorStop(1, '#89234288')
  c.fillStyle = g
  c.fillRect(0, 0, 512, 2048)
}
export function arena() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(48, 1, 0.05, 90)
  let low = document.documentElement.classList.contains('tv-low')
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: !low,
    powerPreference: low ? 'low-power' : 'default',
  })
  document.body.append(renderer.domElement)
  cam.position.set(0, 2.35, 6.75)
  cam.rotation.x = -0.275
  function resize() {
    cam.aspect = innerWidth / innerHeight
    cam.fov =
      (2 * Math.atan(0.445 * Math.max(1, 1.5 / cam.aspect)) * 180) / Math.PI
    cam.updateProjectionMatrix()
    const scale = Math.min(
      (low ? 960 : 1280) / innerWidth,
      (low ? 540 : 720) / innerHeight,
      1,
    )
    renderer.setSize(innerWidth * scale, innerHeight * scale, false)
  }
  resize()
  addEventListener('resize', resize)
  scene.add(new T.HemisphereLight(0xfffaff, 0xffae98, 1.65))
  const light = new T.DirectionalLight(0xffecce, 2.25)
  light.position.set(-4, 8, 5)
  scene.add(light)
  function mesh(geometry, material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, material)
    m.position.set(x, y, z)
    scene.add(m)
    return m
  }
  const flat = (color) => new T.MeshBasicMaterial({ color })
  const boxes = []
  const box = (w, h, d, x, y, z, color) =>
    boxes.push({ w, h, d, x, y, z, color })
  box(100, 0.2, 30, 0, -0.5, -5, 0x241935)
  box(50, 1.3, 0.5, 0, 0.25, -14, 0x221637)
  box(50, 0.065, 0.55, 0, 0.9, -14, 0xff7894)
  const wood = new T.MeshBasicMaterial({
    map: texture(512, 2048, boards, low ? 0.5 : 1),
  })
  mesh(new T.PlaneGeometry(width * 2, 20), wood, 0, 0, -3).rotation.x =
    -Math.PI / 2
  for (const s of [-1, 1]) {
    mesh(
      new T.PlaneGeometry(3.3, 20),
      new T.MeshBasicMaterial({ map: wood.map, color: 0xaf7489 }),
      s * 4.45,
      0,
      -3,
    ).rotation.x = -Math.PI / 2
    box(0.68, 0.1, 20, s * 1.99, -0.3, -3, 0x44305e)
    box(0.45, 0.36, 20, s * 2.55, -0.08, -3, 0x512552)
    box(0.41, 0.035, 20, s * 2.55, 0.11, -3, 0xc15177)
    box(0.084, 0.035, 20, s * 2.4, 0.13, -3, 0x8beaff)
    box(0.055, 0.02, 20, s * 1.65, 0, -3, 0xfff2b2)
    for (let j = 0; j < 3; j++) {
      box(0.35, 6, 0.35, s * (4 + j * 3.3), 2.5, -14, 0x261637)
      box(0.12, 4, 0.38, s * (4 + j * 3.3), 2.3, -14, 0x79eafa)
    }
    box(0.15, 0.08, 20, s * 6.2, 0, -3, 0xff729d)
  }
  // Static gutters, rails and window frames share one draw call.
  const trim = new T.InstancedMesh(
    new T.BoxGeometry(),
    flat(0xffffff),
    boxes.length,
  )
  boxes.forEach(({ w, h, d, x, y, z, color }, i) => {
    trim.setMatrixAt(i, new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z))
    trim.setColorAt(i, new T.Color(color))
  })
  scene.add(trim)
  const pinShape = new T.LatheGeometry(
    profile.map((p) => new T.Vector2(...p)),
    low ? 16 : 24,
  )
  const enamel = new T.MeshPhongMaterial({
    map: texture(16, 256, (c) => {
      c.fillStyle = 'white'
      c.fillRect(0, 0, 16, 256)
      c.fillStyle = '#ef1543'
      for (const y of [84, 106]) c.fillRect(0, y, 16, 14)
    }),
  })
  const shadeMat = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: texture(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
      g.addColorStop(0, '#2c1127ce')
      g.addColorStop(1, '#280c2500')
      c.fillStyle = g
      c.fillRect(0, 0, 64, 64)
    }),
  })
  const shadowShape = new T.PlaneGeometry(0.95, 0.85).rotateX(-Math.PI / 2)
  const pins = new T.InstancedMesh(pinShape, enamel, 10)
  const shadows = new T.InstancedMesh(shadowShape, shadeMat, 10)
  // The camera always sees the deck. Avoid stale bounds after a scattered rack.
  for (const batch of [pins, shadows]) {
    batch.frustumCulled = false
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(batch)
  }
  const transform = new T.Object3D()
  const ball = mesh(
    new T.SphereGeometry(radius, low ? 32 : 48, low ? 20 : 32),
    new T.MeshPhongMaterial({
      color: 0xffffff,
      shininess: 46,
      specular: 0xeeeeff,
      map: texture(512, 256, (c) => skin(c, 'galaxy'), low ? 0.5 : 1),
    }),
  )
  let selected = 'galaxy'
  const trail = new T.InstancedMesh(
    new T.SphereGeometry(0.16, 8, 6),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    }),
    10,
  )
  scene.add(trail)
  const faces = enamel.clone()
  faces.map = texture(256, 256, (c) => {
    c.drawImage(enamel.map.image, 0, 0, 256, 256)
    for (const x of [0, 128, 256]) {
      c.fillStyle = '#21173f'
      for (const side of [-1, 1]) {
        c.beginPath()
        c.ellipse(x + side * 15, 167, 5, 9, 0, 0, 7)
        c.fill()
        c.fillStyle = '#ff927e'
        c.fillRect(x + side * 24 - 5, 177, 10, 5)
        c.fillStyle = '#21173f'
      }
      c.strokeStyle = '#302043'
      c.lineWidth = 4
      c.beginPath()
      c.arc(x, 175, 9, 0.1, 3)
      c.stroke()
    }
  })
  const holeShape = new T.SphereGeometry(0.037, low ? 10 : 16, low ? 8 : 12)
  const holeMat = flat(0x100b28)
  for (const [x, y] of [
    [-0.08, 0.1],
    [0.045, 0.145],
    [0.055, -0.023],
  ]) {
    const hole = mesh(holeShape, holeMat)
    hole.position.set(x, y, Math.sqrt(0.302 ** 2 - x * x - y * y))
    ball.add(hole)
  }
  const ballShade = mesh(shadowShape, shadeMat)
  const guide = new T.InstancedMesh(
    new T.CircleGeometry(0.043, 12).rotateX(-Math.PI / 2),
    flat(0xfff9ed),
    12,
  )
  scene.add(guide)
  const matrix = new T.Matrix4()
  trail.frustumCulled = false
  // Restore the last frame after the TV resumes WebGL.
  renderer.domElement.addEventListener('webglcontextrestored', resize)
  function place(model, shade, body) {
    model.position.copy(body.translation())
    model.quaternion.copy(body.rotation())
    shade.position.set(model.position.x, 0.009, model.position.z)
    shade.visible = model.position.y >= -0.05
  }
  return {
    renderer,
    reduce() {
      if (low) return
      low = true
      document.documentElement.classList.add('tv-low')
      resize()
    },
    draw(
      lane,
      aim,
      still = false,
      resolving = false,
      key = 'galaxy',
      fun = false,
    ) {
      if (selected !== key) {
        selected = key
        const map = ball.material.map
        skin(map.image.getContext('2d'), key)
        map.needsUpdate = true
      }
      trail.visible = !!lane.ball && !still && !lane.gutter
      if (trail.visible) {
        const pos = lane.ball.translation(),
          v = lane.ball.linvel()
        trail.material.color.set(balls[key][3])
        trail.count = low ? 5 : 10
        for (let i = 0; i < trail.count; i++) {
          const s = (1 - (i * 0.85) / trail.count) * (lane.special ? 1.8 : 1)
          trail.setMatrixAt(
            i,
            matrix
              .makeScale(s, s, s)
              .setPosition(
                pos.x - v.x * i * 0.018,
                pos.y,
                pos.z - v.z * i * 0.018,
              ),
          )
        }
        trail.instanceMatrix.needsUpdate = true
      }
      const t =
        lane.ball && !still
          ? T.MathUtils.clamp((start - lane.ball.translation().z) / 12, 0, 1)
          : 0
      const follow = t * t * (3 - 2 * t)
      cam.position.set(0, 2.35 - follow * 0.78, 6.75 - follow * 11.65)
      cam.rotation.x = -0.275 + 0.073 * follow
      pins.material = fun ? faces : enamel
      pins.count = lane.pins.length
      shadows.count = 0
      for (let i = 0; i < pins.count; i++) {
        const body = lane.pins[i]
        const pos = body.translation()
        transform.position.copy(pos)
        transform.quaternion.copy(body.rotation())
        transform.updateMatrix()
        pins.setMatrixAt(i, transform.matrix)
        if (pos.y >= -0.05)
          shadows.setMatrixAt(
            shadows.count++,
            matrix.makeTranslation(pos.x, 0.009, pos.z),
          )
      }
      pins.instanceMatrix.needsUpdate = true
      shadows.instanceMatrix.needsUpdate = true
      ball.visible = !resolving
      guide.visible = !lane.ball && !resolving
      if (lane.ball) {
        place(ball, ballShade, lane.ball)
        if (lane.gutter) ballShade.visible = false
      } else {
        ball.position.set(0, radius, start)
        ball.quaternion.identity()
        ballShade.visible = !resolving
        ballShade.position.set(0, 0.01, start)
        for (let i = 0; i < 12; i++) {
          const d = 0.55 + i * 0.36
          guide.setMatrixAt(
            i,
            matrix.makeTranslation(aim * slope * d, 0.016, start - d),
          )
        }
        guide.instanceMatrix.needsUpdate = true
      }
      renderer.render(scene, cam)
    },
  }
}
