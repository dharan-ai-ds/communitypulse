import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { RGBELoader } from 'https://unpkg.com/three@0.160.0/examples/jsm/loaders/RGBELoader.js';
import { EffectComposer } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/BokehPass.js';
import { ShaderPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/ShaderPass.js';
import { GammaCorrectionShader } from 'https://unpkg.com/three@0.160.0/examples/jsm/shaders/GammaCorrectionShader.js';
import gsap from 'https://cdn.skypack.dev/gsap@3.12.5';

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030817, 0.032);

const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 0.1, 6.8);

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('scene'), antialias: true, alpha: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 1.1, 0.75, 0.2));
composer.addPass(new BokehPass(scene, camera, { focus: 6.8, aperture: 0.00015, maxblur: 0.012 }));
composer.addPass(new ShaderPass({
  uniforms: { tDiffuse: { value: null }, amount: { value: 0.002 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float amount; varying vec2 vUv;
  void main(){ vec2 o=(vUv-.5)*amount; gl_FragColor=vec4(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b,1.); }`
}));
composer.addPass(new ShaderPass(GammaCorrectionShader));

new RGBELoader().load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/starmap_2020_1k.hdr', (hdr) => {
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = hdr;
  scene.background = hdr;
});

scene.add(new THREE.AmbientLight(0x92a9ff, 0.55));
const rim = new THREE.DirectionalLight(0xd9e6ff, 1.6);
rim.position.set(4, 5, 4);
scene.add(rim);
const fill = new THREE.PointLight(0x8bb5ff, 1.6, 25);
fill.position.set(-4, -1, 2);
scene.add(fill);

const starGeo = new THREE.BufferGeometry();
const starCount = 2200;
const pos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const i3 = i * 3;
  pos[i3] = (Math.random() - 0.5) * 120;
  pos[i3 + 1] = (Math.random() - 0.5) * 80;
  pos[i3 + 2] = (Math.random() - 0.5) * 120;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.09, color: 0xc6d8ff, transparent: true, opacity: 0.78 }));
scene.add(stars);

const [blobVert, blobFrag] = await Promise.all([
  fetch('./shaders/blob.vert.glsl').then((r) => r.text()),
  fetch('./shaders/blob.frag.glsl').then((r) => r.text())
]);

function makeHeadTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(512, 360, 120, 512, 512, 560);
  grad.addColorStop(0, '#f4f8ff');
  grad.addColorStop(1, '#395c99');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(255,255,255,.82)';
  ctx.beginPath();
  ctx.ellipse(520, 410, 230, 260, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(24,34,60,.5)';
  ctx.fillRect(398, 360, 78, 24);
  ctx.fillRect(536, 360, 78, 24);
  ctx.fillRect(472, 366, 68, 8);
  ctx.fillStyle = '#11213f';
  ctx.font = '700 62px Outfit';
  ctx.fillText('Dharaneeswaran .M', 220, 815);
  return new THREE.CanvasTexture(c);
}

const liquidMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2() },
    uPhoto: { value: makeHeadTexture() },
    uCamPos: { value: camera.position }
  },
  vertexShader: blobVert,
  fragmentShader: blobFrag
});

const core = new THREE.Mesh(new THREE.SphereGeometry(1.2, 160, 160), liquidMat);
scene.add(core);

const shell = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.65, 0.44, 340, 36, 2, 3),
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b7cbff'),
    metalness: 1,
    roughness: 0.02,
    envMapIntensity: 3.2,
    transparent: true,
    opacity: 0.9,
    clearcoat: 1,
    clearcoatRoughness: 0
  })
);
shell.scale.set(1.01, 1.23, 1.05);
scene.add(shell);

const mouse = new THREE.Vector2();
addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  liquidMat.uniforms.uMouse.value.copy(mouse);
});

const projects = {
  communitypulse: {
    title: 'CommunityPulse',
    description: 'Civic issue analytics platform with AI summaries, smart maps, and realtime incident reporting.',
    tech: 'React • Firebase • ML • Vercel'
  },
  nexus: {
    title: 'Nexus Connect',
    description: 'AI alumni networking with persona chat, interview practice, and intelligent job tools.',
    tech: 'MERN • AI • Cloud'
  }
};

const popup = document.getElementById('project-popup');
document.querySelectorAll('.project-panel').forEach((el) => {
  el.addEventListener('click', () => {
    const data = projects[el.dataset.project];
    document.getElementById('popup-title').textContent = data.title;
    document.getElementById('popup-description').textContent = data.description;
    document.getElementById('popup-tech').textContent = `Stack: ${data.tech}`;
    popup.classList.remove('hidden');
    gsap.to(camera.position, { duration: 1.2, x: el.classList.contains('left') ? -1.5 : 1.5, y: 0.3, z: 5.1, ease: 'power3.out' });
  });
});
document.getElementById('close-popup').addEventListener('click', () => {
  popup.classList.add('hidden');
  gsap.to(camera.position, { duration: 1.2, x: 0, y: 0.1, z: 6.8, ease: 'power3.out' });
});

const clock = new THREE.Clock();
const target = new THREE.Vector3();
function tick() {
  const t = clock.getElapsedTime();
  liquidMat.uniforms.uTime.value = t;

  core.rotation.y += 0.003;
  core.position.y = Math.sin(t * 1.1) * 0.12;

  shell.rotation.x = t * 0.22;
  shell.rotation.y = t * 0.16;
  shell.position.y = core.position.y;

  stars.rotation.y += 0.0004;
  stars.rotation.x = Math.sin(t * 0.1) * 0.05;

  target.set(mouse.x * 0.35, mouse.y * 0.24 + 0.1, camera.position.z);
  camera.position.x += (target.x - camera.position.x) * 0.03;
  camera.position.y += (target.y - camera.position.y) * 0.03;
  camera.lookAt(0, 0.1, 0);

  composer.render();
  requestAnimationFrame(tick);
}
tick();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});
