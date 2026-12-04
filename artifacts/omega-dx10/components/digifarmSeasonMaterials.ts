import type { Group, Mesh, MeshStandardMaterial } from 'three';

const seasonVarying = 'varying vec3 farmWorldPosition;';
const seasonalColor = `
float farmHash(vec2 v) {
  return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453);
}
vec3 farmSeasonColor(vec3 base) {
  vec2 p = farmWorldPosition.xz;
  float grass = smoothstep(0.025, 0.12, base.g - base.b) * smoothstep(-0.03, 0.08, base.g - base.r);
#ifndef FARM_PLANT
  if (farmSeason > 2.5) {
    float frost = smoothstep(-0.33, 0.65, sin(p.x * 21.0) * cos(p.y * 18.0) + sin(p.y * 41.0 + p.x * 28.0) * .24);
    float snow = (.57 + .34 * frost) * grass;
    return mix(base, vec3(.81, .90, .98), snow);
  }
  if (farmSeason > 1.5) {
    float leafTone = .5 + .5 * sin(p.x * 12.0 + cos(p.y * 8.0) * 2.4);
    vec3 autumn = mix(vec3(.57,.26,.047), vec3(.75,.54,.13), leafTone);
    return mix(base, autumn * (.72 + base.g*.49), grass * .82);
  }
  if (farmSeason > .5) return mix(base, base * vec3(1.0, 1.13, .82), grass * .64);
  vec3 spring = mix(base, base * vec3(.86, 1.16, 1.04), grass);
  vec2 tile = p * 56.0;
  float seed = farmHash(floor(tile));
  float petal = (1.0 - smoothstep(.065, .20, length(fract(tile) - vec2(.48,.50)))) * step(.86,seed) * grass;
  return mix(spring, mix(vec3(.95,.34,.62), vec3(1.0,.78,.39), step(.93,seed)), petal * .9);
#else
  if (farmSeason > 2.5) {
    float frost = .55 + .32 * smoothstep(.005,.11,farmWorldPosition.y);
    return mix(base, vec3(.79,.89,.96), frost * grass);
  }
  if (farmSeason > 1.5) {
    float rust = smoothstep(-.7,.7,sin(p.x*67.0+p.y*83.0));
    return mix(base, mix(vec3(.63,.39,.07), vec3(.70,.16,.036), rust), grass * .86);
  }
  if (farmSeason > .5) return mix(base, base*vec3(.93,1.13,.85), grass);
  return mix(base, base*vec3(1.12,1.15,.91), grass);
#endif
}`;

export function applyFarmSeasonMaterials(island: Group, season: { value: number }) {
  const attached = new Set<MeshStandardMaterial>();
  island.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    const plant = /^(?:tree|flower|bush)/i.test(mesh.name) || /^(?:tree|flower|bush)/i.test(mesh.parent?.name ?? '');
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const surface = material as MeshStandardMaterial;
      if (!surface.isMeshStandardMaterial || attached.has(surface)) continue;
      if (!plant && !/^Grama e caminhos$/i.test(surface.name)) continue;
      attached.add(surface);
      surface.customProgramCacheKey = () => plant ? 'farm-season-plant' : 'farm-season-ground';
      surface.onBeforeCompile = (shader) => {
        shader.uniforms.farmSeason = season;
        shader.vertexShader = seasonVarying + '\n' + shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nfarmWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;',
        );
        shader.fragmentShader = (plant ? '#define FARM_PLANT\n' : '') + seasonVarying + '\nuniform float farmSeason;\n'
          + seasonalColor + '\n' + shader.fragmentShader.replace(
            '#include <color_fragment>',
            '#include <color_fragment>\ndiffuseColor.rgb = farmSeasonColor(diffuseColor.rgb);',
          );
      };
      surface.needsUpdate = true;
    }
  });
}
