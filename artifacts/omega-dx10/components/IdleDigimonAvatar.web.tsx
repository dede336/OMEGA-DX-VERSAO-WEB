import { createElement, useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import { getDigimonModelKey } from '@/constants/digimonModelKeys';
import type { IdleDigimonAvatarProps, StaticAssetModelProps } from './IdleDigimonAvatar';
import { BANCO_AUTO_ORBIT, BANCO_AUTO_ORBIT_LIMIT, BANCO_FIELD_OF_VIEW, getBancoModelScale, getDigimonPreviewScale } from './bancoAvatarSizing';

const MODELS = new Map<string, number>([
  ['sunmon', require('../assets/models/sunmon.glb')],
  ['moonmon', require('../assets/models/moonmon.glb')],
  ['agumonx', require('../assets/models/agumon-x.glb')],
  ['blackagumonx', require('../assets/models/black-agumon-x.glb')],
  ['piyomon', require('../assets/models/piyomon.glb')],
]);

const FRAMED_MODELS = new Map<string, number>([
  ['andromon', require('../assets/models/andromon.glb')],
  ['bearmon', require('../assets/models/bearmon.glb')],
  ['crowmon', require('../assets/models/crowmon.glb')],
  ['falcomon', require('../assets/models/falcomon.glb')],
  ['frigimon', require('../assets/models/frigimon.glb')],
  ['gekomon', require('../assets/models/gekomon.glb')],
  ['grizzmon', require('../assets/models/grizzmon.glb')],
  ['guardromon', require('../assets/models/guardromon.glb')],
  ['hagurumon', require('../assets/models/hagurumon.glb')],
  ['hiandromon', require('../assets/models/hiandromon.glb')],
  ['kamemon', require('../assets/models/kamemon.glb')],
  ['lalamon', require('../assets/models/lalamon.glb')],
  ['lilamon', require('../assets/models/lilamon.glb')],
  ['lotusmon', require('../assets/models/lotusmon.glb')],
  ['otamamon', require('../assets/models/otamamon.glb')],
  ['peckmon', require('../assets/models/peckmon.glb')],
  ['ravemon', require('../assets/models/ravemon.glb')],
  ['ravemonburstmode', require('../assets/models/ravemonburstmode.glb')],
  ['shakkoumon', require('../assets/models/shakkoumon.glb')],
  ['shogungekomon', require('../assets/models/shogungekomon.glb')],
  ['stingmon', require('../assets/models/stingmon.glb')],
  ['sunflowmon', require('../assets/models/sunflowmon.glb')],
  ['wormmon', require('../assets/models/wormmon.glb')],
  ['agumonbondofbravery', require('../assets/models/agumonbondofbravery.glb')],
  ['agumonsaver', require('../assets/models/agumonsaver.glb')],
  ['airdramon', require('../assets/models/airdramon.glb')],
  ['allomon', require('../assets/models/allomon.glb')],
  ['apocalymon', require('../assets/models/apocalymon.glb')],
  ['blackgabumon', require('../assets/models/blackgabumon.glb')],
  ['blackgarurumon', require('../assets/models/blackgarurumon.glb')],
  ['blackimperialdramonfm', require('../assets/models/blackimperialdramonfm.glb')],
  ['blackmetalgarurumon', require('../assets/models/blackmetalgarurumon.glb')],
  ['blackwargreymonx', require('../assets/models/blackwargreymonx.glb')],
  ['candlemon', require('../assets/models/candlemon.glb')],
  ['craniummon', require('../assets/models/craniummon.glb')],
  ['cyberdramon', require('../assets/models/cyberdramon.glb')],
  ['darktyranomon', require('../assets/models/darktyranomon.glb')],
  ['devidramon', require('../assets/models/devidramon.glb')],
  ['dinohumon', require('../assets/models/dinohumon.glb')],
  ['geogreymon', require('../assets/models/geogreymon.glb')],
  ['goldrapidmon', require('../assets/models/goldrapidmon.glb')],
  ['gulusgammamon', require('../assets/models/gulusgammamon.glb')],
  ['gummymon', require('../assets/models/gummymon.glb')],
  ['hououmonx', require('../assets/models/hououmonx.glb')],
  ['junomon', require('../assets/models/junomon.glb')],
  ['junomonhystericmode', require('../assets/models/junomonhystericmode.glb')],
  ['jupitermon', require('../assets/models/jupitermon.glb')],
  ['jupitermonwrapmode', require('../assets/models/jupitermonwrapmode.glb')],
  ['justimon', require('../assets/models/justimon.glb')],
  ['kimeramon', require('../assets/models/kimeramon.glb')],
  ['lovelyangemon', require('../assets/models/lovelyangemon.glb')],
  ['lucemon', require('../assets/models/lucemon.glb')],
  ['lucemonchaosmode', require('../assets/models/lucemonchaosmode.glb')],
  ['lucemonsatanmode', require('../assets/models/lucemonsatanmode.glb')],
  ['machinedramon', require('../assets/models/machinedramon.glb')],
  ['mastemon', require('../assets/models/mastemon.glb')],
  ['megadramon', require('../assets/models/megadramon.glb')],
  ['metalgarurumonx', require('../assets/models/metalgarurumonx.glb')],
  ['meteormon', require('../assets/models/meteormon.glb')],
  ['millenniummon', require('../assets/models/millenniummon.glb')],
  ['miragegaogamonburstmode', require('../assets/models/miragegaogamonburstmode.glb')],
  ['monodramon', require('../assets/models/monodramon.glb')],
  ['moonmillenniummon', require('../assets/models/moonmillenniummon.glb')],
  ['nyokimon', require('../assets/models/nyokimon.glb')],
  ['ogremon', require('../assets/models/ogremon.glb')],
  ['omegamonx', require('../assets/models/omegamonx.glb')],
  ['omnimonalterb', require('../assets/models/omnimonalterb.glb')],
  ['omnimonalters', require('../assets/models/omnimonalters.glb')],
  ['omnimonzwartdefeat', require('../assets/models/omnimonzwartdefeat.glb')],
  ['penguinmon', require('../assets/models/penguinmon.glb')],
  ['phantomon', require('../assets/models/phantomon.glb')],
  ['piedmon', require('../assets/models/piedmon.glb')],
  ['reppamon', require('../assets/models/reppamon.glb')],
  ['rizegreymon', require('../assets/models/rizegreymon.glb')],
  ['sakuyamonmaidmode', require('../assets/models/sakuyamonmaidmode.glb')],
  ['samudramon', require('../assets/models/samudramon.glb')],
  ['shadowweregarurumon', require('../assets/models/shadowweregarurumon.glb')],
  ['shinegreymon', require('../assets/models/shinegreymon.glb')],
  ['shinegreymonburstmode', require('../assets/models/shinegreymonburstmode.glb')],
  ['shinegreymonruinmode', require('../assets/models/shinegreymonruinmode.glb')],
  ['sinduramon', require('../assets/models/sinduramon.glb')],
  ['skullgreymon', require('../assets/models/skullgreymon.glb')],
  ['solarmon', require('../assets/models/solarmon.glb')],
  ['starmon', require('../assets/models/starmon.glb')],
  ['strikedramon', require('../assets/models/strikedramon.glb')],
  ['tankmon', require('../assets/models/tankmon.glb')],
  ['tigervespamon', require('../assets/models/tigervespamon.glb')],
  ['toyagumon', require('../assets/models/toyagumon.glb')],
  ['tsukaimon', require('../assets/models/tsukaimon.glb')],
  ['tyranomon', require('../assets/models/tyranomon.glb')],
  ['valdurmon', require('../assets/models/valdurmon.glb')],
  ['wargreymonx', require('../assets/models/wargreymonx.glb')],
  ['woodmon', require('../assets/models/woodmon.glb')],
  ['zeedmillenniummon', require('../assets/models/zeedmillenniummon.glb')],
  ['zerimon', require('../assets/models/zerimon.glb')],
  ['piddomon', require('../assets/models/piddomon.glb')],
  ['aquilamon', require('../assets/models/aquilamon.glb')],
  ['betamon', require('../assets/models/betamon.glb')],
  ['demidevimon', require('../assets/models/demidevimon.glb')],
  ['devimon', require('../assets/models/devimon.glb')],
  ['gaogamon', require('../assets/models/gaogamon.glb')],
  ['gaomon', require('../assets/models/gaomon.glb')],
  ['gargomon', require('../assets/models/gargomon.glb')],
  ['hawkmon', require('../assets/models/hawkmon.glb')],
  ['kyubimon', require('../assets/models/kyubimon.glb')],
  ['machgaogamon', require('../assets/models/machgaogamon.glb')],
  ['malomyotismon', require('../assets/models/malomyotismon.glb')],
  ['megagargomon', require('../assets/models/megagargomon.glb')],
  ['megaseadramon', require('../assets/models/megaseadramon.glb')],
  ['metalseadramon', require('../assets/models/metalseadramon.glb')],
  ['miragegaogamon', require('../assets/models/miragegaogamon.glb')],
  ['myotismon', require('../assets/models/myotismon.glb')],
  ['rapidmon', require('../assets/models/rapidmon.glb')],
  ['renamon', require('../assets/models/renamon.glb')],
  ['sakuyamon', require('../assets/models/sakuyamon.glb')],
  ['seadramon', require('../assets/models/seadramon.glb')],
  ['silphymon', require('../assets/models/silphymon.glb')],
  ['taomon', require('../assets/models/taomon.glb')],
  ['tentomon', require('../assets/models/tentomon.glb')],
  ['terriermon', require('../assets/models/terriermon.glb')],
  ['valkyrimon', require('../assets/models/valkyrimon.glb')],
  ['venommyotismon', require('../assets/models/venommyotismon.glb')],
  ['dodomon', require('../assets/models/dodomon.glb')],
  ['dorugreymon', require('../assets/models/dorugreymon.glb')],
  ['coronamon', require('../assets/models/coronamon.glb')],
  ['firamon', require('../assets/models/firamon.glb')],
  ['flaremon', require('../assets/models/flaremon.glb')],
  ['apollomon', require('../assets/models/apollomon.glb')],
  ['gracenovamon', require('../assets/models/gracenovamon.glb')],
  ['birdramon', require('../assets/models/birdramon.glb')],
  ['bukamon', require('../assets/models/bukamon.glb')],
  ['dianamon', require('../assets/models/dianamon.glb')],
  ['garudamon', require('../assets/models/garudamon.glb')],
  ['gomamon', require('../assets/models/gomamon.glb')],
  ['hououmon', require('../assets/models/hououmon.glb')],
  ['ikkakumon', require('../assets/models/ikkakumon.glb')],
  ['pichimon', require('../assets/models/pichimon.glb')],
  ['plesiomon', require('../assets/models/plesiomon.glb')],
  ['vikemon', require('../assets/models/vikemon.glb')],
  ['yokomon', require('../assets/models/yokomon.glb')],
  ['zudomon', require('../assets/models/zudomon.glb')],
  ['alphamon', require('../assets/models/alphamon.glb')],
  ['alphamonouryuken', require('../assets/models/alphamonouryuken.glb')],
  ['dorimon', require('../assets/models/dorimon.glb')],
  ['dorugamon', require('../assets/models/dorugamon.glb')],
  ['dorumon', require('../assets/models/dorumon.glb')],
  ['hisyaryumon', require('../assets/models/hisyaryumon.glb')],
  ['lunamon', require('../assets/models/lunamon.glb')],
  ['ouryumon', require('../assets/models/ouryumon.glb')],
  ['ginryumon', require('../assets/models/ginryumon.glb')],
  ['ryudamon', require('../assets/models/ryudamon.glb')],
  ['gallantmon', require('../assets/models/gallantmon.glb')],
  ['gallantmoncrimsonmode', require('../assets/models/gallantmoncrimsonmode.glb')],
  ['gallantmonx', require('../assets/models/gallantmonx.glb')],
  ['gigimon', require('../assets/models/gigimon.glb')],
  ['growlmon', require('../assets/models/growlmon.glb')],
  ['guilmon', require('../assets/models/guilmon.glb')],
  ['jyarimon', require('../assets/models/jyarimon.glb')],
  ['wargrowlmon', require('../assets/models/wargrowlmon.glb')],
  ['agumon', require('../assets/models/agumon.glb')],
  ['angemon', require('../assets/models/angemon.glb')],
  ['angewomon', require('../assets/models/angewomon.glb')],
  ['botamon', require('../assets/models/botamon.glb')],
  ['gabumon', require('../assets/models/gabumon.glb')],
  ['garurumon', require('../assets/models/garurumon.glb')],
  ['goldramon', require('../assets/models/goldramon.glb')],
  ['greymon', require('../assets/models/greymon.glb')],
  ['lillymon', require('../assets/models/lillymon.glb')],
  ['magnaangemon', require('../assets/models/magnaangemon.glb')],
  ['magnadramon', require('../assets/models/magnadramon.glb')],
  ['metalgarurumon', require('../assets/models/metalgarurumon.glb')],
  ['metalgreymon', require('../assets/models/metalgreymon.glb')],
  ['nyaromon', require('../assets/models/nyaromon.glb')],
  ['omegamon', require('../assets/models/omegamon.glb')],
  ['ophanimon', require('../assets/models/ophanimon.glb')],
  ['ophanimonfalldownmode', require('../assets/models/ophanimonfalldownmode.glb')],
  ['palmon', require('../assets/models/palmon.glb')],
  ['patamon', require('../assets/models/patamon.glb')],
  ['piximon', require('../assets/models/piximon.glb')],
  ['poyomon', require('../assets/models/poyomon.glb')],
  ['punimon', require('../assets/models/punimon.glb')],
  ['rosemon', require('../assets/models/rosemon.glb')],
  ['salamon', require('../assets/models/salamon.glb')],
  ['seraphimon', require('../assets/models/seraphimon.glb')],
  ['tailmon', require('../assets/models/tailmon.glb')],
  ['tanemon', require('../assets/models/tanemon.glb')],
  ['togemon', require('../assets/models/togemon.glb')],
  ['tokomon', require('../assets/models/tokomon.glb')],
  ['tsunomon', require('../assets/models/tsunomon.glb')],
  ['wargreymon', require('../assets/models/wargreymon.glb')],
  ['weregarurumon', require('../assets/models/weregarurumon.glb')],
  ['blacktailmon', require('../assets/models/blacktailmon.glb')],
  ['koromon', require('../assets/models/koromon.glb')],
  ['rosemonburstmode', require('../assets/models/rosemonburstmode.glb')],
  ['slashangemon', require('../assets/models/slashangemon.glb')],
  ['yukimibotamon', require('../assets/models/yukimibotamon.glb')],
  ['yuramon', require('../assets/models/yuramon.glb')],
  ['raidramon', require('../assets/models/raidramon.glb')],
  ['veemon', require('../assets/models/veemon.glb')],
  ['flamedramon', require('../assets/models/flamedramon.glb')],
  ['exveemon', require('../assets/models/exveemon.glb')],
  ['veedramon', require('../assets/models/veedramon.glb')],
  ['aeroveedramon', require('../assets/models/aeroveedramon.glb')],
  ['ulforceveedramon', require('../assets/models/ulforceveedramon.glb')],
  ['chibomon', require('../assets/models/chibomon.glb')],
  ['demiveemon', require('../assets/models/demiveemon.glb')],
  ['ulforceveedramonx', require('../assets/models/ulforceveedramon-x.glb')],
  ['magnamon', require('../assets/models/magnamon.glb')],
  ['magnamonx', require('../assets/models/magnamon-x.glb')],
  ['paildramon', require('../assets/models/paildramon.glb')],
  ['imperialdramondm', require('../assets/models/imperialdramon-dm.glb')],
  ['imperialdramonfm', require('../assets/models/imperialdramon-fm.glb')],
  ['imperialdramonpm', require('../assets/models/imperialdramon-pm.glb')],
  ['blackimperialdramondm', require('../assets/models/black-imperialdramon-dm.glb')],
]);

// Match the visible silhouette of the reference avatars across the idle cycle.
const MODEL_SCALE_ADJUSTMENTS = new Map<string, number>([
  // Baby reference: Jyarimon.
  ['botamon', 0.535],
  ['punimon', 0.575],
  ['poyomon', 0.59],
  ['yuramon', 0.571],
  ['yukimibotamon', 0.534],
  ['chibomon', 0.755],
  // Training references: Nyaromon and Koromon.
  ['tokomon', 1.079],
  ['gigimon', 1.115],
  ['tanemon', 0.855],
  ['tsunomon', 0.883],
  ['demiveemon', 0.821],
  // Give Rookie models a consistent upper size limit in the same card.
  ['agumon', 0.8],
  ['agumonx', 0.628],
  ['blackagumonx', 0.628],
  ['piyomon', 0.603],
  ['gabumon', 0.8],
  ['guilmon', 0.697],
  ['palmon', 0.768],
  ['patamon', 0.8],
  ['salamon', 0.76],
  ['veemon', 0.679],
]);

const FRAMED_CAMERA = {
  'camera-target': '0m 0m 0m',
  'camera-orbit': '25deg 75deg 2.60m',
  'min-camera-orbit': 'auto auto 2.60m',
  'max-camera-orbit': 'auto auto 2.60m',
  'field-of-view': '36deg',
  'min-field-of-view': '36deg',
  'max-field-of-view': '36deg',
};

let viewerRegistration: Promise<unknown> | undefined;

function IdleModel({ uri, name, size, fallback, framed, scale, bancoCamera = false, allowOrbit = false, frontAngle, orientation, animationName = 'idle' }: {
  uri: string;
  name: string;
  size: number;
  fallback: IdleDigimonAvatarProps['fallback'];
  framed: boolean;
  scale: number;
  bancoCamera?: boolean;
  allowOrbit?: boolean;
  frontAngle?: number;
  orientation?: string;
  animationName?: string | false;
}) {
  const viewer = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    viewerRegistration ??= import('@google/model-viewer');
    viewerRegistration.then(
      () => { if (mounted) setReady(true); },
      () => { if (mounted) setFailed(true); },
    );
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const element = viewer.current;
    if (!ready || !element) return;
    const onLoad = () => setLoaded(true);
    const onError = () => setFailed(true);
    element.addEventListener('load', onLoad);
    element.addEventListener('error', onError);
    element.setAttribute('src', uri);
    return () => {
      element.removeEventListener('load', onLoad);
      element.removeEventListener('error', onError);
    };
  }, [ready, uri]);

  if (failed) return fallback;

  const viewerSize = size * scale;
  const offset = (size - viewerSize) / 2;
  const camera = framed ? FRAMED_CAMERA : { 'camera-orbit': '25deg 75deg auto' };
  const bancoCameraOptions = framed
    ? {
        'field-of-view': BANCO_FIELD_OF_VIEW,
        'min-field-of-view': BANCO_FIELD_OF_VIEW,
        'max-field-of-view': BANCO_FIELD_OF_VIEW,
      }
    : {
        'camera-orbit': BANCO_AUTO_ORBIT,
        'max-camera-orbit': BANCO_AUTO_ORBIT_LIMIT,
      };

  return createElement('div', { style: { position: 'relative', width: size, height: size, pointerEvents: allowOrbit ? 'auto' : 'none' } },
    !loaded && createElement('div', { style: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' } }, fallback),
    ready && createElement('model-viewer', {
      ref: viewer,
      alt: name,
      orientation,
      ...(animationName ? { 'animation-name': animationName, autoplay: true } : {}),
      loading: 'lazy',
      reveal: 'auto',
      'interaction-prompt': 'none',
      ...(allowOrbit && loaded ? {
        'camera-controls': true,
        'touch-action': 'none',
        'disable-pan': true,
        'disable-zoom': true,
      } : {}),
      ...camera,
      ...(bancoCamera ? bancoCameraOptions : {}),
      ...(frontAngle === undefined ? {} : { 'camera-orbit': `${frontAngle}deg 75deg 2.60m` }),
      style: {
        position: 'absolute',
        top: offset,
        left: offset,
        width: viewerSize,
        height: viewerSize,
        opacity: loaded ? 1 : 0,
        pointerEvents: allowOrbit && loaded ? 'auto' : 'none',
        cursor: allowOrbit && loaded ? 'grab' : undefined,
        touchAction: allowOrbit && loaded ? 'none' : undefined,
        background: 'transparent',
        '--progress-bar-height': '0px',
      },
    }),
  );
}

function getModelAsset(idKey: string, nameKey: string) {
  return FRAMED_MODELS.get(idKey) ?? FRAMED_MODELS.get(nameKey) ?? MODELS.get(idKey) ?? MODELS.get(nameKey);
}

export function getDigimonModelAsset(characterId: string, name: string) {
  return getModelAsset(getDigimonModelKey(characterId), getDigimonModelKey(name));
}

export function IdleDigimonAvatar({ characterId, name, size, fallback, framedScale = 1, bancoStage, fitIdleModel, allowOrbit }: IdleDigimonAvatarProps) {
  const idKey = getDigimonModelKey(characterId);
  const nameKey = getDigimonModelKey(name ?? '');
  const framedModel = FRAMED_MODELS.get(idKey) ?? FRAMED_MODELS.get(nameKey);
  const model = getModelAsset(idKey, nameKey);
  if (!model) return fallback;
  const sizeAdjustment = MODEL_SCALE_ADJUSTMENTS.get(idKey) ?? MODEL_SCALE_ADJUSTMENTS.get(nameKey) ?? 1;
  const uri = Asset.fromModule(model).uri;
  const framed = framedModel !== undefined;
  const isTokomon = idKey === 'tokomon' || nameKey === 'tokomon';
  const isFlamedramon = idKey === 'flamedramon' || nameKey === 'flamedramon';
  // The Flamedramon asset was exported lying along the depth axis.
  const orientation = isFlamedramon ? '0deg 90deg 0deg' : undefined;
  const measuredScale = fitIdleModel
    ? getDigimonPreviewScale(idKey, nameKey)
    : bancoStage ? getBancoModelScale(bancoStage, idKey, nameKey) : undefined;
  return (
    <IdleModel
      key={uri}
      uri={uri}
      name={name ?? characterId}
      size={size}
      fallback={fallback}
      framed={framed}
      scale={measuredScale ?? framedScale * sizeAdjustment}
      bancoCamera={measuredScale !== undefined}
      allowOrbit={allowOrbit}
      frontAngle={isTokomon ? 0 : undefined}
      orientation={orientation}
      animationName='idle'
    />
  );
}

export function StaticAssetModel({ asset, name, size, fallback }: StaticAssetModelProps) {
  const uri = Asset.fromModule(asset).uri;
  return <IdleModel key={uri} uri={uri} name={name} size={size} fallback={fallback} framed={false} scale={1} animationName={false} />;
}
