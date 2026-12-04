import type { ReactNode } from 'react';

export interface FarmDecorationThumbnailProps {
  type: string;
  name: string;
  tamerId?: string | null;
  fallback: ReactNode;
}

export default function FarmDecorationThumbnail({ fallback }: FarmDecorationThumbnailProps) {
  return fallback;
}
