import * as THREE from 'three'
import './style.css'

const mount = document.querySelector('#game')
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x82949a)
scene.fog = new THREE.FogExp2(0x82949a, 0.0115)
const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.1, 260)
camera.position.set(0, 1.7, 18)
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65))
renderer.setSize(innerWidth, innerHeight)
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
mount.appendChild(renderer.domElement)

scene.add(new THREE.HemisphereLight(0xc8e0e8, 0x263433, 1.65))
const moon = new THREE.DirectionalLight(0xd1e6f1, 1.55)
moon.position.set(-25, 38, -18)
scene.add(moon)
const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: 0xa9b5b0, roughness: 0.94 }))
ground.rotation.x = -Math.PI / 2
ground.position.y = -0.07
scene.add(ground)
const road = new THREE.Mesh(new THREE.PlaneGeometry(12, 150), new THREE.MeshStandardMaterial({ color: 0x566362, roughness: 1 }))
road.rotation.x = -Math.PI / 2
road.position.set(0, -0.035, -20)
scene.add(road)
const lane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 150), new THREE.MeshStandardMaterial({ color: 0x87918a, roughness: 1 }))
lane.rotation.x = -Math.PI / 2
lane.position.set(0, -0.02, -20)
scene.add(lane)

const mat = (color, roughness = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra })
const trunkMat = mat(0x353d3a), pineMats = [mat(0x24332f), mat(0x2c3d38), mat(0x34443d)]
const snowMat = mat(0xd3dcda), concreteMat = mat(0x4b5755), windowMat = new THREE.MeshStandardMaterial({ color: 0x162729, emissive: 0x435552, emissiveIntensity: 0.25, roughness: 0.42 })
const random = (() => { let seed = 731; return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646 })()
function tree(x, z, scale = 1) {
  const group = new THREE.Group(); group.position.set(x, 0, z); group.scale.setScalar(scale)
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.17, .3, 4.2, 6), trunkMat); trunk.position.y = 2.1; group.add(trunk)
  for (let i = 0; i < 4; i++) {
    const h = 3.9 - i * .58, radius = 2.05 - i * .38
    const crown = new THREE.Mesh(new THREE.ConeGeometry(radius, h, 7), pineMats[(i + Math.floor(random() * 3)) % 3])
    crown.position.y = 2.05 + i * .78 + h * .43; crown.rotation.y = random() * 1.5; group.add(crown)
    if (i < 3) { const dust = new THREE.Mesh(new THREE.ConeGeometry(radius * .72, h * .62, 7), snowMat); dust.position.set(0, crown.position.y + .28, 0); dust.rotation.y = crown.rotation.y; group.add(dust) }
  }
  scene.add(group)
}
for (let i = 0; i < 98; i++) {
  const z = random() * 174 - 92, side = random() < .5 ? -1 : 1
  const x = side * (9 + random() * 47)
  if (Math.abs(z - 18) < 14 && Math.abs(x) < 20) continue
  tree(x, z, .72 + random() * .72)
}
function building(x, z, width, depth, height, rotation = 0) {
  const group = new THREE.Group(); group.position.set(x, 0, z); group.rotation.y = rotation
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), concreteMat); body.position.y = height / 2; group.add(body)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(width + .4, .38, depth + .4), mat(0x87918b)); roof.position.y = height + .12; group.add(roof)
  for (let floor = 0; floor < Math.floor(height / 3); floor++) for (let col = 0; col < Math.max(1, Math.floor(width / 3)); col++) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.25, .08), windowMat)
    w.position.set(-width / 2 + 1.7 + col * 2.8, 1.9 + floor * 3, depth / 2 + .05); group.add(w)
    const w2 = w.clone(); w2.position.z = -depth / 2 - .05; w2.rotation.y = Math.PI; group.add(w2)
  }
  const moss = new THREE.Mesh(new THREE.BoxGeometry(width * .72, .55, .12), mat(0x53614e)); moss.position.set(0, 1.25, depth / 2 + .06); group.add(moss)
  scene.add(group)
}
building(-18, -17, 12, 10, 14, .08); building(18, -23, 13, 11, 18, -.06)
building(-29, 3, 14, 12, 11, .16); building(28, 5, 13, 10, 16, -.1)
building(-16, 26, 11, 10, 9, -.08); building(17, 27, 15, 11, 12, .12)
// Collapsed masonry, frozen street furniture, and ruined street lamps.
for (let i = 0; i < 23; i++) {
  const x = (random() - .5) * 66, z = -54 + random() * 92
  if (Math.abs(x) < 7) continue
  const block = new THREE.Mesh(new THREE.BoxGeometry(.6 + random() * 2, .4 + random() * 1.5, .7 + random() * 1.8), mat(i % 2 ? 0x65716d : 0x68746f))
  block.position.set(x, block.geometry.parameters.height / 2 - .03, z); block.rotation.y = random() * 2; scene.add(block)
}
const lampMat = new THREE.MeshStandardMaterial({ color: 0x59625d, metalness: .4, roughness: .6 })
for (const z of [-38, -13, 12, 37]) for (const x of [-8, 8]) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .11, 7, 6), lampMat); pole.position.set(x, 3.5, z); scene.add(pole)
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, .08, .08), lampMat); arm.position.set(x + (x < 0 ? .6 : -.6), 6.8, z); scene.add(arm)
  const glow = new THREE.PointLight(0xb0d2cb, .65, 12, 2); glow.position.set(x + (x < 0 ? 1.1 : -1.1), 6.4, z); scene.add(glow)
}
// The evacuation tower is a visible landmark for the return journey.
const tower = new THREE.Group(); tower.position.set(0, 0, 23)
const towerPost = new THREE.Mesh(new THREE.CylinderGeometry(.11, .28, 9, 5), lampMat); towerPost.position.y = 4.5; tower.add(towerPost)
for (const y of [3.2, 6.2, 8.7]) { const cross = new THREE.Mesh(new THREE.BoxGeometry(2.4, .12, .12), lampMat); cross.position.y = y; tower.add(cross) }
const beacon = new THREE.PointLight(0xff9974, 4, 34, 2); beacon.position.y = 9; tower.add(beacon)
const beaconBulb = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffa17e })); beaconBulb.position.y = 9; tower.add(beaconBulb); scene.add(tower)
const beam = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 25, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffa17e, transparent: true, opacity: .06, side: THREE.DoubleSide })); beam.position.set(0, 9, 23); scene.add(beam)

