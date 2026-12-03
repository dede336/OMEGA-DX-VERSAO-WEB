import { Asset } from 'expo-asset';
import { createElement, useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { DigifarmIslandProps } from './DigifarmIsland';
import { createDigiFarmDecorationScene } from './digifarmDecorationScene';

const ISLAND = require('../assets/models/digifarm/digifarm-island.glb');
const ISLAND_WITH_DECORATIONS = require('../assets/models/digifarm/digifarm-decorations.glb');

const SUN = require('../assets/images/farm-sky/sol.webp');
const CLOUD = require('../assets/images/farm-sky/nuvem.webp');

const CAMERA_DISTANCE = '95%';
const DAWN_SKY = 'linear-gradient(180deg, #7469a5 0%, #c3a1c6 40%, #ffc597 75%, #ffebbd 100%)';
const DAY_SKY = 'linear-gradient(180deg, #68b9ec 0%, #bce8ff 67%, #edf9ff 100%)';
const DUSK_SKY = 'linear-gradient(180deg, #442f68 0%, #9b5685 38%, #f79569 76%, #ffca83 100%)';
const NIGHT_SKY = [
  ...Array.from({ length: 42 }, (_, index) => {
    const x = (index * 73 + 19) % 197 / 2;
    const y = (index * index * 31 + index * 17 + 8) % 193 / 2;
    const radius = index % 7 === 0 ? 1.25 : 0.72;
    const opacity = index % 4 === 0 ? 0.95 : 0.64;
    return `radial-gradient(circle at ${x}% ${y}%, rgba(226, 243, 255, ${opacity}) ${radius}px, transparent ${radius + 0.65}px)`;
  }),
  'linear-gradient(180deg, #081325 0%, #142b45 66%, #223e56 100%)',
].join(', ');

export default function DigifarmIsland({ size, farmHour, onError, decorations, tamerId }: DigifarmIslandProps) {
  const isNight = farmHour < 5 || farmHour >= 20;
  const isDawn = farmHour >= 5 && farmHour < 6;
  const isDusk = farmHour >= 19 && farmHour < 20;
  const sky = isNight ? NIGHT_SKY : isDawn ? DAWN_SKY : isDusk ? DUSK_SKY : DAY_SKY;
  const sunlight = Math.max(0, Math.min(1, (farmHour - 5) / 15));
  const sunLeft = 13 + sunlight * 74;
  const sunTop = 34 - Math.sin(Math.PI * sunlight) * 24;
  const cloud = Asset.fromModule(CLOUD).uri;
  const { t } = useLanguage();
  const viewer = useRef<HTMLElement>(null);
  const [registered, setRegistered] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    void import('@google/model-viewer').then(
      () => { if (mounted) setRegistered(true); },
      () => { if (mounted) onError(); },
    );
    return () => { mounted = false; };
  }, [onError]);

  useEffect(() => {
    const element = viewer.current;
    if (!registered || !element) return;
    const ready = () => setLoaded(true);
    element.addEventListener('load', ready);
    element.addEventListener('error', onError);
    let objectUrl: string | undefined;
    const controller = new AbortController();
    if (decorations?.length) {
      const uri = Asset.fromModule(ISLAND_WITH_DECORATIONS).uri;
      void fetch(uri, { signal: controller.signal }).then(async (response) => {
        if (!response.ok) throw new Error('DigiFarm decoration asset could not be loaded');
        const data = await response.arrayBuffer();
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(createDigiFarmDecorationScene(data, decorations, tamerId));
        element.setAttribute('src', objectUrl);
      }).catch(() => {
        if (!controller.signal.aborted) element.setAttribute('src', Asset.fromModule(ISLAND).uri);
      });
    } else {
      element.setAttribute('src', Asset.fromModule(ISLAND).uri);
    }
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      element.removeEventListener('load', ready);
      element.removeEventListener('error', onError);
    };
  }, [registered, onError, decorations, tamerId]);

  return (
    <div style={{ position: 'relative', width: size, height: size, overflow: 'hidden', background: sky }}>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {!isNight && (
          <img src={Asset.fromModule(SUN).uri} alt="" draggable={false} style={{
            position: 'absolute', width: '22%', left: `${sunLeft}%`, top: `${sunTop}%`,
            transform: 'translate(-50%, -50%)', filter: isDusk ? 'saturate(1.16)' : undefined,
          }} />
        )}
        <img src={cloud} alt="" draggable={false} style={{
          position: 'absolute', width: '29%', top: '15%', left: '9%', opacity: isNight ? 0.20 : 0.85,
          filter: isNight ? 'brightness(.68) sepia(.15) hue-rotate(175deg)' : isDusk ? 'sepia(.37)' : undefined,
        }} />
        <img src={cloud} alt="" draggable={false} style={{
          position: 'absolute', width: '23%', top: '8%', right: '8%', transform: 'scaleX(-1)',
          opacity: isNight ? 0.15 : 0.65, filter: isNight ? 'brightness(.65)' : undefined,
        }} />
      </div>
      {registered && createElement('model-viewer', {
        ref: viewer,
        alt: 'DigiFarm',
        'camera-controls': true,
        'disable-pan': true,
        'touch-action': 'none',
        'interaction-prompt': 'none',
        'camera-target': '0m 0m 0m',
        'camera-orbit': `28deg 51deg ${CAMERA_DISTANCE}`,
        'min-camera-orbit': 'auto 0deg auto',
        'max-camera-orbit': 'auto 90deg auto',
        'min-field-of-view': '19deg',
        'max-field-of-view': '37deg',
        'field-of-view': '34deg',
        'tone-mapping': 'aces',
        exposure: isNight ? '0.80' : isDusk || isDawn ? '0.86' : '0.90',
        style: {
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          cursor: loaded ? 'grab' : 'wait', touchAction: 'none',
          '--progress-bar-height': '0px',
        },
      })}
      {loaded && (
        <div style={{ display: 'flex', gap: 6, position: 'absolute', bottom: 13, right: 13 }}>
          {(['front', 'top'] as const).map((view) => (
            <button
              key={view}
              type="button"
              onClick={() => viewer.current?.setAttribute('camera-orbit', view === 'front' ? `0deg 90deg ${CAMERA_DISTANCE}` : `0deg 0deg ${CAMERA_DISTANCE}`)}
              style={{ color: '#e2f7df', background: '#102c37', border: '1px solid #587f77', borderRadius: 5, padding: '6px 9px', cursor: 'pointer', fontSize: 11 }}
            >
              {t(view === 'front' ? 'farm.frontView' : 'farm.topView')}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
