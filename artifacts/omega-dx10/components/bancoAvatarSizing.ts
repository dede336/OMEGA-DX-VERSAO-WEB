import type { RarityId } from '@/constants/gameData';

const STAGE_SIZE: Record<RarityId, number> = {
  EGG: 1,
  BABY: 1,
  TRAINING: 1.35,
  ROOKIE: 1.6 * 1.15,
  CHAMPION: 1.9,
  ULTIMATE: 2.2,
  MEGA: 2.2,
  ULTRA: 2.42,
  BURST: 2.42,
};

// In a 160px square render, the previous Jyarimon body height is 28px.
// Its Banco viewport was 2 × 0.65 times the avatar wrapper, before the 30% increase.
const BANCO_SIZE_MULTIPLIER = 1.3;
const BANCO_ADDITIONAL_GROWTH = 1.15;
const CHAMPION_AND_ABOVE_GROWTH = 1.15;
const JYARIMON_BODY_HEIGHT = 28 * 2 * 0.65 * BANCO_SIZE_MULTIPLIER;
const MAX_HORIZONTAL_REACH = 142;
const MAX_VERTICAL_REACH = 128;

export const BANCO_FIELD_OF_VIEW = '54deg';
export const BANCO_AUTO_ORBIT = '25deg 75deg 125%';
export const BANCO_AUTO_ORBIT_LIMIT = 'auto auto 130%';

// Median body height and maximum horizontal/vertical reach from the frame
// center, measured with the Banco camera across 12 animation samples.
const MODEL_MEASUREMENTS = new Map<string, readonly [number, number, number]>([
  ['alphamon', [30.4, 28, 38]],
  ['alphamonouryuken', [36, 41, 32]],
  ['dodomon', [59, 44, 44]],
  ['dorimon', [49.5, 50, 37]],
  ['dorugamon', [39, 45, 46]],
  ['dorugreymon', [46, 66, 76]],
  ['dorumon', [68, 45, 65]],
  ['gracenovamon', [59, 56, 54]],
  ['hisyaryumon', [51, 46, 63]],
  ['lunamon', [58, 44, 37]],
  ['ouryumon', [39, 38, 36]],
  ['apollomon', [58.17, 39, 69]],
  ['coronamon', [62, 28, 44]],
  ['firamon', [49, 29, 41]],
  ['flaremon', [63.02, 41, 76]],
  ['ginryumon', [46.5, 44, 56]],
  ['ryudamon', [36.5, 25, 34]],
  ['aeroveedramon', [34, 33, 28]],
  ['agumon', [54, 30, 36]],
  ['agumonx', [90, 37, 60]],
  ['angemon', [48, 39, 33]],
  ['angewomon', [55.57, 35, 40]],
  ['blackagumonx', [90, 37, 60]],
  ['blackimperialdramondm', [60, 48, 45]],
  ['blacktailmon', [55, 33, 38]],
  ['botamon', [35.45, 23, 24]],
  ['chibomon', [30, 17, 20]],
  ['demiveemon', [43.5, 26, 30]],
  ['exveemon', [62, 27, 44]],
  ['flamedramon', [58, 23, 46]],
  ['gabumon', [51, 32, 38]],
  ['gallantmon', [41, 25, 35]],
  ['gallantmoncrimsonmode', [45, 32, 34]],
  ['gallantmonx', [44, 26, 33]],
  ['garurumon', [34, 29, 33]],
  ['gigimon', [23, 24, 21]],
  ['goldramon', [32, 32, 24]],
  ['greymon', [46, 23, 34]],
  ['growlmon', [54, 33, 43]],
  ['guilmon', [59, 30, 45]],
  ['imperialdramondm', [60, 48, 45]],
  ['imperialdramonfm', [56, 29, 42]],
  ['imperialdramonpm', [34, 30, 24]],
  ['jyarimon', [18.5, 25, 24]],
  ['koromon', [30, 28, 20]],
  ['lillymon', [25.88, 32, 23]],
  ['magnaangemon', [42, 36, 30]],
  ['magnadramon', [45, 23, 32]],
  ['magnamon', [58.5, 28, 43]],
  ['magnamonx', [48, 31, 37]],
  ['metalgarurumon', [32, 34, 25]],
  ['metalgreymon', [46, 27, 37]],
  ['moonmon', [107, 27, 69]],
  ['nyaromon', [30, 22, 24]],
  ['omegamon', [54, 27, 37]],
  ['ophanimon', [50, 31, 39]],
  ['ophanimonfalldownmode', [40, 44, 29]],
  ['paildramon', [53, 30, 41]],
  ['palmon', [52.27, 33, 38]],
  ['patamon', [47, 39, 33]],
  ['piximon', [25.05, 39, 35]],
  ['piyomon', [95.5, 60, 77]],
  ['poyomon', [34.5, 21, 26]],
  ['punimon', [34.95, 24, 26]],
  ['raidramon', [45.97, 40, 41]],
  ['rosemon', [54, 36, 41]],
  ['rosemonburstmode', [55, 31, 45]],
  ['salamon', [59, 24, 36]],
  ['seraphimon', [57.5, 28, 40]],
  ['slashangemon', [57, 40, 37]],
  ['sunmon', [66.1, 36, 63]],
  ['tailmon', [55, 34, 38]],
  ['tanemon', [44.25, 22, 31]],
  ['togemon', [48, 36, 33]],
  ['tokomon', [30.5, 17, 20]],
  ['tsunomon', [41, 17, 29]],
  ['ulforceveedramon', [55, 25, 41]],
  ['ulforceveedramonx', [49, 35, 35]],
  ['veedramon', [50.98, 27, 40]],
  ['veemon', [64, 31, 45]],
  ['wargreymon', [56, 27, 43]],
  ['wargrowlmon', [52.45, 30, 39]],
  ['weregarurumon', [55, 31, 39]],
  ['yukimibotamon', [35.15, 23, 23]],
  ['yuramon', [40, 21, 28]],
]);

function getModelGrowth(key: string) {
  return key === 'gallantmon' || key === 'gallantmoncrimsonmode' ? 1.1 : 1;
}

export function getDigimonPreviewScale(id: string, name: string) {
  const key = MODEL_MEASUREMENTS.has(id) ? id : name;
  const measurement = MODEL_MEASUREMENTS.get(key);
  if (!measurement) return undefined;

  const [bodyHeight, horizontalReach, verticalReach] = measurement;
  // Fill most of the preview while keeping wings, weapons and idle motion in view.
  return Math.min(104 * getModelGrowth(key) / bodyHeight, 73 / horizontalReach, 71 / verticalReach);
}

export function getBancoModelScale(stage: RarityId, id: string, name: string) {
  const key = MODEL_MEASUREMENTS.has(id) ? id : name;
  const measurement = MODEL_MEASUREMENTS.get(key);
  if (!measurement || stage === 'EGG') return undefined;

  const [bodyHeight, horizontalReach, verticalReach] = measurement;
  const stageSize = key.endsWith('x') ? STAGE_SIZE.ULTRA : STAGE_SIZE[stage];
  if (stageSize === undefined) return undefined;
  const stageGrowth = stageSize >= STAGE_SIZE.CHAMPION ? CHAMPION_AND_ABOVE_GROWTH : 1;
  return BANCO_ADDITIONAL_GROWTH * stageGrowth * getModelGrowth(key) * Math.min(
    JYARIMON_BODY_HEIGHT * stageSize / bodyHeight,
    MAX_HORIZONTAL_REACH / horizontalReach,
    MAX_VERTICAL_REACH / verticalReach,
  );
}
