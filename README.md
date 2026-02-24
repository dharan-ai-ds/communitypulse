# Liquid Chrome 3D Portfolio

Production-style Three.js portfolio for **Dharaneeswaran .M** with:

- Liquid blob shader (vertex displacement + noise)
- HDR environment reflection
- Galaxy/starfield atmosphere
- Orbiting 3D project cards
- Glassmorphism UI
- Popup project details + GSAP camera transitions
- Cinematic post-processing: Bloom + DOF + Chromatic aberration

## File structure

```txt
.
├── index.html
├── main.js
├── style.css
├── shaders/
│   ├── blob.vert.glsl
│   └── blob.frag.glsl
└── textures/
```

## Run locally

Use any static server (needed for shader `fetch`):

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Customize photo

In `main.js`, replace `makePhotoTexture()` with an image texture:

```js
const photoTexture = new THREE.TextureLoader().load('./textures/profile.jpg');
blobMat.uniforms.uPhoto.value = photoTexture;
```

Add your photo in `textures/profile.jpg`.

## Customize projects

Update the `projectData` array in `main.js` with title, description, stack, and links.

## Deploy

- Push to GitHub
- Deploy with Vercel / Netlify as a static site
- Ensure all files are kept in root and `shaders/` path remains unchanged

