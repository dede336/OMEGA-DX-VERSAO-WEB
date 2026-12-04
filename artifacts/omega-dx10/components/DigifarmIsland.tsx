import type { FarmSeason } from '@/constants/farmSeasons';

export interface DigifarmDecorationPlacement {
  type: string;
  x: number;
  y: number;
  mirrored?: boolean;
  rotation?: number;
}

export interface DigifarmActor {
  id: string;
  asset: number;
  height: number;
  position: () => { x: number; y: number };
}

export interface DigifarmEgg {
  id: string;
  asset: number;
}

export interface DigifarmIslandProps {
  size: number;
  farmHour: number;
  season: FarmSeason;
  weather: 'clear' | 'rain' | 'snow';
  actors: readonly DigifarmActor[];
  eggs: readonly DigifarmEgg[];
  incubatorAsset: number;
  decorations?: DigifarmDecorationPlacement[];
  preview?: DigifarmDecorationPlacement & { valid: boolean };
  onPlacePosition?: (x: number, y: number) => void;
  tamerId?: string | null;
  onError: () => void;
}

export default function DigifarmIsland(_props: DigifarmIslandProps) {
  return null;
}