// The thing in the snow: an original, low-poly siren-headed silhouette.
const monster = new THREE.Group()
const flesh = new THREE.MeshStandardMaterial({ color: 0x252b29, roughness: 1 }), rust = new THREE.MeshStandardMaterial({ color: 0x593e35, roughness: .9 })
function limb(a, b, radius, material = flesh) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A); const m = new THREE.Mesh(new THREE.CylinderGeometry(radius * .72, radius, d.length(), 6), material); m.position.copy(A.add(B).multiplyScalar(.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); monster.add(m); return m }
limb([0, 1.8, 0], [0, 7.4, 0], .55)
limb([0, 6.2, 0], [-1.3, 4.1, .1], .23); limb([-1.3, 4.1, .1], [-1.7, 1.2, .15], .15)
limb([0, 6.2, 0], [1.5, 4.25, 0], .22); limb([1.5, 4.25, 0], [1.65, 1.1, .1], .14)
limb([-.3, 2, 0], [-.6, .9, -.2], .32); limb([.3, 2, 0], [.55, .9, -.2], .32)
for (const side of [-1, 1]) {
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(.08, .25, 1.6, 7), flesh); horn.position.set(side * .49, 8.0, 0); horn.rotation.z = side * -.22; monster.add(horn)
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.82, .85, 12), rust); cone.position.set(side * .54, 8.48, 0); cone.rotation.z = side * Math.PI / 2; monster.add(cone)
  const opening = new THREE.Mesh(new THREE.CircleGeometry(.57, 16), new THREE.MeshBasicMaterial({ color: 0x080c0c })); opening.position.set(side * 1.01, 8.48, 0); opening.rotation.y = side * Math.PI / 2; monster.add(opening)
  const eye = new THREE.Mesh(new THREE.SphereGeometry(.095, 8, 8), new THREE.MeshBasicMaterial({ color: 0xe4a182 })); eye.position.set(side * .27, 7.35, .42); monster.add(eye)
}
monster.position.set(-34, 0, -42); scene.add(monster)

