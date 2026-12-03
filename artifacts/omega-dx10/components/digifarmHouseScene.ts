import type { DigifarmHousePlacement } from './DigifarmIsland';

const HOUSE_SCALE = 0.5;

const PALETTES: Record<string, readonly [string, string]> = {
  tamer_tai: ['ffc16d', 'a54820'],
  tamer_matt: ['8dd5ff', '23568e'],
  tamer_sora: ['ff9c9c', '9c3144'],
  tamer_mimi: ['afdf87', '397450'],
  tamer_kari: ['ffadd5', '993973'],
  tamer_tk: ['ffe580', '92721e'],
};

interface FarmModel {
  scene: number;
  scenes: { nodes: number[] }[];
  nodes: { name?: string; mesh?: number; translation?: number[]; rotation?: number[]; scale?: number[] }[];
  materials: { name?: string; pbrMetallicRoughness?: { baseColorFactor?: number[] } }[];
}

function linearColor(hex: string) {
  const rgb = [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  return [...rgb.map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), 1];
}

export function createDigiFarmHouseScene(template: ArrayBuffer, houses: DigifarmHousePlacement[], tamerId?: string | null) {
  const source = new DataView(template);
  const jsonLength = source.getUint32(12, true);
  const model = JSON.parse(new TextDecoder().decode(new Uint8Array(template, 20, jsonLength))) as FarmModel;
  // The asset includes the house mesh as a prototype outside the active scene.
  const prototype = model.nodes.find((node) => node.name === 'Casa do domador');
  if (prototype?.mesh === undefined) throw new Error('DigiFarm house mesh is missing');

  const [wall, roof] = PALETTES[tamerId ?? ''] ?? PALETTES.tamer_tai;
  for (const material of model.materials) {
    const color = material.name === 'Casa paredes' ? wall : material.name === 'Casa telhado' ? roof : undefined;
    if (color && material.pbrMetallicRoughness) {
      material.pbrMetallicRoughness.baseColorFactor = linearColor(color);
    }
  }

  const scene = model.scenes[model.scene];
  for (const house of houses) {
    const halfYaw = -(house.rotation ?? 0) * Math.PI / 360;
    scene.nodes.push(model.nodes.length);
    model.nodes.push({
      mesh: prototype.mesh,
      translation: [house.x * 0.56 - 0.28, -0.0021, house.y * 0.74 - 0.37],
      rotation: [0, Math.sin(halfYaw), 0, Math.cos(halfYaw)],
      scale: [house.mirrored ? -HOUSE_SCALE : HOUSE_SCALE, HOUSE_SCALE, HOUSE_SCALE],
    });
  }

  const json = new TextEncoder().encode(JSON.stringify(model));
  const paddedJson = new Uint8Array(Math.ceil(json.length / 4) * 4).fill(0x20);
  paddedJson.set(json);
  const binaryChunk = template.slice(20 + jsonLength);
  const header = new DataView(new ArrayBuffer(20));
  header.setUint32(0, 0x46546c67, true);
  header.setUint32(4, 2, true);
  header.setUint32(8, 20 + paddedJson.length + binaryChunk.byteLength, true);
  header.setUint32(12, paddedJson.length, true);
  header.setUint32(16, 0x4e4f534a, true);
  return new Blob([header.buffer, paddedJson, binaryChunk], { type: 'model/gltf-binary' });
}
