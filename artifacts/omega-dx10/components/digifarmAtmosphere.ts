import {
  BoxGeometry, DataTexture, FloatType, Group, MathUtils, Mesh, PlaneGeometry,
  RedFormat, RepeatWrapping, ShaderMaterial, Vector3,
} from 'three';
import type { Camera, Object3D } from 'three';

type Weather = 'clear' | 'rain' | 'snow';
const TWO_PI = Math.PI * 2;
const WATER_Y = -0.205;
const COAST_SAMPLES = 128;

const cloudVertex = `
varying vec3 localPoint;
void main() {
  localPoint = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const cloudFragment = `
uniform vec3 eye;
uniform float form, opacity, storm, daylight;
varying vec3 localPoint;
float puff(vec3 p, vec3 c, vec3 radius) {
  vec3 q = (p - c) / radius;
  return 1.0 - smoothstep(0.20, 1.0, dot(q, q));
}
void main() {
  vec3 ray = normalize(localPoint - eye);
  vec3 inverseRay = sign(ray) / max(abs(ray), vec3(0.0001));
  vec3 a = (-vec3(0.5) - eye) * inverseRay;
  vec3 b = ( vec3(0.5) - eye) * inverseRay;
  vec3 lo = min(a, b), hi = max(a, b);
  float start = max(0.0, max(lo.x, max(lo.y, lo.z)));
  float end = min(hi.x, min(hi.y, hi.z));
  if (end <= start) discard;
  float stepSize = (end - start) / 14.0;
  vec4 result = vec4(0.0);
  for (int i = 0; i < 14; i++) {
    vec3 p = eye + ray * (start + (float(i) + 0.5) * stepSize);
    float crown = sin(form * 1.7) * 0.085;
    float d = puff(p, vec3(-0.08, 0.02, 0.02), vec3(0.36, 0.32, 0.33));
    d = max(d, puff(p, vec3(-0.24, -0.09, -0.06), vec3(0.22, 0.22, 0.25)));
    d = max(d, puff(p, vec3(0.22, -0.06, 0.04), vec3(0.24, 0.24, 0.29)));
    d = max(d, puff(p, vec3(crown, 0.14 + crown, -0.09), vec3(0.235, 0.35, 0.29)));
    d = max(d, puff(p, vec3(0.09, -0.12, 0.17), vec3(0.30, 0.19, 0.26)));
    d = max(d, puff(p, vec3(0.15, 0.06, -0.22), vec3(0.25, 0.23, 0.24)));
    float wisps = 0.83 + 0.17 * sin(31.0*p.x + form) * sin(24.0*p.y) * sin(27.0*p.z);
    float weight = (1.0 - exp(-max(0.0, d * wisps - 0.045) * stepSize * 5.1)) * (1.0 - result.a);
    float lit = smoothstep(-0.26, 0.32, p.y - p.x * 0.24);
    vec3 lightColor = mix(vec3(0.51, 0.59, 0.73), vec3(1.0, 0.97, 0.94), lit);
    vec3 rainColor = mix(vec3(0.18, 0.23, 0.30), vec3(0.62, 0.69, 0.76), lit);
    result.rgb += mix(lightColor, rainColor, storm) * weight;
    result.a += weight;
  }
  if (result.a < 0.008) discard;
  vec3 tint = mix(vec3(0.48, 0.57, 0.76), vec3(1.0), daylight);
  gl_FragColor = vec4(result.rgb / result.a * tint, result.a * opacity);
}`;

const sunVertex = `
varying vec2 discUv;
void main() {
  discUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const sunFragment = `
varying vec2 discUv;
void main() {
  float r = length(discUv - vec2(.5)) * 2.0;
  float glow = (1.0 - smoothstep(.43, 1.0, r)) * .8;
  float disc = 1.0 - smoothstep(.43, .59, r);
  gl_FragColor = vec4(mix(vec3(1.0,.79,.51),vec3(1.0,.93,.70),disc), max(glow,disc));
}`;

const waterVertex = `
varying vec3 worldPoint;
void main() {
  worldPoint = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const waterFragment = `
uniform sampler2D coastline;
uniform float time, storm, daylight, sunshine, season;
uniform vec3 sunDirection;
varying vec3 worldPoint;
void main() {
  vec2 p = worldPoint.xz;
  float angle = atan(p.y, p.x);
  float cell = fract(angle / 6.2831853 + 1.0) * 128.0 - .5;
  float a = floor(cell);
  float shore = mix(
    texture2D(coastline, vec2((a + .5)/128.0, .5)).r,
    texture2D(coastline, vec2((a + 1.5)/128.0, .5)).r,
    smoothstep(0.0, 1.0, fract(cell))
  );
  float r = length(p);
  float edge = r - shore;
  float shallow = exp(-max(edge, 0.0) * 11.0);
  float w1 = sin(p.x*42.0 + p.y*28.0 - time*1.35);
  float w2 = sin(-p.x*66.0 + p.y*41.0 + time*1.08);
  float w3 = sin(p.x*101.0 - p.y*74.0 - time*1.65);
  float ripple = w1*.50 + w2*.32 + w3*.18;
  vec3 color = mix(vec3(0.13, 0.35, 0.49), vec3(0.30, 0.71, 0.66), shallow);
  if (season > 2.5) color = mix(color, vec3(.22,.43,.61) + shallow * vec3(.21,.24,.25), .62);
  color = mix(color, vec3(0.19, 0.31, 0.39) + shallow * vec3(0.12, 0.21, 0.17), storm * .76);
  color += ripple * (0.019 + storm * .016) / (1.0 + r * .25);
  float foamBand = exp(-abs(edge - 0.018 - sin(time*.9+angle*13.0)*.009) * 53.0);
  float foam = foamBand * (0.30 + .30 * smoothstep(-.2,.85,w1+w2));
  color = mix(color, vec3(0.79, 0.94, 0.90), foam * smoothstep(-.033,.008,edge) * (0.48 + daylight*.52));
  vec3 V = normalize(cameraPosition - worldPoint);
  vec3 normal = normalize(vec3(ripple * .034, 1.0, w2*.045 + w3*.02));
  vec3 light = sunDirection;
  float sheen = pow(max(dot(reflect(-light, normal), V),0.0),38.0);
  float glints = pow(max(ripple,0.0),3.0) * exp(-abs(p.x-p.y*.48-.48)*3.0);
  color += vec3(1.0,.70,.33) * (sheen*.35 + glints*.21) * sunshine;
  color *= mix(vec3(.45,.57,.77),vec3(1.0),daylight);
  gl_FragColor = vec4(color, 1.0 - smoothstep(5.0,9.0,r));
}`;

type Segment = [Vector3, Vector3];

function coastSegments(terrain: Object3D) {
  const segments: Segment[] = [];
  const vertices = [new Vector3(), new Vector3(), new Vector3()];
  terrain.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    const positions = mesh.geometry.getAttribute('position');
    if (!positions) return;
    const indices = mesh.geometry.index;
    for (let offset = 0; offset + 2 < (indices?.count ?? positions.count); offset += 3) {
      for (let k = 0; k < 3; k++) {
        const id = indices?.getX(offset + k) ?? offset + k;
        vertices[k].fromBufferAttribute(positions, id).applyMatrix4(mesh.matrixWorld);
      }
      const crossings: Vector3[] = [];
      for (let k = 0; k < 3; k++) {
        const a = vertices[k], b = vertices[(k + 1) % 3];
        if ((a.y < WATER_Y) === (b.y < WATER_Y)) continue;
        crossings.push(a.clone().lerp(b, (WATER_Y - a.y) / (b.y - a.y)));
      }
      if (crossings.length === 2) segments.push([crossings[0], crossings[1]]);
    }
  });
  return segments;
}

export function createFarmAtmosphere(parent: Group) {
  const geometry = new BoxGeometry(1, 1, 1);
  const direction = new Vector3();
  const sun = new Mesh(new PlaneGeometry(2.25, 2.25), new ShaderMaterial({
    vertexShader: sunVertex, fragmentShader: sunFragment, transparent: true, depthWrite: false,
  }));
  sun.name = 'Farm Sun';
  sun.renderOrder = -2;
  parent.add(sun);
  const sizes = [1.36,.85,1.04,1.54,.97,1.20,1.45,.82,1.10,1.58,.94,1.25,1.43,.87,1.23,1.31,1.48,1.1];
  const clouds = sizes.map((size, index) => {
    const material = new ShaderMaterial({
      vertexShader: cloudVertex, fragmentShader: cloudFragment, transparent: true, depthWrite: false,
      uniforms: { eye: { value: new Vector3() }, form: { value: index % 6 }, opacity: { value: 0 }, storm: { value: 0 }, daylight: { value: 1 } },
    });
    const mesh = new Mesh(geometry, material);
    mesh.rotation.y = (index % 6) * .43;
    mesh.renderOrder = 1;
    parent.add(mesh);
    return { mesh, material, size, index };
  });
  const coast = new Float32Array(COAST_SAMPLES);
  coast.fill(.62);
  const coastline = new DataTexture(coast, COAST_SAMPLES, 1, RedFormat, FloatType);
  // Hardware without float-linear filtering can still sample this small table consistently.
  coastline.wrapS = RepeatWrapping;
  coastline.needsUpdate = true;
  const water = new Mesh(new PlaneGeometry(19, 19), new ShaderMaterial({
    vertexShader: waterVertex, fragmentShader: waterFragment, transparent: true, depthWrite: true,
    uniforms: { coastline: { value: coastline }, time: { value: 0 }, storm: { value: 0 }, daylight: { value: 1 }, sunshine: { value: 1 }, season: { value: 1 }, sunDirection: { value: direction } },
  }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER_Y;
  water.visible = false;
  water.renderOrder = -1;
  parent.add(water);

  return {
    setTerrain(island: Group) {
      island.updateMatrixWorld(true);
      const ground = island.children[0] ?? island;
      const segments = coastSegments(ground);
      for (let i = 0; i < COAST_SAMPLES; i++) {
        const angle = TWO_PI * (i + 0.5) / COAST_SAMPLES;
        const x = Math.cos(angle), z = Math.sin(angle);
        let farthest = 0;
        for (const [a, b] of segments) {
          const dx = b.x - a.x, dz = b.z - a.z;
          const cross = x * dz - z * dx;
          if (Math.abs(cross) < 1e-6) continue;
          const side = (a.x * z - a.z * x) / cross;
          if (side < 0 || side > 1) continue;
          farthest = Math.max(farthest, (a.x * dz - a.z * dx) / cross);
        }
        coast[i] = farthest || .62;
      }
      coastline.needsUpdate = true;
      water.visible = true;
    },
    update(time: number, hour: number, weather: Weather, season: number, fade: number, camera: Camera) {
      const storm = weather === 'rain' ? 1 : weather === 'snow' ? .23 : 0;
      const night = hour < 5 || hour >= 20;
      const progress = MathUtils.clamp((hour - 5) / 15, 0, 1);
      const altitude = MathUtils.degToRad(2 + Math.sin(progress * Math.PI) * 53);
      const azimuth = progress * Math.PI;
      direction.set(-Math.cos(azimuth) * Math.cos(altitude), Math.sin(altitude), -Math.sin(azimuth) * Math.cos(altitude));
      sun.visible = !night && storm < .5;
      sun.position.copy(direction).multiplyScalar(12.5);
      sun.quaternion.copy(camera.quaternion);
      water.material.uniforms.season.value = season;
      const daylight = MathUtils.clamp(Math.min((hour - 4.6) / 2, (20.3 - hour) / 2), .15, 1);
      const count = Math.min(sizes.length, (night ? 8 : hour < 12 ? 14 : 16) + (storm > .5 ? 2 : 0));
      water.material.uniforms.time.value = time;
      water.material.uniforms.storm.value = storm;
      water.material.uniforms.daylight.value = daylight;
      water.material.uniforms.sunshine.value = night || storm > .5 ? 0 : daylight;
      for (const { mesh, material, size, index } of clouds) {
        mesh.visible = index < count && fade > .012;
        if (!mesh.visible) continue;
        const outer = index % 2 === 0;
        const angle = index * TWO_PI / sizes.length + time * TWO_PI / 170 * (outer ? 1 : .83);
        const radius = outer ? .92 : .58;
        mesh.position.set(Math.cos(angle) * radius, .46 + (index % 5) * .045, Math.sin(angle) * radius * 1.08);
        mesh.scale.set(.35 * size * (1 + storm*.28), .17 * size * (1 + storm*.40), .26 * size * (1 + storm*.26));
        material.uniforms.eye.value.copy(camera.position);
        mesh.worldToLocal(material.uniforms.eye.value);
        material.uniforms.storm.value = storm;
        material.uniforms.daylight.value = daylight;
        material.uniforms.opacity.value = fade * (night ? .43 : .77);
      }
    },
    dispose() {
      for (const { mesh, material } of clouds) { parent.remove(mesh); material.dispose(); }
      geometry.dispose();
      parent.remove(water);
      water.geometry.dispose();
      water.material.dispose();
      coastline.dispose();
      parent.remove(sun);
      sun.geometry.dispose();
      sun.material.dispose();
    },
  };
}
