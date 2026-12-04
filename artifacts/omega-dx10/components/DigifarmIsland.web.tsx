import { Asset } from 'expo-asset';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { DigifarmIslandProps } from './DigifarmIsland';
import { createDigiFarmDecorationScene } from './digifarmDecorationScene';
import type { createDigifarmRenderer } from './digifarmRenderer';
import { hasDecorationModel, loadFarmDecorations } from './digifarmAssets.web';

const ISLAND = require('../assets/models/digifarm/digifarm-island.glb');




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

const OVERCAST = 'linear-gradient(180deg, #566679 0%, #8296a6 68%, #c6d4d8 100%)';
const NIGHT_OVERCAST = 'linear-gradient(180deg, #172436 0%, #3b4d61 100%)';

export default function DigifarmIsland({
  size, farmHour, season, weather, onError, decorations, tamerId, actors, eggs, incubatorAsset, preview, onPlacePosition,
}: DigifarmIslandProps) {
  const isNight = farmHour < 5 || farmHour >= 20;
  const isDawn = farmHour >= 5 && farmHour < 6;
  const isDusk = farmHour >= 19 && farmHour < 20;
  const storm = weather === 'rain';
  const sky = storm ? (isNight ? NIGHT_OVERCAST : OVERCAST) : isNight ? NIGHT_SKY : isDawn ? DAWN_SKY : isDusk ? DUSK_SKY : DAY_SKY;
  const { t } = useLanguage();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<ReturnType<typeof createDigifarmRenderer> | null>(null);
  const errorHandler = useRef(onError);
  errorHandler.current = onError;
  const [ready, setReady] = useState(false);
  const [rotateWhenZoomed, setRotateWhenZoomed] = useState(false);
  const modelDecorations = useMemo(() => decorations?.filter((item) => hasDecorationModel(item.type)), [decorations]);
  const legacyDecorations = useMemo(() => decorations?.filter((item) => !hasDecorationModel(item.type)) ?? [], [decorations]);
  const previewType = preview?.type;
  const pointerId = useRef<number | null>(null);
  const house = decorations?.find((decoration) => decoration.type === 'house') ?? DEFAULT_HOUSE_ANCHOR;

  useEffect(() => {
    let disposed = false;
    let runtime: ReturnType<typeof createDigifarmRenderer> | undefined;
    void import('./digifarmRenderer').then(({ createDigifarmRenderer: mount }) => {
      if (disposed || !canvas.current) return;
      runtime = mount(canvas.current, () => errorHandler.current());
      setScene(runtime);
    }).catch(() => { if (!disposed) errorHandler.current(); });
    return () => { disposed = true; runtime?.dispose(); };
  }, []);

  useEffect(() => { scene?.resize(size); }, [scene, size]);
  useEffect(() => { scene?.setHour(farmHour); }, [scene, farmHour]);
  useEffect(() => { scene?.setWeather(weather); }, [scene, weather]);
  useEffect(() => { scene?.setSeason(season); }, [scene, season]);
  useEffect(() => { scene?.setRotateWhenZoomed(rotateWhenZoomed); }, [scene, rotateWhenZoomed]);
  useEffect(() => { scene?.setActors(actors); }, [scene, actors]);
  useEffect(() => { scene?.setNests(incubatorAsset, eggs, house); }, [scene, incubatorAsset, eggs, house]);
  useEffect(() => { scene?.setLegacyDecorations(legacyDecorations); }, [scene, legacyDecorations]);
  useEffect(() => { scene?.setPreviewPosition(preview); }, [scene, preview]);
  useEffect(() => {
    scene?.setEditing(!!previewType);
    pointerId.current = null;
  }, [scene, previewType]);
  useEffect(() => {
    if (!scene) return;
    let cancelled = false;
    const load = async () => {
      if (!previewType || !hasDecorationModel(previewType)) return scene.setPreviewModel(previewType);
      const data = await loadFarmDecorations();
      if (cancelled) return;
      const url = URL.createObjectURL(createDigiFarmDecorationScene(data, [{ type: previewType, x: 0.5, y: 0.5 }], tamerId, false));
      try {
        await scene.setPreviewModel(previewType, url);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    void load().catch(() => {});
    return () => { cancelled = true; };
  }, [scene, previewType, tamerId]);

  function updatePlacement(event: PointerEvent<HTMLCanvasElement>) {
    const point = scene?.pickGround(event.clientX, event.clientY);
    if (point) onPlacePosition?.(point.x, point.y);
  }


  useEffect(() => {
    const renderer = scene;
    if (!renderer) return;
    const controller = new AbortController();
    const load = async () => {
      if (!modelDecorations?.length) return renderer.setIsland(Asset.fromModule(ISLAND).uri);
      try {
        const data = await loadFarmDecorations();
        if (controller.signal.aborted) return false;
        const url = URL.createObjectURL(createDigiFarmDecorationScene(data, modelDecorations, tamerId));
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
  }, [scene, modelDecorations, tamerId]);

  return (
    <div style={{ position: 'relative', width: size, height: size, overflow: 'hidden', background: sky }}>
      <canvas ref={canvas} aria-label="DigiFarm"
        onPointerDown={(event) => {
          if (!previewType || pointerId.current !== null) return;
          pointerId.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          updatePlacement(event);
        }}
        onPointerMove={(event) => {
          if (previewType && pointerId.current === event.pointerId) updatePlacement(event);
        }}
        onLostPointerCapture={() => { pointerId.current = null; }}
        style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%',
        cursor: ready ? (previewType ? 'crosshair' : 'grab') : 'wait', touchAction: 'none',
      }} />
      {ready && (
        <div style={{ display: 'flex', gap: 6, position: 'absolute', bottom: 13, right: 13, zIndex: 2 }}>
          {!previewType && (
            <button type="button" aria-pressed={rotateWhenZoomed} onClick={() => setRotateWhenZoomed((value) => !value)}
              style={{ color: '#e2f7df', background: rotateWhenZoomed ? '#285768' : '#102c37', border: '1px solid #587f77', borderRadius: 5, padding: '6px 9px', cursor: 'pointer', fontSize: 11 }}>
              {t(rotateWhenZoomed ? 'farm.pan' : 'farm.rotate', rotateWhenZoomed ? 'Arrastar' : 'Girar')}
            </button>
          )}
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
