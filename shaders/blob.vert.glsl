uniform float uTime;
uniform vec2 uMouse;
varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
float noise(vec3 x){
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f*f*(3.0-2.0*f);
  float n = mix(mix(mix(hash(i+vec3(0,0,0)), hash(i+vec3(1,0,0)), f.x),
                    mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
                mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x),
                    mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
  return n;
}

void main() {
  vUv = uv;
  vec3 p = position;
  float n = noise(normal * 2.6 + uTime * 0.35) * 0.42;
  float pulse = sin(uTime * 1.7 + position.y * 3.0) * 0.06;
  vec2 mouseInfluence = uMouse * 0.08;
  p += normal * (n + pulse);
  p.x += mouseInfluence.x * (0.5 + uv.y);
  p.y += mouseInfluence.y * (0.5 + uv.x);

  vec4 world = modelMatrix * vec4(p, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
