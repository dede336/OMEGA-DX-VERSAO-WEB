import { createElement, useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import type { IdleDigimonAvatarProps, StaticAssetModelProps } from './IdleDigimonAvatar';

const MODELS = new Map<string, number>([
  ['agumonx', require('../assets/models/agumon-x.glb')],
  ['blackagumonx', require('../assets/models/black-agumon-x.glb')],
  ['piyomon', require('../assets/models/piyomon.glb')],
]);

const FRAMED_MODELS = new Map<string, number>([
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

const FRAMED_CAMERA = {
  'camera-target': '0m 0m 0m',
  'camera-orbit': '25deg 75deg 2.60m',
  'min-camera-orbit': 'auto auto 2.60m',
  'max-camera-orbit': 'auto auto 2.60m',
  'field-of-view': '36deg',
  'min-field-of-view': '36deg',
  'max-field-of-view': '36deg',
};

function characterKey(name: string) {
  const key = name.toLowerCase().replace(/x[\s-]*antibody/g, 'x').replace(/[^a-z0-9]/g, '');
  if (key === 'biyomon') return 'piyomon';
  if (key === 'imperialdramonfightermode') return 'imperialdramonfm';
  if (key === 'imperialdramonpaladinmode') return 'imperialdramonpm';
  if (key === 'fladramon') return 'flamedramon';
  if (key === 'lighdramon') return 'raidramon';
  if (key === 'blackimperialdramon') return 'blackimperialdramondm';
  return key.replace(/^((?:black)?imperialdramon)dragonmode$/, '$1dm');
}

let viewerRegistration: Promise<unknown> | undefined;

function IdleModel({ uri, name, size, fallback, framed, scale, animate = true }: {
  uri: string;
  name: string;
  size: number;
  fallback: IdleDigimonAvatarProps['fallback'];
  framed: boolean;
  scale: number;
  animate?: boolean;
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

  return createElement('div', { style: { position: 'relative', width: size, height: size, pointerEvents: 'none' } },
    !loaded && createElement('div', { style: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' } }, fallback),
    ready && createElement('model-viewer', {
      ref: viewer,
      alt: name,
      ...(animate ? { 'animation-name': 'idle', autoplay: true } : {}),
      loading: 'lazy',
      reveal: 'auto',
      'interaction-prompt': 'none',
      ...(framed ? FRAMED_CAMERA : { 'camera-orbit': '25deg 75deg auto' }),
      style: {
        position: 'absolute',
        top: offset,
        left: offset,
        width: viewerSize,
        height: viewerSize,
        opacity: loaded ? 1 : 0,
        background: 'transparent',
      },
    }),
  );
}

export function IdleDigimonAvatar({ characterId, name, size, fallback, framedScale = 1 }: IdleDigimonAvatarProps) {
  const idKey = characterKey(characterId);
  const nameKey = characterKey(name ?? '');
  const framedModel = FRAMED_MODELS.get(idKey) ?? FRAMED_MODELS.get(nameKey);
  const model = framedModel ?? MODELS.get(idKey) ?? MODELS.get(nameKey);
  if (!model) return fallback;
  const uri = Asset.fromModule(model).uri;
  const framed = framedModel !== undefined;
  return (
    <IdleModel
      key={uri}
      uri={uri}
      name={name ?? characterId}
      size={size}
      fallback={fallback}
      framed={framed}
      scale={framedScale}
    />
  );
}

export function StaticAssetModel({ asset, name, size, fallback }: StaticAssetModelProps) {
  const uri = Asset.fromModule(asset).uri;
  return <IdleModel key={uri} uri={uri} name={name} size={size} fallback={fallback} framed={false} scale={1} animate={false} />;
}
