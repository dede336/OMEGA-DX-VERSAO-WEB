import { Asset } from 'expo-asset';
import { useEffect, useRef, useState } from 'react';
import { getDigimonModelAsset } from './IdleDigimonAvatar.web';
import type { ScanCrystalProps } from './ScanCrystal';

const TAMER_CRYSTALS: Record<string, number> = {
  tamer_tai: require('../assets/models/scan/Bit_Losango_Tai.glb'),
  tamer_matt: require('../assets/models/scan/Bit_Losango_Matt.glb'),
  tamer_sora: require('../assets/models/scan/Bit_Losango_Sora.glb'),
  tamer_mimi: require('../assets/models/scan/Bit_Losango_Mimi.glb'),
  tamer_kari: require('../assets/models/scan/Bit_Losango_Kari.glb'),
  tamer_tk: require('../assets/models/scan/Bit_Losango_TK.glb'),
};

export function ScanCrystal({ characterId, name, tamerId, imageUri, size, fallback }: ScanCrystalProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const capsule = Asset.fromModule(TAMER_CRYSTALS[tamerId ?? ''] ?? TAMER_CRYSTALS.tamer_matt).uri;
  const modelAsset = getDigimonModelAsset(characterId, name);
  const model = modelAsset === undefined ? undefined : Asset.fromModule(modelAsset).uri;

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setReady(false);
    if (!visible) return;
    const element = canvas.current;
    if (!element) return;

    let active = true;
    let destroy: (() => void) | undefined;
    void import('./scanCrystalScene').then(({ mountScanCrystal }) => {
      if (active) {
        destroy = mountScanCrystal(element, { capsule, model, imageUri, size }, setReady);
      }
    }).catch(() => {
      if (active) setReady(false);
    });
    return () => {
      active = false;
      destroy?.();
    };
  }, [visible, capsule, model, imageUri, size]);

  return (
    <div ref={host} style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {visible && <canvas
        key={`${capsule}:${model ?? ''}:${imageUri ?? ''}`}
        ref={canvas}
        role="img"
        aria-label={name}
        style={{ position: 'absolute', inset: 0, width: size, height: size, opacity: ready ? 1 : 0, pointerEvents: 'none' }}
      />}
      {!ready && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
          {fallback}
        </div>
      )}
    </div>
  );
}
