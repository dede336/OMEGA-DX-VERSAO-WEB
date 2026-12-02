import { createElement, useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import type { IdleDigimonAvatarProps } from './IdleDigimonAvatar';

const MODELS = new Map<string, number>([
  ['agumonx', require('../assets/models/agumon-x.glb')],
  ['blackagumonx', require('../assets/models/black-agumon-x.glb')],
  ['piyomon', require('../assets/models/piyomon.glb')],
]);

function characterKey(name: string) {
  const key = name.toLowerCase().replace(/x[\s-]*antibody/g, 'x').replace(/[^a-z0-9]/g, '');
  return key === 'biyomon' ? 'piyomon' : key;
}

let viewerRegistration: Promise<unknown> | undefined;

function IdleModel({ uri, name, size, fallback }: { uri: string; name: string; size: number; fallback: IdleDigimonAvatarProps['fallback'] }) {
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

  return createElement('div', { style: { position: 'relative', width: size, height: size, pointerEvents: 'none' } },
    !loaded && createElement('div', { style: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' } }, fallback),
    ready && createElement('model-viewer', {
      ref: viewer,
      alt: name,
      'animation-name': 'idle',
      autoplay: true,
      loading: 'lazy',
      reveal: 'auto',
      'interaction-prompt': 'none',
      'camera-orbit': '25deg 75deg auto',
      style: { width: size, height: size, opacity: loaded ? 1 : 0, background: 'transparent' },
    }),
  );
}

export function IdleDigimonAvatar({ characterId, name, size, fallback }: IdleDigimonAvatarProps) {
  const model = MODELS.get(characterKey(characterId)) ?? MODELS.get(characterKey(name ?? ''));
  if (!model) return fallback;
  const uri = Asset.fromModule(model).uri;
  return <IdleModel key={uri} uri={uri} name={name ?? characterId} size={size} fallback={fallback} />;
}
