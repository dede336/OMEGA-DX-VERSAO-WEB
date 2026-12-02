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

// These models need extra camera distance to fit their entire idle cycle.
const WIDE_ORBIT_MODELS = new Map<string, number>([
  ['dodomon', require('../assets/models/dodomon.glb')],
  ['dorugreymon', require('../assets/models/dorugreymon.glb')],
  ['gracenovamon', require('../assets/models/gracenovamon.glb')],
  ['apollomon', require('../assets/models/apollomon.glb')],
  ['coronamon', require('../assets/models/coronamon.glb')],
  ['firamon', require('../assets/models/firamon.glb')],
  ['flaremon', require('../assets/models/flaremon.glb')],
]);

const FRAMED_MODELS = new Map<string, number>([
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

function IdleModel({ uri, name, size, fallback, framed, scale, bancoCamera = false, wideOrbit = false, allowOrbit = false, frontAngle, orientation, animationName = 'idle' }: {
  uri: string;
  name: string;
  size: number;
  fallback: IdleDigimonAvatarProps['fallback'];
  framed: boolean;
  scale: number;
  bancoCamera?: boolean;
  wideOrbit?: boolean;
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
        'camera-orbit': wideOrbit ? '25deg 75deg 175%' : BANCO_AUTO_ORBIT,
        'max-camera-orbit': wideOrbit ? 'auto auto 190%' : BANCO_AUTO_ORBIT_LIMIT,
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
      ...(bancoCamera || wideOrbit ? bancoCameraOptions : {}),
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

export function IdleDigimonAvatar({ characterId, name, size, fallback, framedScale = 1, bancoStage, fitIdleModel, allowOrbit }: IdleDigimonAvatarProps) {
  const idKey = getDigimonModelKey(characterId);
  const nameKey = getDigimonModelKey(name ?? '');
  const framedModel = FRAMED_MODELS.get(idKey) ?? FRAMED_MODELS.get(nameKey);
  const wideOrbitModel = WIDE_ORBIT_MODELS.get(idKey) ?? WIDE_ORBIT_MODELS.get(nameKey);
  const model = framedModel ?? wideOrbitModel ?? MODELS.get(idKey) ?? MODELS.get(nameKey);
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
      wideOrbit={wideOrbitModel !== undefined}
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
