/**
 * DevHunt — 3D Global Opportunity Radar
 * Multi-layered WebGL gyroscope, wireframe polyhedron, pulsing beacon nodes & theme reactivity
 */

(function initOpportunityRadar() {
  const container = document.getElementById('three-container');
  const canvas = document.getElementById('canvas3d');
  if (!container || !canvas || typeof THREE === 'undefined') return;

  const width = container.clientWidth || 480;
  const height = container.clientHeight || 480;

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 1000);
  camera.position.z = 5.4;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true
    });
  } catch (e) {
    console.warn("WebGL not supported:", e);
    return;
  }

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const group = new THREE.Group();
  scene.add(group);

  // Palettes for Light (Warm Linen / Espresso / Caramel) and Dark (Espresso / Gold / Emerald)
  const PALETTES = {
    light: {
      outerWire: 0xa87950,
      innerCore: 0x2e241c,
      ringPrimary: 0x2a7e58,
      ringSecondary: 0xc29368,
      particles: 0x8c7d6f,
      beacons: 0x2a7e58
    },
    dark: {
      outerWire: 0xd4a373,
      innerCore: 0xf4e3cf,
      ringPrimary: 0x4ade80,
      ringSecondary: 0xa87950,
      particles: 0xe6ccb2,
      beacons: 0x4ade80
    }
  };

  const initialTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const pal = PALETTES[initialTheme];

  // 1. Geodesic Wireframe Globe
  const sphereGeometry = new THREE.IcosahedronGeometry(1.55, 2);
  const sphereMaterial = new THREE.MeshBasicMaterial({
    color: pal.outerWire,
    wireframe: true,
    transparent: true,
    opacity: 0.42
  });
  const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
  group.add(sphere);

  // 2. Inner Geometric Core
  const coreGeometry = new THREE.OctahedronGeometry(0.68, 0);
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: pal.innerCore,
    wireframe: true,
    transparent: true,
    opacity: 0.65
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  group.add(core);

  // 3. Solid Glowing Nucleus
  const nucleusGeo = new THREE.SphereGeometry(0.28, 24, 24);
  const nucleusMat = new THREE.MeshBasicMaterial({
    color: pal.ringPrimary,
    transparent: true,
    opacity: 0.85
  });
  const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
  group.add(nucleus);

  // 4. Dual Orbital Gyroscope Rings
  const ring1Geo = new THREE.TorusGeometry(2.05, 0.016, 12, 96);
  const ring1Mat = new THREE.MeshBasicMaterial({
    color: pal.ringPrimary,
    transparent: true,
    opacity: 0.6
  });
  const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1.rotation.x = Math.PI / 3;
  ring1.rotation.y = Math.PI / 6;
  group.add(ring1);

  const ring2Geo = new THREE.TorusGeometry(2.35, 0.012, 12, 96);
  const ring2Mat = new THREE.MeshBasicMaterial({
    color: pal.ringSecondary,
    transparent: true,
    opacity: 0.45
  });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.x = -Math.PI / 4;
  ring2.rotation.z = Math.PI / 5;
  group.add(ring2);

  // 5. Beacon Nodes on Sphere Surface
  const beaconsGroup = new THREE.Group();
  const beaconMat = new THREE.MeshBasicMaterial({
    color: pal.beacons,
    transparent: true,
    opacity: 0.95
  });
  const beaconGeo = new THREE.SphereGeometry(0.055, 12, 12);
  const beaconMeshes = [];

  for (let i = 0; i < 14; i++) {
    const phi = Math.acos(-1 + (2 * i) / 14);
    const theta = Math.sqrt(14 * Math.PI) * phi;
    const r = 1.56;
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.set(
      r * Math.cos(theta) * Math.sin(phi),
      r * Math.sin(theta) * Math.sin(phi),
      r * Math.cos(phi)
    );
    beacon.userData = { phase: i * 0.55 };
    beaconsGroup.add(beacon);
    beaconMeshes.push(beacon);
  }
  group.add(beaconsGroup);

  // 6. Orbiting Particle Cloud
  const particleGeometry = new THREE.BufferGeometry();
  const particleCount = 110;
  const posArray = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    const r = 2.1 + Math.random() * 1.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    posArray[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    posArray[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    posArray[i * 3 + 2] = r * Math.cos(phi);
  }

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const particleMaterial = new THREE.PointsMaterial({
    size: 0.042,
    color: pal.particles,
    transparent: true,
    opacity: 0.75
  });
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  group.add(particles);

  // Expose live theme switcher
  window.setRadarTheme = function(themeName) {
    const next = PALETTES[themeName === 'dark' ? 'dark' : 'light'];
    sphereMaterial.color.setHex(next.outerWire);
    coreMaterial.color.setHex(next.innerCore);
    nucleusMat.color.setHex(next.ringPrimary);
    ring1Mat.color.setHex(next.ringPrimary);
    ring2Mat.color.setHex(next.ringSecondary);
    beaconMat.color.setHex(next.beacons);
    particleMaterial.color.setHex(next.particles);
  };

  // Pointer & Hover Reactivity
  let mouseX = 0;
  let mouseY = 0;
  let isHovering = false;

  document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
  });

  container.addEventListener('mouseenter', () => { isHovering = true; });
  container.addEventListener('mouseleave', () => { isHovering = false; });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const speedBoost = isHovering ? 2.1 : 1.0;

    sphere.rotation.x += 0.0025 * speedBoost;
    sphere.rotation.y += 0.004 * speedBoost;

    beaconsGroup.rotation.copy(sphere.rotation);

    core.rotation.x -= 0.005 * speedBoost;
    core.rotation.y -= 0.006 * speedBoost;

    ring1.rotation.z += 0.0045 * speedBoost;
    ring2.rotation.y -= 0.0038 * speedBoost;

    particles.rotation.y += 0.0018 * speedBoost;

    // Breathing pulse on nucleus & beacons
    const pulse = 1 + Math.sin(elapsed * 2.6) * 0.14;
    nucleus.scale.set(pulse, pulse, pulse);

    beaconMeshes.forEach((b) => {
      const s = 0.85 + Math.sin(elapsed * 3.2 + b.userData.phase) * 0.35;
      b.scale.set(s, s, s);
    });

    // Smooth cursor parallax
    group.rotation.x += (mouseY * 0.45 - group.rotation.x) * 0.05;
    group.rotation.y += (mouseX * 0.45 - group.rotation.y) * 0.05;

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    const newWidth = container.clientWidth || 480;
    const newHeight = container.clientHeight || 480;
    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(newWidth, newHeight);
  });
})();
