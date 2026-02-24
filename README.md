# Liquid Galaxy Portfolio (Reference-Matched)

This build redesigns the portfolio to match the requested visual direction:

- top-left cinematic nav
- deep galaxy environment
- center liquid chrome portrait/blob object
- floating left/right glass project panels
- premium glow, blur, and post-processing

## Tech

- Three.js + GLSL custom shaders
- GSAP camera transitions
- EffectComposer pipeline (Bloom + DOF + Chromatic Aberration)

## Run

```bash
python3 -m http.server 4173
```

Open: `http://localhost:4173`

## Customize

- Replace center portrait texture in `main.js` (`makeHeadTexture()`) with your real photo texture.
- Edit project card text in `index.html` and popup data in `main.js`.

## Files

```txt
index.html
style.css
main.js
shaders/blob.vert.glsl
shaders/blob.frag.glsl
```