const pickupPositions = [[-21, -8], [22, -12], [-34, 13], [32, 18], [1, -43]]
const pickups = pickupPositions.map(([x, z], i) => {
  const group = new THREE.Group(); group.position.set(x, 1.15, z)
  const stone = new THREE.Mesh(new THREE.OctahedronGeometry(.48, 0), new THREE.MeshStandardMaterial({ color: 0xa4e4df, emissive: 0x55c9c5, emissiveIntensity: 2.2, roughness: .26, metalness: .25 })); stone.rotation.z = .28; group.add(stone)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.73, .018, 6, 32), new THREE.MeshBasicMaterial({ color: 0x9be2df, transparent: true, opacity: .68 })); ring.rotation.x = Math.PI / 2; group.add(ring)
  const light = new THREE.PointLight(0x73d4d0, 1.5, 9, 2); group.add(light)
  const label = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 2.5, 5), new THREE.MeshBasicMaterial({ color: 0x9be2df, transparent: true, opacity: .23 })); label.position.y = 1.1; group.add(label)
  group.userData = { found: false, index: i }; scene.add(group); return group
})

// Atmospheric snowfall.
const snowCount = 1800, snowPositions = new Float32Array(snowCount * 3), snowSpeeds = new Float32Array(snowCount)
for (let i = 0; i < snowCount; i++) { snowPositions[i * 3] = (random() - .5) * 130; snowPositions[i * 3 + 1] = random() * 32; snowPositions[i * 3 + 2] = (random() - .5) * 130; snowSpeeds[i] = 1.4 + random() * 3 }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3))
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xe6f1f0, size: .095, transparent: true, opacity: .75, sizeAttenuation: true })); scene.add(snow)
const flashlight = new THREE.SpotLight(0xe1f1ee, 0, 31, Math.PI / 7, .52, 1.2); flashlight.position.set(0, 1.5, 0); flashlight.target.position.set(0, 1.4, -1); camera.add(flashlight, flashlight.target); scene.add(camera)

