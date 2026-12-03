import type { ReactNode } from 'react';

export interface ScanCrystalProps {
  characterId: string;
  name: string;
  tamerId?: string | null;
  imageUri?: string;
  size: number;
  fallback: ReactNode;
}

export function ScanCrystal({ fallback }: ScanCrystalProps) {
  return fallback;
}
