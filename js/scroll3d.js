// Site-wide 3D scene. Each element marked data-shape="..." gets a solid 3D object beside its
// heading. The object assembles from its parts as the heading reaches the middle of the screen.
// Progressive enhancement: <html class="three-on"> is set in <head> only when motion and WebGL are available.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const root = document.documentElement;

if (root.classList.contains('three-on')) {
    try {
        start();
    } catch (error) {
        console.warn('3D scene disabled.', error);
        root.classList.remove('three-on');
    }
}

function start() {
    const canvas = document.createElement('canvas');
    canvas.className = 'scene3d';
    canvas.setAttribute('aria-hidden', 'true');
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    document.body.prepend(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.z = 8;
    const VIEW_HEIGHT = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

    scene.add(new THREE.HemisphereLight('#fff6e5', '#1a1712', 1.5));
    const key = new THREE.DirectionalLight('#ffffff', 2.2);
    key.position.set(3, 4, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#ffb43a', 2);
    rim.position.set(-5, -1, 2);
    scene.add(rim);

    // ---------- Materials and building blocks ----------
    const material = (color, metalness, roughness) =>
        new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide });
    const gold = material('#e9ae3b', 0.6, 0.32);
    const ivory = material('#f3efe6', 0.15, 0.45);
    const graphite = material('#34322e', 0.55, 0.38);

    const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    function mesh(geometry, mat, x = 0, y = 0, z = 0) {
        const m = new THREE.Mesh(geometry, mat);
        m.position.set(x, y, z);
        return m;
    }
    // Box with rounded corners and bevelled edges, centred on its origin
    function slab(w, h, depth, radius) {
        const s = new THREE.Shape(), x = w / 2, y = h / 2, r = Math.min(radius, x, y);
        s.moveTo(-x + r, -y);
        s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r);
        s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
        s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r);
        s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
        const geometry = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 16 });
        return geometry.translate(0, 0, -depth / 2);
    }
    // Rounded rod between two points
    function rod(a, b, radius, mat) {
        const direction = b.clone().sub(a);
        const m = mesh(new THREE.CapsuleGeometry(radius, direction.length(), 6, 16), mat);
        m.position.copy(a).addScaledVector(direction, 0.5);
        m.quaternion.setFromUnitVectors(v(0, 1), direction.normalize());
        return m;
    }
    const ball = (radius, mat, p) => mesh(new THREE.SphereGeometry(radius, 32, 24), mat, p.x, p.y, p.z);

    // Flat label on the front of a tile; redrawn once the icon font has loaded
    function face({ label, glyph, font, ink }) {
        const canvas2d = document.createElement('canvas');
        canvas2d.width = 280;
        canvas2d.height = 320;
        const texture = new THREE.CanvasTexture(canvas2d);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        const draw = () => {
            const c = canvas2d.getContext('2d');
            c.clearRect(0, 0, 280, 320);
            c.fillStyle = ink;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.font = font;
            c.fillText(glyph, 140, 130);
            c.font = '800 44px "Open Sans", sans-serif';
            c.fillText(label, 140, 258, 252);
            texture.needsUpdate = true;
        };
        draw();
        Promise.all([document.fonts.load(font, glyph), document.fonts.load('800 44px "Open Sans"')]).then(draw, draw);
        return mesh(new THREE.PlaneGeometry(1.4, 1.6), new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }), 0, 0, 0.15);
    }

    // ---------- Shapes, all roughly within a radius of 2. Each returns a list of parts ----------
    const shapes = {
        // Hero: thin rings with small satellites, framing the portrait
        orbit() {
            return [0, 1, 2].map((i) => {
                const ring = new THREE.Group(), r = 1.75 + i * 0.35;
                ring.add(mesh(new THREE.TorusGeometry(r, 0.016, 12, 160), i === 1 ? ivory : gold));
                ring.add(ball(0.09 - i * 0.012, i === 1 ? gold : ivory, v(Math.cos(i * 2.3) * r, Math.sin(i * 2.3) * r)));
                ring.rotation.set(1.15 - i * 0.2, (i - 1) * 0.45, 0);
                ring.userData.spin = 0.25 - i * 0.06;
                return ring;
            });
        },
        // Proof of impact: rising bars and a trend arrow
        bars() {
            const bars = [0.9, 1.5, 2.1, 2.8].map((h, i) =>
                mesh(slab(0.55, h, 0.45, 0.1), i === 3 ? gold : graphite, -1.45 + i * 0.95, -1.6 + h / 2));
            return [...bars,
                rod(v(-1.65, -0.1, 0.45), v(1.45, 1.85, 0.45), 0.06, ivory),
                rod(v(1.45, 1.85, 0.45), v(0.9, 1.8, 0.45), 0.06, ivory),
                rod(v(1.45, 1.85, 0.45), v(1.28, 1.32, 0.45), 0.06, ivory)];
        },
        // About: an iPhone
        phone() {
            const tiles = [0, 1, 2, 3].flatMap((row) => [0, 1, 2].map((col) =>
                mesh(slab(0.38, 0.38, 0.08, 0.1), (row + col) % 4 === 0 ? gold : ivory, -0.52 + col * 0.52, 0.95 - row * 0.55, 0.24)));
            return [
                mesh(slab(2.02, 3.92, 0.22, 0.36), gold, 0, 0, -0.04),
                mesh(slab(1.86, 3.76, 0.24, 0.3), graphite, 0, 0, 0.04),
                mesh(slab(0.6, 0.15, 0.05, 0.075), gold, 0, 1.62, 0.22),
                ...tiles,
                mesh(slab(0.7, 0.05, 0.05, 0.025), ivory, 0, -1.68, 0.22)
            ];
        },
        // Skills: stacked architecture layers
        layers() {
            return [graphite, ivory, gold].map((mat, i) => {
                const plate = new THREE.Group();
                const top = mesh(slab(2.5, 2.5, 0.16, 0.3), mat);
                top.rotation.x = -Math.PI / 2;
                plate.add(top);
                plate.rotation.y = Math.PI / 4;
                plate.position.y = (i - 1) * 0.95;
                const holder = new THREE.Group();
                holder.add(plate);
                holder.rotation.x = 0.45;
                return holder;
            });
        },
        // Expertise / code samples: the iOS toolkit as floating tiles
        stack() {
            const tiles = [
                { label: 'Swift', glyph: '\uf8e1', font: '400 118px "Font Awesome 5 Brands"', face: '#e9ae3b', ink: '#151412' },
                { label: 'SwiftUI', glyph: '\uf5fd', font: '900 104px "Font Awesome 5 Free"', face: '#f3efe6', ink: '#151412' },
                { label: 'UIKit', glyph: '\uf3cd', font: '900 116px "Font Awesome 5 Free"', face: '#34322e', ink: '#f3efe6' },
                { label: 'Objective-C', glyph: '[ ]', font: '800 104px "Open Sans", sans-serif', face: '#e9ae3b', ink: '#151412' }
            ];
            return tiles.map((tile, i) => {
                const holder = new THREE.Group();
                holder.add(mesh(slab(1.4, 1.6, 0.22, 0.3), material(tile.face, 0.35, 0.4)), face(tile));
                holder.position.set((i - 1.5) * 1.65, i % 2 ? -0.2 : 0.2, 0);
                holder.userData.bob = i * 1.4;
                return holder;
            });
        },
        // Projects: a home screen of app icons
        grid() {
            return Array.from({ length: 9 }, (_, i) =>
                mesh(slab(0.9, 0.9, 0.24, 0.24), [gold, graphite, ivory][(i + Math.floor(i / 3)) % 3],
                    (i % 3 - 1) * 1.2, (1 - Math.floor(i / 3)) * 1.2, i % 2 * 0.25));
        },
        // Testimonials: a network of people
        network() {
            const nodes = [v(0, 0.1, 0.4), v(-1.6, 1, 0), v(1.4, 1.4, -0.3), v(1.8, -0.5, 0.3), v(0.2, -1.7, -0.2), v(-1.7, -0.9, 0.2)];
            const links = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [3, 4], [5, 1]];
            return [
                ...nodes.map((p, i) => ball(i === 0 ? 0.42 : 0.26, i === 0 ? gold : i % 2 ? ivory : graphite, p)),
                ...links.map(([a, b]) => rod(nodes[a], nodes[b], 0.025, gold))
            ];
        },
        // Contact: paper plane
        plane() {
            const nose = v(1.9, 1.5, 0), tail = v(-0.35, -0.45, 0.25);
            const face = (a, b, c, mat) => {
                const geometry = new THREE.BufferGeometry().setFromPoints([a, b, c]);
                geometry.computeVertexNormals();
                return mesh(geometry, mat);
            };
            return [
                face(nose, v(-1.9, 0.2, -0.4), tail, ivory),
                face(nose, tail, v(0.3, -1.5, -0.4), gold),
                face(nose, tail, v(-0.25, -1.3, -0.3), graphite)
            ];
        }
    };

    const anchors = Array.from(document.querySelectorAll('[data-shape]')).map((el) => {
        const make = shapes[el.dataset.shape];
        if (!make) { throw new Error('Unknown 3D shape: ' + el.dataset.shape); }
        const group = new THREE.Group();
        const parts = make().map((part, i, all) => {
            const angle = i / all.length * Math.PI * 2;
            group.add(part);
            // Each part flies in from its own direction
            return { part, home: part.position.clone(), away: v(Math.cos(angle) * 2.4, Math.sin(angle) * 2.4, (i % 3 - 1) * 1.5) };
        });
        group.visible = false;
        scene.add(group);
        return { el, name: el.dataset.shape, group, parts, gather: 0 };
    });

    const resize = () => {
        const w = window.innerWidth, h = window.innerHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', resize);
    resize();

    let pointerX = 0, pointerY = 0;
    window.addEventListener('pointermove', (e) => {
        pointerX = e.clientX / window.innerWidth - 0.5;
        pointerY = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    // Where the shape belongs for an anchor, in screen pixels
    function place(anchor) {
        const rect = anchor.el.getBoundingClientRect();
        const w = window.innerWidth, h = window.innerHeight, wide = w >= 992;
        if (anchor.name === 'orbit') {
            const photo = (anchor.el.querySelector('.hero-visual') || anchor.el).getBoundingClientRect();
            return { x: photo.left + photo.width / 2, y: photo.top + photo.height / 2, size: photo.width * 1.15, rect };
        }
        // Beside the heading on wide screens, above it on narrow ones
        return wide
            ? { x: w * 0.74, y: rect.top + rect.height / 2, size: Math.min(250, w * 0.22), rect }
            : { x: w / 2, y: rect.top + 84, size: Math.min(150, w * (anchor.name === 'stack' ? 0.52 : 0.45)), rect };
    }

    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
        const delta = Math.min(clock.getDelta(), 0.1);
        const time = clock.elapsedTime;
        const w = window.innerWidth, h = window.innerHeight;
        const viewWidth = VIEW_HEIGHT * camera.aspect;

        for (const anchor of anchors) {
            const spot = place(anchor);
            const distance = Math.abs(spot.y - h / 2) / h;
            const target = 1 - THREE.MathUtils.smoothstep(distance, 0.45, 0.75);
            anchor.gather = THREE.MathUtils.damp(anchor.gather, target, 5, delta);
            const { group, parts, gather } = anchor;
            group.visible = gather > 0.01;
            if (!group.visible) { continue; }

            const size = spot.size / h * VIEW_HEIGHT / 4;
            group.position.set((spot.x / w - 0.5) * viewWidth, (0.5 - spot.y / h) * VIEW_HEIGHT + Math.sin(time * 1.2) * 0.06, 0);
            group.scale.setScalar(size * gather);
            const sway = anchor.name === 'stack' ? 0.3 : 1;
            group.rotation.set(pointerY * 0.3, (Math.sin(time * 0.5) * 0.45 + pointerX * 0.6) * sway + (1 - gather) * 2.5, 0);
            for (const { part, home, away } of parts) {
                part.position.copy(home).addScaledVector(away, (1 - gather) * (1 - gather));
                if (part.userData.bob !== undefined) {
                    part.position.y += Math.sin(time * 1.6 + part.userData.bob) * 0.16;
                    part.rotation.y = Math.sin(time * 0.9 + part.userData.bob) * 0.3;
                }
                if (part.userData.spin) { part.rotation.z += delta * part.userData.spin; }
            }
        }
        renderer.render(scene, camera);
    });

    // Cards tilt towards the mouse
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const cards = '.impact-card, .about-feature, .about-highlight, .sk-card, .tl-card, .ex-card, .testimonial-card, .cs-card, .contact-card, .contact-list li, .code-points li';
        document.querySelectorAll(cards).forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                // Large cards tilt less than small ones
                const max = Math.min(8, 2400 / r.width);
                card.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg) translateY(-4px)`;
            });
            card.addEventListener('mouseleave', () => { card.style.transform = ''; });
        });
    }
}
