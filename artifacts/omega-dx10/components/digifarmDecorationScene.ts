import type { DigifarmDecorationPlacement } from './DigifarmIsland';

import { FARM_SURFACE, islandXZ } from './digifarmPosition';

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

export function createDigiFarmDecorationScene(template: ArrayBuffer, decorations: DigifarmDecorationPlacement[], tamerId?: string | null, includeTerrain = true) {
  const source = new DataView(template);
  const jsonLength = source.getUint32(12, true);
  const model = JSON.parse(new TextDecoder().decode(new Uint8Array(template, 20, jsonLength))) as FarmModel;
  const [wall, roof] = PALETTES[tamerId ?? ''] ?? PALETTES.tamer_tai;
  for (const material of model.materials) {
    const color = material.name === 'Casa paredes' ? wall : material.name === 'Casa telhado' ? roof : undefined;
    if (color && material.pbrMetallicRoughness) {
      material.pbrMetallicRoughness.baseColorFactor = linearColor(color);
    }
  }

  const scene = model.scenes[model.scene];
  if (!includeTerrain) scene.nodes = [];
  const prototypes = new Map(model.nodes.map((node) => [node.name, node.mesh]));
  for (const decoration of decorations) {
    const isHouse = decoration.type === 'house';
    const mesh = prototypes.get(isHouse ? 'Casa do domador' : decoration.type);
    if (mesh === undefined) continue;
    const halfYaw = -(decoration.rotation ?? 0) * Math.PI / 360;
    const scale = isHouse ? HOUSE_SCALE : 1;
    const { x, z } = islandXZ(decoration.x, decoration.y);
    scene.nodes.push(model.nodes.length);
    model.nodes.push({
      name: decoration.type,
      mesh,
      translation: [x, FARM_SURFACE, z],
      rotation: [0, Math.sin(halfYaw), 0, Math.cos(halfYaw)],
      scale: [decoration.mirrored ? -scale : scale, scale, scale],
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
