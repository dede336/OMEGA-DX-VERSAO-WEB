export interface DigifarmHousePlacement {
  x: number;
  y: number;
  mirrored?: boolean;
  rotation?: number;
}

export interface DigifarmIslandProps {
  size: number;
  houses?: DigifarmHousePlacement[];
  tamerId?: string | null;
  onError: () => void;
}

export default function DigifarmIsland(_props: DigifarmIslandProps) {
  return null;
}
