import type { RarityId } from '@/constants/gameData';

// Projected height on a 160 px render. Baby and Training keep the
// Jyarimon and Koromon baselines, respectively. WarGreymon anchors Mega.
const BANCO_STAGE_HEIGHT: Record<Exclude<RarityId, 'EGG'>, number> = {
  BABY: 65,
  TRAINING: 90,
  ROOKIE: 112,
  CHAMPION: 145,
  ULTIMATE: 167,
  MEGA: 187,
  ULTRA: 206,
  BURST: 206,
};
const MAX_HORIZONTAL_REACH = 132;
const MAX_VERTICAL_REACH = 128;

export const BANCO_FIELD_OF_VIEW = '54deg';
export const BANCO_AUTO_ORBIT = '25deg 75deg 125%';
export const BANCO_AUTO_ORBIT_LIMIT = 'auto auto 130%';

// Median silhouette height and maximum reach from the frame center,
// measured in the Banco camera with its field of view fixed.
const MODEL_MEASUREMENTS = new Map<string, readonly [number, number, number]>([
  ['aeroveedramon', [42, 32, 29]],
  ['agumon', [92, 42, 56]],
  ['agumonx', [110, 38, 61]],
  ['alphamon', [80, 31, 48]],
  ['alphamonouryuken', [66, 32, 43]],
  ['angemon', [64, 41, 34]],
  ['angewomon', [71, 35, 41]],
  ['apollomon', [78, 27, 47]],
  ['birdramon', [28, 41, 29]],
  ['blackagumonx', [110, 38, 61]],
  ['blackimperialdramondm', [73, 50, 46]],
  ['blacktailmon', [68, 34, 38]],
  ['botamon', [42, 23, 24]],
  ['bukamon', [44, 26, 25]],
  ['chibomon', [39, 19, 21]],
  ['coronamon', [79, 27, 47]],
  ['demiveemon', [53, 27, 31]],
  ['dianamon', [61, 31, 35]],
  ['dodomon', [39, 25, 22]],
  ['dorimon', [41, 20, 24]],
  ['dorugamon', [40, 32, 27]],
  ['dorugreymon', [33, 32, 25]],
  ['dorumon', [58, 32, 35]],
  ['exveemon', [75, 28, 45]],
  ['firamon', [62, 28, 40]],
  ['flamedramon', [73, 24, 48]],
  ['flaremon', [77, 25, 45]],
  ['gabumon', [63, 34, 38]],
  ['gallantmon', [67, 26, 36]],
  ['gallantmoncrimsonmode', [65, 33, 35]],
  ['gallantmonx', [61, 27, 34]],
  ['garudamon', [49, 40, 28]],
  ['garurumon', [42, 31, 33]],
  ['gigimon', [27, 26, 22]],
  ['ginryumon', [53, 32, 30]],
  ['goldramon', [43, 33, 24]],
  ['gomamon', [68, 38, 41]],
  ['gracenovamon', [62, 32, 34]],
  ['greymon', [61, 23, 35]],
  ['growlmon', [66, 34, 44]],
  ['guilmon', [77, 31, 46]],
  ['hisyaryumon', [51, 21, 30]],
  ['hououmon', [45, 38, 29]],
  ['ikkakumon', [72, 34, 46]],
  ['imperialdramondm', [73, 50, 46]],
  ['imperialdramonfm', [72, 28, 43]],
  ['imperialdramonpm', [47, 32, 26]],
  ['jyarimon', [22, 26, 22]],
  ['koromon', [37, 29, 21]],
  ['lillymon', [37, 33, 25]],
  ['lunamon', [56, 38, 31]],
  ['magnaangemon', [55, 38, 31]],
  ['magnadramon', [55, 24, 34]],
  ['magnamon', [78, 30, 44]],
  ['magnamonx', [67, 33, 38]],
  ['metalgarurumon', [41, 36, 26]],
  ['metalgreymon', [66, 29, 38]],
  ['moonmon', [124, 28, 71]],
  ['nyaromon', [41, 24, 24]],
  ['omegamon', [70, 28, 37]],
  ['ophanimon', [73, 31, 40]],
  ['ophanimonfalldownmode', [55, 44, 31]],
  ['ouryumon', [55, 29, 31]],
  ['paildramon', [65, 32, 42]],
  ['palmon', [65, 35, 37]],
  ['patamon', [62, 39, 34]],
  ['pichimon', [43, 22, 27]],
  ['piximon', [49, 35, 31]],
  ['piyomon', [122, 61, 78]],
  ['plesiomon', [30, 31, 24]],
  ['poyomon', [39, 23, 26]],
  ['punimon', [43, 26, 25]],
  ['raidramon', [66, 40, 41]],
  ['rosemon', [75, 36, 42]],
  ['rosemonburstmode', [79, 32, 45]],
  ['ryudamon', [52, 34, 33]],
  ['salamon', [71, 25, 38]],
  ['seraphimon', [76, 28, 43]],
  ['slashangemon', [69, 41, 38]],
  ['sunmon', [93, 38, 57]],
  ['tailmon', [68, 34, 38]],
  ['tanemon', [54, 23, 32]],
  ['togemon', [62, 37, 33]],
  ['tokomon', [40, 25, 26]],
  ['tsunomon', [55, 19, 30]],
  ['ulforceveedramon', [75, 25, 41]],
  ['ulforceveedramonx', [63, 35, 36]],
  ['veedramon', [67, 29, 41]],
  ['veemon', [76, 32, 46]],
  ['vikemon', [71, 27, 44]],
  ['wargreymon', [76, 28, 44]],
  ['wargrowlmon', [64, 32, 39]],
  ['weregarurumon', [69, 33, 40]],
  ['yokomon', [55, 19, 30]],
  ['yukimibotamon', [43, 24, 24]],
  ['yuramon', [49, 23, 29]],
  ['zudomon', [56, 41, 34]],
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
  const modelGrowth = key === 'sunmon' || key === 'moonmon' ? 1.35 : getModelGrowth(key);
  const stageHeight = BANCO_STAGE_HEIGHT[stage];
  if (stageHeight === undefined) return undefined;
  return Math.min(
    stageHeight * modelGrowth / bodyHeight,
    MAX_HORIZONTAL_REACH / horizontalReach,
    MAX_VERTICAL_REACH / verticalReach,
  );
}
