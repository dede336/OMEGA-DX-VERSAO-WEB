import type { RarityId } from './gameData';

const IMPERIALDRAMON_FORMS = new Map([
  ['imperialdramon', 'imperialdramondm'],
  ['imperialdramondm', 'imperialdramondm'],
  ['imperialdramondragonmode', 'imperialdramondm'],
  ['imperialdramonfm', 'imperialdramonfm'],
  ['imperialdramonfightermode', 'imperialdramonfm'],
  ['imperialdramonpm', 'imperialdramonpm'],
  ['imperialdramonpaladinmode', 'imperialdramonpm'],
  ['blackimperialdramon', 'blackimperialdramondm'],
  ['blackimperialdramondm', 'blackimperialdramondm'],
  ['blackimperialdramondragonmode', 'blackimperialdramondm'],
]);

const MODEL_ALIASES = new Map([
  ['megalogrowlmon', 'wargrowlmon'],
  ['dukemon', 'gallantmon'],
  ['dukemoncrimson', 'gallantmoncrimsonmode'],
  ['dukemoncrimsonmode', 'gallantmoncrimsonmode'],
  ['dukemonx', 'gallantmonx'],
  ['galantmon', 'gallantmon'],
  ['gallantmoncm', 'gallantmoncrimsonmode'],
  ['blackgatomon', 'blacktailmon'],
  ['rosemonbm', 'rosemonburstmode'],
  ['ophanimonfdm', 'ophanimonfalldownmode'],
  ['yukibotamon', 'yukimibotamon'],
  ['gatomon', 'tailmon'],
  ['omnimon', 'omegamon'],
  ['holyangemon', 'magnaangemon'],
  ['goddramon', 'goldramon'],
  ['holydramon', 'magnadramon'],
  ['plotmon', 'salamon'],
  ['biyomon', 'piyomon'],
  ['phoenixmon', 'hououmon'],
  ['houomon', 'hououmon'],
  ['pyocomon', 'yokomon'],
  ['pyomon', 'piyomon'],
  ['lilimon', 'lillymon'],
  ['piccolomon', 'piximon'],
  ['fladramon', 'flamedramon'],
  ['lighdramon', 'raidramon'],
  ['hisyarumon', 'hisyaryumon'],
  ['owryumon', 'ouryumon'],
  ['oryumon', 'ouryumon'],
]);

function normalizeModelKey(value: string) {
  return value.toLowerCase().replace(/^name:/, '').replace(/x[\s-]*antibody/g, 'x').replace(/[^a-z0-9]/g, '');
}

export function getImperialdramonFormKey(name: string) {
  return IMPERIALDRAMON_FORMS.get(normalizeModelKey(name));
}

export function getDigimonModelKey(name: string) {
  const key = normalizeModelKey(name);
  return IMPERIALDRAMON_FORMS.get(key) ?? MODEL_ALIASES.get(key) ?? key;
}

// The live catalogue still contains old rarity codes and outdated stages for
// these models. X forms use their evolution stage here and Ultra sizing in Banco.
const CORRECTED_MODEL_STAGES = new Map<string, RarityId>([
  ['agumon', 'ROOKIE'],
  ['gabumon', 'ROOKIE'],
  ['guilmon', 'ROOKIE'],
  ['palmon', 'ROOKIE'],
  ['patamon', 'ROOKIE'],
  ['piyomon', 'ROOKIE'],
  ['veemon', 'ROOKIE'],
  ['blacktailmon', 'CHAMPION'],
  ['flamedramon', 'CHAMPION'],
  ['garurumon', 'CHAMPION'],
  ['greymon', 'CHAMPION'],
  ['growlmon', 'CHAMPION'],
  ['raidramon', 'CHAMPION'],
  ['togemon', 'CHAMPION'],
  ['aeroveedramon', 'ULTIMATE'],
  ['dorugreymon', 'ULTIMATE'],
  ['lillymon', 'ULTIMATE'],
  ['metalgreymon', 'ULTIMATE'],
  ['paildramon', 'ULTIMATE'],
  ['piximon', 'ULTIMATE'],
  ['wargrowlmon', 'ULTIMATE'],
  ['weregarurumon', 'ULTIMATE'],
  ['blackimperialdramondm', 'MEGA'],
  ['gallantmon', 'MEGA'],
  ['gallantmonx', 'MEGA'],
  ['goldramon', 'MEGA'],
  ['imperialdramondm', 'MEGA'],
  ['magnadramon', 'MEGA'],
  ['magnamonx', 'MEGA'],
  ['ulforceveedramonx', 'MEGA'],
  ['gallantmoncrimsonmode', 'ULTRA'],
  ['imperialdramonfm', 'ULTRA'],
  ['imperialdramonpm', 'ULTRA'],
]);

export function getDigimonModelStageCorrection(name: string) {
  return CORRECTED_MODEL_STAGES.get(getDigimonModelKey(name));
}
