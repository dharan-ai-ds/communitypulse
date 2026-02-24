uniform float uTime;
uniform vec2 uMouse;
varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n = mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
  return n;
}

void main() {
  vUv = uv;
  vec3 p = position;
  float liquid = noise(normal * 3.2 + uTime * 0.32) * 0.35;
  liquid += sin((position.y + position.x) * 4.0 + uTime * 1.8) * 0.05;
  p += normal * liquid;
  p.x += uMouse.x * 0.09;
  p.y += uMouse.y * 0.09;

  vec4 world = modelMatrix * vec4(p, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
