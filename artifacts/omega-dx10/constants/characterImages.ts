export interface SpriteSheetConfig {
  source: any;
  totalWidth: number;
  frameHeight: number;
  frameCount: number;
  fps?: number;
  frameSequence?: number[];
}

export const CHARACTER_SPRITE_SHEETS: Record<string, SpriteSheetConfig> = {
};

export const EGG_IMAGES: Record<string, any> = {
  FIRE:      require('../assets/images/eggs/egg_fire.webp'),
  WATER:     require('../assets/images/eggs/egg_water.webp'),
  WIND:      require('../assets/images/eggs/egg_wind.webp'),
  EARTH:     require('../assets/images/eggs/egg_earth.webp'),
  LIGHTNING: require('../assets/images/eggs/egg_lightning.webp'),
  LIGHT:     require('../assets/images/eggs/egg_light.webp'),
  DARK:      require('../assets/images/eggs/egg_dark.webp'),
  ICE:       require('../assets/images/eggs/egg_ice.webp'),
  METAL:     require('../assets/images/eggs/egg_metal.webp'),
  PLANT:     require('../assets/images/eggs/egg_plant.webp'),
  NULL:      require('../assets/images/eggs/egg_null.webp'),
  SPECIAL:   require('../assets/images/eggs/egg_special.webp'),
};
