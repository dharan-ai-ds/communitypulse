import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { RGBELoader } from 'https://unpkg.com/three@0.160.0/examples/jsm/loaders/RGBELoader.js';
import { EffectComposer } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/BokehPass.js';
import { ShaderPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/ShaderPass.js';
import { GammaCorrectionShader } from 'https://unpkg.com/three@0.160.0/examples/jsm/shaders/GammaCorrectionShader.js';
import gsap from 'https://cdn.skypack.dev/gsap@3.12.5';

const canvas = document.getElementById('scene');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x070914, 0.05);

const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 0, 7.5);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.95, 0.6, 0.22));
composer.addPass(new BokehPass(scene, camera, { focus: 7.5, aperture: 0.00016, maxblur: 0.01 }));
const chromaticShader = {
  uniforms: { tDiffuse: { value: null }, amount: { value: 0.0018 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float amount; varying vec2 vUv;
  void main(){
    vec2 dir = vec2(vUv - 0.5) * amount;
    float r = texture2D(tDiffuse, vUv + dir).r;
    float g = texture2D(tDiffuse, vUv).g;
    float b = texture2D(tDiffuse, vUv - dir).b;
    gl_FragColor = vec4(r,g,b,1.0);
  }`
};
composer.addPass(new ShaderPass(chromaticShader));
composer.addPass(new ShaderPass(GammaCorrectionShader));

const ambient = new THREE.AmbientLight(0x7890ff, 0.55);
const key = new THREE.DirectionalLight(0xdde8ff, 1.3);
key.position.set(3, 5, 4);
scene.add(ambient, key);

new RGBELoader().load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/venice_sunset_1k.hdr', (hdr) => {
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = hdr;
});

const starGeo = new THREE.BufferGeometry();
const count = 1500;
const positions = new Float32Array(count * 3);
for (let i = 0; i < count; i++) {
  const i3 = i * 3;
  positions[i3] = (Math.random() - 0.5) * 80;
  positions[i3 + 1] = (Math.random() - 0.5) * 50;
  positions[i3 + 2] = (Math.random() - 0.5) * 80;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.08, color: 0xaac2ff, transparent: true, opacity: 0.8 }));
scene.add(stars);

const [blobVert, blobFrag] = await Promise.all([
  fetch('./shaders/blob.vert.glsl').then((r) => r.text()),
  fetch('./shaders/blob.frag.glsl').then((r) => r.text())
]);

const makePhotoTexture = () => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, c.width, c.height);
  g.addColorStop(0, '#ced7ee');
  g.addColorStop(1, '#364c7c');
  x.fillStyle = g;
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#ffffff';
  x.font = '700 120px Outfit';
  x.fillText('Dharaneeswaran .M', 80, 170);
  x.font = '600 72px Outfit';
  x.fillText('Replace with your photo in main.js', 80, 280);
  return new THREE.CanvasTexture(c);
};

const blobMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2() },
    uPhoto: { value: makePhotoTexture() },
    uCamPos: { value: camera.position }
  },
  vertexShader: blobVert,
  fragmentShader: blobFrag
});
const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 64), blobMat);
scene.add(blob);

const projectData = [
  { title: 'CommunityPulse', description: 'AI-powered civic issue analytics platform with map tracking and Firebase.', tech: 'React, Firebase, ML, Vercel', link: '#' },
  { title: 'AI Farmers Market Access', description: 'Voice-enabled platform connecting farmers with buyers and secure payments.', tech: 'ML, Firebase, Full-stack, UPI', link: '#' },
  { title: 'Nexus Connect', description: 'Alumni networking platform with AI persona chat and smart recommendations.', tech: 'MERN, AI, Cloud', link: '#' }
];

const cards = [];
const cardGroup = new THREE.Group();
scene.add(cardGroup);

const cardTex = (title, tech) => {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 640;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, '#132140'); grad.addColorStop(1, '#35548d');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = 'rgba(191,219,255,.5)'; ctx.lineWidth = 6; ctx.strokeRect(12, 12, c.width - 24, c.height - 24);
  ctx.fillStyle = '#fff'; ctx.font = '700 82px Outfit'; ctx.fillText(title, 60, 150);
  ctx.font = '500 42px Outfit'; ctx.fillText(tech, 60, 240);
  return new THREE.CanvasTexture(c);
};

projectData.forEach((p, i) => {
  const angle = (i / projectData.length) * Math.PI * 2;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 1.1),
    new THREE.MeshStandardMaterial({ map: cardTex(p.title, p.tech), emissive: '#5d8dff', emissiveIntensity: 0.12 })
  );
  m.position.set(Math.cos(angle) * 4.1, Math.sin(angle * 2.0) * 0.65, Math.sin(angle) * 4.1);
  m.userData = p;
  cardGroup.add(m);
  cards.push(m);
});

const mouse = new THREE.Vector2();
addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  blobMat.uniforms.uMouse.value.set(mouse.x, mouse.y);
});

const popup = document.getElementById('project-popup');
const popupTitle = document.getElementById('popup-title');
const popupDescription = document.getElementById('popup-description');
const popupTech = document.getElementById('popup-tech');
const popupLink = document.getElementById('popup-link');

const raycaster = new THREE.Raycaster();
addEventListener('click', () => {
  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObjects(cards)[0];
  if (!hit) return;
  const p = hit.object.userData;
  popupTitle.textContent = p.title;
  popupDescription.textContent = p.description;
  popupTech.textContent = `Stack: ${p.tech}`;
  popupLink.href = p.link;
  popup.classList.remove('hidden');
  gsap.to(camera.position, { duration: 1.15, x: hit.object.position.x * 0.65, y: hit.object.position.y * 0.5, z: 3.4, ease: 'power3.out' });
});

document.getElementById('close-popup').addEventListener('click', () => {
  popup.classList.add('hidden');
  gsap.to(camera.position, { duration: 1.15, x: 0, y: 0, z: 7.5, ease: 'power3.out' });
});

const targetCam = new THREE.Vector3();
const clock = new THREE.Clock();

function animate() {
  const t = clock.getElapsedTime();
  blobMat.uniforms.uTime.value = t;

  blob.rotation.y += 0.0032;
  blob.rotation.x = Math.sin(t * 0.4) * 0.16;
  blob.position.y = Math.sin(t * 1.2) * 0.15;

  stars.rotation.y += 0.0005;
  cardGroup.rotation.y += 0.0032;
  cards.forEach((c, i) => {
    c.lookAt(camera.position);
    c.position.y = Math.sin(t + i) * 0.4;
    c.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.02);
  });

  targetCam.set(mouse.x * 0.35, mouse.y * 0.24, camera.position.z);
  camera.position.x += (targetCam.x - camera.position.x) * 0.03;
  camera.position.y += (targetCam.y - camera.position.y) * 0.03;
  camera.lookAt(0, 0, 0);

  composer.render();
  requestAnimationFrame(animate);
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});
