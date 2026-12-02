import type { ReactNode } from 'react';

export interface IdleDigimonAvatarProps {
  characterId: string;
  name?: string;
  size: number;
  framedScale?: number;
  fallback: ReactNode;
}

export function IdleDigimonAvatar({ fallback }: IdleDigimonAvatarProps) {
  return fallback;
}
