/* Opening animation (Three.js): one human hand above and one below spin a tech-connected Earth, then throw it to open the page. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const screen = document.getElementById('spinner');
const canvas = document.getElementById('loaderCanvas');
const done = () => screen.classList.remove('show');
const GOLD = 0xc9a24a, LIGHT = 0xffe2a0, RAD = Math.PI / 180;
const GROW = 1400, WIND = 250, THROW = 700;

// Rough coastlines as [lon, lat] pairs
var LAND = [
  [[-168,66],[-140,70],[-95,72],[-82,63],[-60,55],[-53,47],[-70,42],[-81,31],[-80,25],[-90,30],[-97,26],[-97,18],[-87,21],[-83,9],[-105,20],[-117,32],[-124,42],[-132,55],[-152,59]],
  [[-81,9],[-60,11],[-50,0],[-35,-7],[-39,-18],[-48,-26],[-62,-40],[-69,-55],[-75,-45],[-70,-18],[-81,-5]],
  [[-17,15],[-10,31],[10,37],[20,32],[33,31],[43,11],[51,12],[40,-5],[40,-16],[33,-27],[19,-35],[12,-17],[9,4],[-8,4]],
  [[-10,36],[-9,43],[-1,46],[-5,50],[5,53],[8,57],[5,62],[20,70],[45,68],[80,73],[140,73],[180,68],[162,58],[142,54],[130,42],[122,39],[122,30],[108,20],[105,9],[98,8],[98,16],[88,22],[80,13],[77,8],[72,20],[62,25],[57,26],[52,17],[43,13],[35,29],[36,36],[27,37],[22,37],[13,45],[3,43],[-5,36]],
  [[113,-22],[122,-17],[131,-12],[137,-15],[142,-11],[153,-26],[150,-37],[140,-38],[131,-32],[115,-34]],
  [[-53,60],[-44,60],[-20,70],[-18,80],[-40,83],[-68,77],[-55,70]],
  [[-6,50],[1,51],[-2,58],[-6,58]], [[131,31],[141,36],[142,45],[135,35]],
  [[95,5],[106,-6],[120,-9],[141,-9],[132,-1],[117,6],[105,0]], [[44,-25],[50,-15],[44,-16]]
];

function inside(x, y, poly) {
  var hit = false;
  for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    var a = poly[i], b = poly[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

async function run() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const world = new THREE.Group();     // everything, for the small-to-big zoom
  const earth = new THREE.Group();     // spins
  const planet = new THREE.Group();    // tilts
  planet.add(earth); planet.rotation.x = 18 * RAD; planet.scale.setScalar(1.28);
  world.add(planet);
  scene.add(world, new THREE.HemisphereLight(0xfff1dc, 0x1c140c, 1.25));
  const key = new THREE.DirectionalLight(0xfff0d8, 2.3);
  key.position.set(-3, 3, 4);
  const rim = new THREE.DirectionalLight(0xe0a840, 2.4);
  rim.position.set(4, -1, -2);
  scene.add(key, rim);

  const vec = (lon, lat, r = 1) => new THREE.Vector3(
    r * Math.cos(lat * RAD) * Math.sin(lon * RAD), r * Math.sin(lat * RAD), r * Math.cos(lat * RAD) * Math.cos(lon * RAD));
  const glowLine = opacity => new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity });

  // Earth: dark sphere, faint grid, gold land dots
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(0.99, 48, 48),
    new THREE.MeshStandardMaterial({ color: 0x1c1710, metalness: 0.55, roughness: 0.45 })));
  earth.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(1, 24, 14)), glowLine(0.12)));
  const dots = [];
  for (let lat = -56; lat <= 80; lat += 2.4) {
    const step = 2.4 / Math.cos(lat * RAD);
    for (let lon = -180; lon < 180; lon += step) {
      if (LAND.some(poly => inside(lon, lat, poly))) dots.push(vec(lon, lat, 1.012));
    }
  }
  const north = new THREE.Color(0xfff3cf), south = new THREE.Color(0xc7801f), tint = new THREE.Color();
  const land = new THREE.BufferGeometry().setFromPoints(dots);
  land.setAttribute('color', new THREE.Float32BufferAttribute(
    dots.flatMap(d => tint.copy(south).lerp(north, THREE.MathUtils.clamp(d.y * 0.7 + 0.5, 0, 1)).toArray()), 3));
  earth.add(new THREE.Points(land, new THREE.PointsMaterial({ vertexColors: true, size: 0.036 })));

  // Atmosphere
  planet.add(new THREE.Mesh(new THREE.SphereGeometry(1.18, 48, 48), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 n; void main(){ float a = pow(max(0.0, -n.z), 2.2) * 1.6; gl_FragColor = vec4(mix(vec3(0.80,0.46,0.12), vec3(1.0,0.86,0.52), n.y * 0.5 + 0.5), a); }'
  })));

  // Network: arcs between tech hubs with travelling pulses
  const HUBS = [[72.6,23],[-122,37.5],[0,51.5],[139.7,35.7],[103.8,1.3],[2.3,48.9],[151,-33.9],[-46.6,-23.5]].map(h => vec(h[0], h[1]));
  const pulses = [[0,2],[0,4],[2,1],[3,1],[4,6],[5,0],[7,2],[3,4],[1,7]].map(([i, j]) => {
    const mid = HUBS[i].clone().add(HUBS[j]).normalize().multiplyScalar(1 + HUBS[i].distanceTo(HUBS[j]) * 0.42);
    const curve = new THREE.QuadraticBezierCurve3(HUBS[i], mid, HUBS[j]);
    earth.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)), glowLine(0.85)));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    earth.add(dot);
    return { curve, dot };
  });

  // Two human hands above and below the globe. Each is sculpted as one smooth
  // skin surface: rounded bone segments melted together, then meshed.
  const hands = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });
  const nailSkin = new THREE.MeshStandardMaterial({ color: 0xd99a8c, roughness: 0.28, metalness: 0 });

  // A part is a chain of [x, y, z, radius] points
  const ARM = [[-5.4, -4.4, 0, 0.56], [-3.3, -3.1, 0, 0.45], [-2.2, -2.35, 0, 0.29], [-1.5, -1.9, 0, 0.27]];
  const FINGERS = [-0.48, -0.16, 0.16, 0.48].map((z, i) => {
    const reach = [0.8, 0.97, 1.06, 0.96][i], y = [0.1, 0.03, -0.03, -0.08][i], r = [0.88, 0.98, 1.04, 1][i];
    const knuckle = [-0.22, -1.68 + y, z];
    const at = (dx, dy, dz, size) => [knuckle[0] + dx * reach, knuckle[1] + dy * reach, z + dz, size * r];
    return [at(0, 0, 0, 0.175), at(0.72, 0.08, z * 0.07, 0.148), at(1.18, 0.29, z * 0.08, 0.128), at(1.52, 0.62, z * 0.03, 0.104)];
  });
  const THUMB = [[-1.3, -1.86, 0.2, 0.33], [-1.12, -1.6, 0.68, 0.22], [-1.28, -1.14, 0.93, 0.168], [-1.3, -0.72, 0.98, 0.122]];
  // Palm: one bone from the wrist to each knuckle, plus the pad under the thumb
  const PALM = FINGERS.map((f, i) => [[-1.5, -1.9, (i - 1.5) * 0.13, 0.25], [f[0][0], f[0][1], f[0][2], 0.2]]);
  PALM.push([[-1.45, -1.9, 0.15, 0.27], [-0.85, -1.74, 0.42, 0.22]]);

  function capsule(x, y, z, a, b) {
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    let h = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz);
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - (a[3] + (b[3] - a[3]) * h);
  }
  const melt = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k / 4;
  };
  const chain = (x, y, z, points, k) => {
    let d = 1e9;
    for (let i = 1; i < points.length; i++) d = melt(d, capsule(x, y, z, points[i - 1], points[i]), k);
    return d;
  };
  function shape(x, y, z) {
    let body = chain(x, y, z, ARM, 0.2);
    for (const bone of PALM) body = melt(body, chain(x, y, z, bone, 0.1), 0.2);
    // Fingers stay separate from each other but flow into the palm
    let digits = chain(x, y, z, THUMB, 0.07);
    for (const finger of FINGERS) digits = Math.min(digits, chain(x, y, z, finger, 0.05));
    return melt(body, digits, 0.13);
  }

  // Surface nets: one vertex in every grid cell the surface passes through
  function sculpt(min, max, cell) {
    const n = min.map((v, i) => Math.ceil((max[i] - v) / cell) + 1);
    const [nx, ny, nz] = n;
    const field = new Float32Array(nx * ny * nz), ids = new Int32Array(nx * ny * nz).fill(-1);
    const at = (i, j, k) => i + nx * (j + ny * k);
    // Only blocks near the surface need every point; the rest take one value
    const B = 6, reach = B * cell * 1.3;
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const mid = shape(min[0] + (i + B / 2) * cell, min[1] + (j + B / 2) * cell, min[2] + (k + B / 2) * cell);
      const far = Math.abs(mid) > reach;
      for (let c = k; c < Math.min(k + B, nz); c++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++) {
        field[at(a, b, c)] = far ? mid : shape(min[0] + a * cell, min[1] + b * cell, min[2] + c * cell);
      }
    }
    const positions = [], colors = [], index = [];
    const base = new THREE.Color(0xbd8264), flush = new THREE.Color(0xc4705f), shade = new THREE.Color(), point = new THREE.Vector3();
    const tips = FINGERS.concat([THUMB]).map(f => new THREE.Vector3(...f[3].slice(0, 3)));
    const joints = FINGERS.flatMap(f => [f[0], f[1], f[2]]).map(p => new THREE.Vector3(...p.slice(0, 3)));
    const near = (list, range) => Math.max(0, 1 - Math.min(...list.map(p => p.distanceTo(point))) / range);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let count = 0, x = 0, y = 0, z = 0;
      for (let corner = 0; corner < 8; corner++) for (let axis = 0; axis < 3; axis++) {
        if (corner & (1 << axis)) continue;
        const o = [corner & 1, (corner >> 1) & 1, (corner >> 2) & 1];
        const a = field[at(i + o[0], j + o[1], k + o[2])];
        o[axis] = 1;
        const b = field[at(i + o[0], j + o[1], k + o[2])];
        if (a < 0 === b < 0) continue;
        o[axis] = a / (a - b);
        x += o[0]; y += o[1]; z += o[2]; count++;
      }
      if (!count) continue;
      point.set(min[0] + (i + x / count) * cell, min[1] + (j + y / count) * cell, min[2] + (k + z / count) * cell);
      ids[at(i, j, k)] = positions.length / 3;
      positions.push(point.x, point.y, point.z);
      shade.copy(base).lerp(flush, Math.min(1, near(tips, 0.5) * 0.9 + near(joints, 0.3) * 0.6));
      colors.push(shade.r, shade.g, shade.b);
    }
    // Join the four cells around every grid edge that crosses the surface
    const step = [1, nx, nx * ny];
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const here = at(i, j, k);
      for (let axis = 0; axis < 3; axis++) {
        const inside = field[here] < 0;
        if (inside === (field[here + step[axis]] < 0)) continue;
        const u = step[(axis + 1) % 3], v = step[(axis + 2) % 3];
        const a = ids[here - u - v], b = ids[here - v], c = ids[here], d = ids[here - u];
        if (inside) index.push(a, b, c, a, c, d);
        else index.push(a, c, b, a, d, c);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    return geometry;
  }

  const flesh = sculpt([-6, -5, -0.9], [1.6, -0.3, 1.4], 0.046);
  const oval = new THREE.SphereGeometry(1, 20, 14);
  function makeHand(turn) {
    const hand = new THREE.Group();
    hand.add(new THREE.Mesh(flesh, skin));
    // Nails sit on the back of each fingertip, away from the globe
    FINGERS.concat([THUMB]).forEach((f, i) => {
      const from = new THREE.Vector3(...f[2].slice(0, 3)), to = new THREE.Vector3(...f[3].slice(0, 3));
      const along = to.clone().sub(from).normalize();
      const out = i === 4 ? new THREE.Vector3(-1, 0, 0.3) : new THREE.Vector3(to.x, to.y, 0);
      out.addScaledVector(along, -out.dot(along)).normalize();
      const r = f[3][3];
      const nail = new THREE.Mesh(oval, nailSkin);
      nail.position.copy(from).lerp(to, 0.74).addScaledVector(out, r * 0.92);
      nail.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(along, out, along.clone().cross(out)));
      nail.scale.set(r * 1.05, r * 0.24, r * 0.68);
      hand.add(nail);
    });
    hand.rotation.z = turn;
    hands.add(hand);
    return hand;
  }
  const bottom = makeHand(0), top = makeHand(Math.PI);
  world.add(hands);

  // Gold dust drifting around the scene
  const specks = Array.from({ length: 420 }, () => new THREE.Vector3().randomDirection().multiplyScalar(2.4 + Math.random() * 4));
  const dust = new THREE.Points(new THREE.BufferGeometry().setFromPoints(specks),
    new THREE.PointsMaterial({ color: 0xf0c566, size: 0.035, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // Gold shock ring fired as the site opens
  const burst = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 96),
    new THREE.MeshBasicMaterial({ color: LIGHT, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  scene.add(burst);

  // Geometry: triangle, hexagon and octagon rings that assemble from outside
  const rings = [[6, 1.85, 1], [8, 2.08, -1], [3, 2.35, 1]].map(([sides, radius, way]) => {
    const points = Array.from({ length: sides }, (_, k) =>
      new THREE.Vector3(Math.cos(k / sides * Math.PI * 2) * radius, Math.sin(k / sides * Math.PI * 2) * radius, 0));
    const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), glowLine(0));
    ring.userData.way = way;
    world.add(ring);
    return ring;
  });

  // A sprite painted on a canvas, repainted once its icon font has loaded
  function badge(width, height, font, glyph, paint) {
    const card = document.createElement('canvas');
    card.width = width; card.height = height;
    const c = card.getContext('2d');
    const map = new THREE.CanvasTexture(card);
    map.colorSpace = THREE.SRGBColorSpace;
    const draw = () => {
      c.clearRect(0, 0, width, height);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      paint(c);
      map.needsUpdate = true;
    };
    draw();
    document.fonts.load(font, glyph).then(draw);
    return new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
  }

  // Apple logo at the heart of the Earth, drawn over the globe so it stays clear
  const appleFont = '400 190px "Font Awesome 5 Brands"';
  const apple = badge(256, 256, appleFont, '\uf179', c => {
    c.font = appleFont;
    c.shadowColor = 'rgba(255,200,90,.95)'; c.shadowBlur = 22;
    const sheen = c.createLinearGradient(0, 30, 0, 226);
    sheen.addColorStop(0, '#FFFDF6'); sheen.addColorStop(0.55, '#FFE2A0'); sheen.addColorStop(1, '#D9962F');
    c.fillStyle = sheen; c.fillText('\uf179', 128, 132);
  });
  apple.material.depthTest = false;
  apple.renderOrder = 1;
  apple.scale.set(1.05, 1.05, 1);   // in planet units, so it grows and flies with the Earth
  planet.add(apple);

  // iOS technology logos orbiting the globe
  const brand = '400 84px "Font Awesome 5 Brands"', solid = '900 80px "Font Awesome 5 Free"';
  const tags = [
    ['Swift', '\uf8e1', brand], ['SwiftUI', '\uf5fd', solid], ['UIKit', '\uf3cd', solid],
    ['Objective-C', '[ ]', '800 72px "Open Sans", sans-serif'], ['Xcode', '\uf7d9', solid],
    ['App Store', '\uf370', brand], ['Git', '\uf841', brand], ['Firebase', '\uf06d', solid]
  ].map(([name, glyph, font]) => {
    const tag = badge(256, 200, font, glyph, c => {
      const edge = c.createLinearGradient(0, 0, 256, 200);
      edge.addColorStop(0, '#FFF0C4'); edge.addColorStop(0.5, '#C9A24A'); edge.addColorStop(1, '#8A5A14');
      c.fillStyle = 'rgba(18,14,9,.92)'; c.strokeStyle = edge; c.lineWidth = 4;
      c.beginPath(); c.roundRect(8, 8, 240, 184, 30); c.fill(); c.stroke();
      c.fillStyle = '#F6CF77'; c.font = font; c.fillText(glyph, 128, 82);
      c.fillStyle = '#FFF0CC'; c.font = '700 34px "Open Sans", sans-serif'; c.fillText(name, 128, 160);
    });
    tag.scale.set(0.66, 0.52, 1);
    tag.renderOrder = 2;
    world.add(tag);
    return tag;
  });

  function size() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Far enough back to fit the hand and labels on tall and wide screens
    const half = Math.tan(camera.fov * RAD / 2);
    camera.position.z = Math.max(3.1 / half, 2.6 / (half * camera.aspect)) + 1;
    camera.updateProjectionMatrix();
  }

  let last = null, t = 0, closed = false;
  function frame(now) {
    // A slow frame pauses the story instead of making it jump ahead
    if (last !== null) t += Math.min(now - last, 50);
    last = now;
    const ease = 1 - Math.pow(1 - Math.min(t / 700, 1), 3);                  // grow in
    const wind = Math.max(0, Math.min((t - GROW) / WIND, 1));                // pull back
    const fly = Math.max(0, Math.min((t - GROW - WIND) / THROW, 1));         // throw
    const back = Math.sin(wind * Math.PI / 2) * (1 - Math.min(fly * 3, 1));
    const p = Math.min(t / GROW, 1), stroke = p * p * (3 - 2 * p);           // one single turn
    const rub = (stroke - 0.5) * (1 - wind);                                 // hands pass once

    world.scale.setScalar(0.55 + 0.45 * ease);   // starts where the first Apple logo sits
    bottom.position.set(rub * 1.0, -back * 0.45 + fly * (1 - fly) * 2.4 - fly * fly * 3, -back * 0.8);
    top.position.set(-rub * 1.0, back * 0.45 + fly * 3.2, -back * 0.8);

    // The Earth: spins between the palms, dips back, then flies at the viewer
    const rush = fly * fly * fly;
    planet.position.set(0, -back * 0.3 + Math.sin(fly * Math.PI) * 0.55, -back * 1.1 + rush * (camera.position.z - 4));
    earth.rotation.y = -2.4 + stroke * 2.6 + wind * 0.3 + fly * fly * 8;
    dust.rotation.y = t / 5000;
    dust.scale.setScalar(1 + (1 - ease) + fly * fly * 1.5);   // gathers in, then rushes out
    apple.material.opacity = 1 - Math.min(fly * 1.6, 1);
    burst.scale.setScalar(0.4 + Math.min(fly * 1.8, 1) * 7);
    burst.material.opacity = fly ? Math.max(0, 1 - fly * 1.8) * 0.9 : 0;
    pulses.forEach((p, i) => p.curve.getPoint((t / 900 + i / pulses.length) % 1, p.dot.position));
    rings.forEach((ring, i) => {
      ring.rotation.z = ring.userData.way * t / 1500 + i;
      ring.scale.setScalar(1 + (1 - ease) * (i + 1));
      ring.material.opacity = 0.34 * ease * (1 - fly);
    });
    tags.forEach((tag, i) => {
      const a = t / 1100 + i / tags.length * Math.PI * 2;
      tag.position.set(Math.cos(a) * 2.05, Math.cos(a) * -0.35 + Math.sin(a) * -0.95, Math.sin(a) * 2.05);
      tag.material.opacity = (0.35 + 0.65 * (Math.sin(a) + 1) / 2) * (1 - Math.min(fly * 2.5, 1));
    });
    renderer.render(scene, camera);

    // A circle opens as the Earth reaches the viewer, revealing the website
    if (fly > 0.6) {
      const reveal = Math.pow((fly - 0.6) / 0.4, 2) * Math.hypot(window.innerWidth, window.innerHeight) * 0.6;
      screen.style.maskImage = screen.style.webkitMaskImage =
        `radial-gradient(circle at 50% 50%, transparent ${reveal - 80}px, #000 ${reveal}px)`;
    }
    if (fly === 1 && !closed) {
      closed = true;
      done();
      setTimeout(() => {   // only after the fade has finished
        window.removeEventListener('resize', size);
        renderer.dispose();
        renderer.forceContextLoss();
      }, 900);
    }
    if (!closed) requestAnimationFrame(frame);
  }

  size();
  window.addEventListener('resize', size);
  screen.addEventListener('click', done);
  renderer.compile(scene, camera);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// The site's dark and gold theme is only on with WebGL2 and motion allowed
if (screen && canvas) {
  if (!document.documentElement.classList.contains('three-on')) done();
  else {
    screen.dataset.running = '1';        // tells js/main.js not to close it early
    run().catch(done);
    setTimeout(done, 12000);             // never trap a visitor on the loader
  }
}
