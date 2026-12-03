import { Asset } from 'expo-asset';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { DigifarmIslandProps } from './DigifarmIsland';
import { createDigiFarmDecorationScene } from './digifarmDecorationScene';
import type { createDigifarmRenderer } from './digifarmRenderer';

const ISLAND = require('../assets/models/digifarm/digifarm-island.glb');
const ISLAND_WITH_DECORATIONS = require('../assets/models/digifarm/digifarm-decorations.glb');

const SUN = require('../assets/images/farm-sky/sol.webp');
const CLOUD = require('../assets/images/farm-sky/nuvem.webp');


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

const CLOUD_LAYOUT = [
  [4, 42, 22, 0.63, 106], [32, 14, 17, 0.43, 138], [62, 59, 30, 0.68, 161],
  [86, 22, 19, 0.60, 120], [24, 71, 16, 0.42, 142], [73, 8, 12, 0.34, 151],
  [48, 30, 24, 0.50, 174], [99, 56, 20, 0.47, 126], [9, 12, 16, 0.38, 193],
  [56, 5, 17, 0.46, 189], [40, 65, 27, 0.52, 206], [94, 16, 31, 0.53, 199],
] as const;
const OVERCAST = 'linear-gradient(180deg, #566679 0%, #8296a6 68%, #c6d4d8 100%)';
const NIGHT_OVERCAST = 'linear-gradient(180deg, #172436 0%, #3b4d61 100%)';

