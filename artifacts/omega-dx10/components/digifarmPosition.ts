export const FARM_SURFACE = -0.0021;

export function islandXZ(x: number, y: number) {
  return { x: (x - 0.5) * 0.56, z: (y - 0.5) * 0.74 };
}

export function islandCoordinates(x: number, z: number) {
  return { x: x / 0.56 + 0.5, y: z / 0.74 + 0.5 };
}

export function inFrontOfHouse(yaw: number, slot: number, count: number) {
  const index = slot - (count - 1) / 2;
  const lateral = index * 0.039;
  const forward = 0.105 + (2 - Math.abs(index)) * 0.007;
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  return { x: lateral * cos + forward * sin, z: forward * cos - lateral * sin };
}
