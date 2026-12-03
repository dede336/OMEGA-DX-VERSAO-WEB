export interface DigifarmDecorationPlacement {
  type: string;
  x: number;
  y: number;
  mirrored?: boolean;
  rotation?: number;
}

export interface DigifarmIslandProps {
  size: number;
  isNight: boolean;
  decorations?: DigifarmDecorationPlacement[];
  tamerId?: string | null;
  onError: () => void;
}

export default function DigifarmIsland(_props: DigifarmIslandProps) {
  return null;
}