export default function DigifarmIsland({
  size, farmHour, weather, onError, decorations, tamerId, actors, eggs, incubatorAsset,
}: DigifarmIslandProps) {
  const isNight = farmHour < 5 || farmHour >= 20;
  const isDawn = farmHour >= 5 && farmHour < 6;
  const isDusk = farmHour >= 19 && farmHour < 20;
  const storm = weather === 'rain';
  const sky = storm ? (isNight ? NIGHT_OVERCAST : OVERCAST) : isNight ? NIGHT_SKY : isDawn ? DAWN_SKY : isDusk ? DUSK_SKY : DAY_SKY;
  const sunlight = Math.max(0, Math.min(1, (farmHour - 5) / 15));
  const sunLeft = 13 + sunlight * 74;
  const sunTop = 34 - Math.sin(Math.PI * sunlight) * 24;
  const cloudCount = (isNight ? 3 : isDawn ? 5 : isDusk ? 6 : farmHour < 12 ? 7 : 9) + (storm ? 3 : weather === 'snow' ? 2 : 0);
  const cloud = Asset.fromModule(CLOUD).uri;
  const { t } = useLanguage();
  const canvas = useRef<HTMLCanvasElement>(null);
  const cloudLayer = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<ReturnType<typeof createDigifarmRenderer> | null>(null);
  const errorHandler = useRef(onError);
  errorHandler.current = onError;
  const [ready, setReady] = useState(false);
  const house = decorations?.find((decoration) => decoration.type === 'house') ?? DEFAULT_HOUSE_ANCHOR;

  useEffect(() => {
    let disposed = false;
    let runtime: ReturnType<typeof createDigifarmRenderer> | undefined;
    void import('./digifarmRenderer').then(({ createDigifarmRenderer: mount }) => {
      if (disposed || !canvas.current) return;
      runtime = mount(canvas.current, (horizon, opacity, overhead) => {
        const layer = cloudLayer.current;
        if (!layer) return;
        layer.style.top = `${overhead * 12}%`;
        layer.style.height = `${horizon + (65 - horizon) * overhead}%`;
        layer.style.zIndex = overhead > 0.45 ? '1' : '0';
        layer.style.opacity = String(opacity * (1 - overhead * 0.3));
      }, () => errorHandler.current());
      setScene(runtime);
    }).catch(() => { if (!disposed) errorHandler.current(); });
    return () => { disposed = true; runtime?.dispose(); };
  }, []);

  useEffect(() => { scene?.resize(size); }, [scene, size]);
  useEffect(() => { scene?.setHour(farmHour); }, [scene, farmHour]);
  useEffect(() => { scene?.setActors(actors); }, [scene, actors]);
  useEffect(() => { scene?.setNests(incubatorAsset, eggs, house); }, [scene, incubatorAsset, eggs, house]);

  useEffect(() => {
    const renderer = scene;
    if (!renderer) return;
    const controller = new AbortController();
    const load = async () => {
      if (!decorations?.length) return renderer.setIsland(Asset.fromModule(ISLAND).uri);
      const uri = Asset.fromModule(ISLAND_WITH_DECORATIONS).uri;
      try {
        const response = await fetch(uri, { signal: controller.signal });
        if (!response.ok) throw new Error('DigiFarm asset unavailable');
        const data = await response.arrayBuffer();
        if (controller.signal.aborted) return false;
        const url = URL.createObjectURL(createDigiFarmDecorationScene(data, decorations, tamerId));
        try {
          return await renderer.setIsland(url);
        } finally {
          URL.revokeObjectURL(url);
        }
      } catch (error) {
        if (controller.signal.aborted) return false;
        return renderer.setIsland(Asset.fromModule(ISLAND).uri);
      }
    };
    void load().then((loaded) => {
      if (!controller.signal.aborted && loaded) setReady(true);
    }).catch(() => { if (!controller.signal.aborted) errorHandler.current(); });
    return () => controller.abort();
  }, [scene, decorations, tamerId]);

  return (
    <div style={{ position: 'relative', width: size, height: size, overflow: 'hidden', background: sky }}>
      <style>{`
        @keyframes omega-farm-cloud-drift {
          from { transform: translate3d(-13%, 1%, 0); }
          to { transform: translate3d(16%, -3%, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .omega-farm-cloud { animation: none !important; }
        }
      `}</style>
      {!isNight && !storm && (
        <img src={Asset.fromModule(SUN).uri} alt="" draggable={false} style={{
          position: 'absolute', width: '22%', left: `${sunLeft}%`, top: `${sunTop}%`,
          transform: 'translate(-50%, -50%)', filter: isDusk ? 'saturate(1.16)' : undefined, pointerEvents: 'none',
        }} />
      )}
      <div ref={cloudLayer} aria-hidden="true" style={{
        position: 'absolute', top: 0, width: '100%', height: '28%', pointerEvents: 'none',
      }}>
        {CLOUD_LAYOUT.slice(0, cloudCount).map(([left, top, width, opacity, duration], index) => (
          <div key={index} className="omega-farm-cloud" style={{
            position: 'absolute', left: `${left - width / 2}%`, top: `${top}%`,
            width: `${width * (storm ? 1.48 : 1)}%`,
            opacity: opacity * (isNight ? 0.55 : 0.95),
            animation: `omega-farm-cloud-drift ${duration}s ease-in-out ${-(index + 1) * 13}s infinite alternate`,
          }}>
            <img src={cloud} alt="" draggable={false} style={{
              display: 'block', width: '100%', transform: `translateY(-47%) scale(${index % 2 ? -1 : 1}, ${storm ? 1.3 : 0.86})`,
              filter: storm ? 'grayscale(1) brightness(.55) contrast(.74) blur(2px)'
                : isNight ? 'brightness(.69) sepia(.22) hue-rotate(165deg) blur(1.4px)'
                  : isDusk ? 'sepia(.20) blur(1.5px)' : 'blur(1.4px)',
            }} />
          </div>
        ))}
      </div>
      <canvas ref={canvas} aria-label="DigiFarm" style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%',
        cursor: ready ? 'grab' : 'wait', touchAction: 'none',
      }} />
      {ready && (
        <div style={{ display: 'flex', gap: 6, position: 'absolute', bottom: 13, right: 13, zIndex: 2 }}>
          {(['front', 'top'] as const).map((view) => (
            <button key={view} type="button" onClick={() => scene?.view(view)}
              style={{ color: '#e2f7df', background: '#102c37', border: '1px solid #587f77', borderRadius: 5, padding: '6px 9px', cursor: 'pointer', fontSize: 11 }}>
              {t(view === 'front' ? 'farm.frontView' : 'farm.topView')}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const DEFAULT_HOUSE_ANCHOR = { type: 'house', x: 0.48, y: 0.38 };
