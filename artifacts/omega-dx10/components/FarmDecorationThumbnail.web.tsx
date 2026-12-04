import { useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import type { FarmDecorationThumbnailProps } from './FarmDecorationThumbnail';
import { hasDecorationModel, loadFarmDecorations } from './digifarmAssets.web';
import { createDigiFarmDecorationScene } from './digifarmDecorationScene';
import { StaticAssetView } from './IdleDigimonAvatar.web';

export default function FarmDecorationThumbnail({ type, name, tamerId }: FarmDecorationThumbnailProps) {
  const [uri, setUri] = useState<string>();
  useEffect(() => {
    setUri(undefined);
    if (!hasDecorationModel(type)) return;
    let cancelled = false;
    let url: string | undefined;
    void loadFarmDecorations().then((data) => {
      if (cancelled) return;
      url = URL.createObjectURL(createDigiFarmDecorationScene(data, [{ type, x: 0.5, y: 0.5 }], tamerId, false));
      setUri(url);
    }).catch(() => {});
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [type, tamerId]);

  if (uri) return <StaticAssetView uri={uri} name={name} size={40} />;
  return <div style={{ width: 40, height: 40, display: 'grid', placeItems: 'center' }} aria-hidden="true">
    <Feather name={type.startsWith('asfalto_') ? 'minus' : type.startsWith('fence') ? 'layout' : 'box'} size={22} color="#9ac2a9" />
  </div>;
}
