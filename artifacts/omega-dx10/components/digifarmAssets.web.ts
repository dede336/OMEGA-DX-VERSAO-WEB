import { Asset } from 'expo-asset';
import { FARM_DECOR_MODELS } from '@/constants/farmDecor';

const TEMPLATE = require('../assets/models/digifarm/digifarm-decorations.glb');
let template: Promise<ArrayBuffer> | undefined;

export function hasDecorationModel(type: string) {
  return type === 'house' || Object.prototype.hasOwnProperty.call(FARM_DECOR_MODELS, type);
}

export function loadFarmDecorations() {
  template ??= fetch(Asset.fromModule(TEMPLATE).uri).then((response) => {
    if (!response.ok) throw new Error('DigiFarm asset unavailable');
    return response.arrayBuffer();
  }).catch((error) => {
    template = undefined;
    throw error;
  });
  return template;
}
