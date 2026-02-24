uniform float uTime;
uniform sampler2D uPhoto;
uniform vec3 uCamPos;
varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCamPos - vWorldPos);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

  vec3 baseMetal = vec3(0.74, 0.79, 0.88);
  vec3 galaxyTint = vec3(0.28, 0.36, 0.62) + 0.18 * sin(vec3(1.0, 2.0, 3.0) * (uTime * 0.4 + vWorldPos.y));
  vec3 photo = texture2D(uPhoto, vUv + sin(vUv.yx * 12.0 + uTime * 0.5) * 0.008).rgb;

  vec3 reflected = mix(baseMetal, galaxyTint, fresnel * 0.8);
  vec3 color = mix(photo * 1.06, reflected, 0.68);
  color += fresnel * vec3(0.75, 0.82, 1.0);

  gl_FragColor = vec4(color, 1.0);
}
