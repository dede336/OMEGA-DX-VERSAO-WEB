import type { ReactNode } from 'react';
import type { RarityId } from '@/constants/gameData';

export interface IdleDigimonAvatarProps {
  characterId: string;
  name?: string;
  size: number;
  framedScale?: number;
  bancoStage?: RarityId;
  fitIdleModel?: boolean;
  staticPose?: boolean;
  allowOrbit?: boolean;
  fallback: ReactNode;
}

export function IdleDigimonAvatar({ fallback }: IdleDigimonAvatarProps) {
  return fallback;
}

export interface StaticAssetModelProps {
  asset: number;
  name: string;
  size: number;
  fallback: ReactNode;
}

export function StaticAssetModel({ fallback }: StaticAssetModelProps) {
  return fallback;
}

export function getDigimonModelAsset(_characterId: string, _name: string): number | undefined {
  return undefined;
}
