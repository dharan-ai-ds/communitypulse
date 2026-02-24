uniform float uTime;
uniform sampler2D uPhoto;
uniform vec3 uCamPos;
varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCamPos - vWorldPos);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

  vec2 uv = vUv + sin(vUv.yx * 14.0 + uTime * 0.5) * 0.01;
  vec3 portrait = texture2D(uPhoto, uv).rgb;

  vec3 chrome = vec3(0.74, 0.8, 0.93);
  vec3 galaxy = vec3(0.11, 0.2, 0.44) + 0.2 * sin(vec3(0.8, 1.4, 2.2) * (uTime * 0.4 + vWorldPos.y * 1.7));
  vec3 col = mix(portrait, mix(chrome, galaxy, 0.45), 0.58);
  col += fresnel * vec3(0.9, 0.95, 1.0);
  col += pow(max(dot(N, normalize(vec3(0.2, 0.9, 0.3))), 0.0), 80.0) * vec3(1.0);

  gl_FragColor = vec4(col, 1.0);
}