const $ = s => document.querySelector(s), hud = $('#hud'), overlay = $('#overlay'), pauseOverlay = $('#pause'), ending = $('#ending')
let running = false, ended = false, yaw = 0, pitch = 0, flashlightOn = true, battery = 100, collected = 0, stamina = 100, toastTimer = 0, enemyAlert = 0
const keys = new Set(), clock = new THREE.Clock()
const player = new THREE.Vector3(0, 0, 18)
const toast = message => { $('#toast').textContent = message; $('#toast').classList.add('visible'); toastTimer = 2.5 }
function startGame() { running = true; ended = false; overlay.classList.add('hidden'); pauseOverlay.classList.add('hidden'); ending.classList.add('hidden'); hud.classList.remove('hidden'); if (innerWidth > 700) renderer.domElement.requestPointerLock?.() }
$('#start-button').addEventListener('click', startGame)
$('#resume-button').addEventListener('click', () => { pauseOverlay.classList.add('hidden'); running = true; if (innerWidth > 700) renderer.domElement.requestPointerLock?.() })
$('#restart-button').addEventListener('click', () => location.reload())
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement !== renderer.domElement && running && !ended && innerWidth > 700) pauseGame() })
function pauseGame() { if (!running || ended) return; running = false; pauseOverlay.classList.remove('hidden') }
document.addEventListener('mousemove', e => { if (document.pointerLockElement === renderer.domElement && running) { yaw -= e.movementX * .0021; pitch = THREE.MathUtils.clamp(pitch - e.movementY * .0018, -1.2, 1.2) } })
document.addEventListener('keydown', e => { if (['KeyW','KeyA','KeyS','KeyD','ShiftLeft','Space'].includes(e.code)) e.preventDefault(); keys.add(e.code); if (e.code === 'Escape' && running && innerWidth <= 700) pauseGame(); if (e.code === 'KeyF' && running) toggleFlashlight(); if ((e.code === 'KeyE' || e.code === 'Space') && running) interact() })
document.addEventListener('keyup', e => keys.delete(e.code))
window.addEventListener('blur', () => keys.clear())
function toggleFlashlight() { if (battery <= 1 && !flashlightOn) { toast('FLASHLIGHT BATTERY DEPLETED'); return } flashlightOn = !flashlightOn; flashlight.intensity = flashlightOn ? 48 : 0; $('#battery-text').textContent = `${Math.round(battery)}%`; toast(flashlightOn ? 'FLASHLIGHT ON' : 'FLASHLIGHT OFF'); $('#mobile-flash').classList.toggle('off', !flashlightOn) }
$('#mobile-flash').addEventListener('touchstart', e => { e.preventDefault(); if (running) toggleFlashlight() }, { passive: false })
$('#mobile-interact').addEventListener('touchstart', e => { e.preventDefault(); if (running) interact() }, { passive: false })
for (const button of document.querySelectorAll('[data-key]')) {
  const code = button.dataset.key
  button.addEventListener('touchstart', e => { e.preventDefault(); keys.add(code) }, { passive: false })
  for (const event of ['touchend', 'touchcancel']) button.addEventListener(event, e => { e.preventDefault(); keys.delete(code) }, { passive: false })
}
let lookTouch = null
renderer.domElement.addEventListener('touchstart', e => { if (e.touches.length && e.touches[0].clientX > innerWidth * .34) lookTouch = [e.touches[0].clientX, e.touches[0].clientY] }, { passive: true })
renderer.domElement.addEventListener('touchmove', e => { if (!lookTouch || !running) return; const t = [...e.touches].find(p => p.clientX > innerWidth * .34); if (!t) return; yaw -= (t.clientX - lookTouch[0]) * .006; pitch = THREE.MathUtils.clamp(pitch - (t.clientY - lookTouch[1]) * .004, -1.2, 1.2); lookTouch = [t.clientX, t.clientY] }, { passive: true })
renderer.domElement.addEventListener('touchend', () => lookTouch = null)
function interact() {
  let nearest = null, nearDistance = 3.1
  for (const p of pickups) { const d = player.distanceTo(new THREE.Vector3(p.position.x, 0, p.position.z)); if (!p.userData.found && d < nearDistance) { nearDistance = d; nearest = p } }
  if (nearest) { nearest.userData.found = true; nearest.visible = false; collected++; $('#core-count').innerHTML = `SIGNAL CORES <b>${String(collected).padStart(2, '0')} / 05</b>`; toast(`SIGNAL CORE ${String(collected).padStart(2, '0')} / 05 RECOVERED`); if (collected === 5) { $('#objective-title').textContent = 'Return to the radio tower'; toast('ALL CORES FOUND — RETURN TO THE BEACON') } }
  else if (collected === 5 && player.distanceTo(new THREE.Vector3(0, 0, 23)) < 5) finish(true)
  else toast(collected === 5 ? 'RETURN TO THE RADIO TOWER' : 'NO SIGNAL CORE IN REACH')
}
function finish(win) { ended = true; running = false; $('#ending-kicker').textContent = win ? 'SIGNAL RESTORED · EXTRACTION CONFIRMED' : 'FIELD OPERATIONS · SIGNAL LOST'; $('#ending-title').textContent = win ? 'YOU MADE IT OUT' : 'THE WHITEOUT TOOK YOU'; $('#ending-copy').textContent = win ? `All five cores transmitted. Extraction team inbound. You survived ${Math.floor(elapsed / 60)} minutes in the district.` : 'The sirens stopped. The snow kept falling. Your signal is gone.'; ending.classList.remove('hidden'); document.exitPointerLock?.() }
let elapsed = 0
function update(dt) {
  if (running) {
    elapsed += dt
    const forward = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0), side = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0)
    const sprint = (keys.has('ShiftLeft') || keys.has('ShiftRight')) && forward > 0 && stamina > 2
    const speed = sprint ? 9.1 : 5.2
    if (sprint) stamina = Math.max(0, stamina - dt * 17); else stamina = Math.min(100, stamina + dt * 10)
    const move = new THREE.Vector3(side, 0, -forward).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiplyScalar(speed * dt)
    player.add(move); player.x = THREE.MathUtils.clamp(player.x, -56, 56); player.z = THREE.MathUtils.clamp(player.z, -75, 62)
    camera.position.set(player.x, 1.7 + (forward || side ? Math.sin(elapsed * (sprint ? 14 : 9)) * .035 : 0), player.z)
    camera.rotation.order = 'YXZ'; camera.rotation.set(pitch, yaw, 0)
    flashlight.intensity = flashlightOn ? 48 : 0
    if (flashlightOn) battery = Math.max(0, battery - dt * .21); else battery = Math.min(100, battery + dt * .12)
    if (battery < 1 && flashlightOn) { flashlightOn = false; flashlight.intensity = 0; toast('FLASHLIGHT BATTERY DEPLETED') }
    $('#battery-text').textContent = `${Math.round(battery)}%`
    const bars = Math.max(0, Math.ceil(battery / 12.5)); $('#battery-bars').textContent = `${'▰ '.repeat(bars)}${'▱ '.repeat(8 - bars)}`.trim()
    $('#heading').textContent = `${String(Math.round(((THREE.MathUtils.euclideanModulo(-yaw * 180 / Math.PI, 360)))).padStart(3, '0'))}°`
    let target = null, targetDist = Infinity, interactDist = Infinity
    for (const p of pickups) if (!p.userData.found) { const d = player.distanceTo(new THREE.Vector3(p.position.x, 0, p.position.z)); if (d < targetDist) { target = p; targetDist = d } if (d < interactDist) interactDist = d }
    const towerDistance = player.distanceTo(new THREE.Vector3(0, 0, 23))
    if (!target && collected === 5) targetDist = towerDistance
    const canInteract = interactDist < 3.1 || (collected === 5 && towerDistance < 5)
    $('#interact-hint').classList.toggle('visible', canInteract)
    $('#interact-hint').textContent = collected === 5 ? '[ E ]  TRANSMIT AT THE TOWER' : '[ E ]  RECOVER SIGNAL CORE'
    $('#mobile-interact').classList.toggle('visible', canInteract)
    $('#distance').textContent = `${Math.round(targetDist)} m`
    const enemyPosition = new THREE.Vector3(monster.position.x, 0, monster.position.z), toPlayer = player.clone().sub(enemyPosition), enemyDistance = toPlayer.length()
    if (enemyDistance < 34 || collected > 0) { enemyAlert = Math.min(1, enemyAlert + dt * .3); toPlayer.y = 0; toPlayer.normalize(); const huntSpeed = enemyDistance < 20 ? 2.7 : 1.6; monster.position.addScaledVector(toPlayer, huntSpeed * dt); monster.rotation.y = Math.atan2(toPlayer.x, toPlayer.z); if (enemyDistance < 2.4) finish(false) }
    if (enemyDistance < 20 && Math.random() < dt * .3) toast('MOVEMENT IN THE TREES')
    if (collected === 5 && player.distanceTo(new THREE.Vector3(0, 0, 23)) < 4.6 && keys.has('KeyE')) finish(true)
  }
  const t = clock.elapsedTime
  for (const p of pickups) if (!p.userData.found) { p.position.y = 1.15 + Math.sin(t * 1.7 + p.userData.index) * .17; p.rotation.y += dt * .36 }
  beacon.intensity = 3.1 + Math.sin(t * 2.5) * .9
  monster.position.y = Math.sin(t * 1.6) * .08
  const arr = snowGeo.attributes.position.array
  for (let i = 0; i < snowCount; i++) { const j = i * 3; arr[j + 1] -= snowSpeeds[i] * dt; arr[j] += Math.sin(t * .6 + i) * dt * .24; if (arr[j + 1] < 0) { arr[j + 1] = 30 + random() * 5; arr[j] = camera.position.x + (random() - .5) * 115; arr[j + 2] = camera.position.z + (random() - .5) * 115 } }
  snowGeo.attributes.position.needsUpdate = true
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('#toast').classList.remove('visible') }
}
function animate() { requestAnimationFrame(animate); const dt = Math.min(clock.getDelta(), .05); update(dt); renderer.render(scene, camera) }
window.addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65)) })
animate()
