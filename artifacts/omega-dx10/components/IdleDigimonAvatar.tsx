import type { ReactNode } from 'react';

export interface IdleDigimonAvatarProps {
  characterId: string;
  name?: string;
  size: number;
  fallback: ReactNode;
}

export function IdleDigimonAvatar({ fallback }: IdleDigimonAvatarProps) {
  return fallback;
}
