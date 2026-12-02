'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const MapPreview = dynamic(() => import('./MapPreview').then((mod) => mod.MapPreview), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      style={{
        display: 'grid',
        width: '100%',
        height: '100%',
        minHeight: '280px',
        placeItems: 'center',
        borderRadius: '1rem',
        background: 'var(--paper)',
        color: 'var(--muted)',
        fontSize: '0.85rem',
      }}
    >
      Loading map…
    </div>
  ),
});

export function DetailMap({ position, title }) {
  const mapFrameRef = useRef(null);
  const [shouldLoadMap, setShouldLoadMap] = useState(false);

  useEffect(() => {
    const mapFrame = mapFrameRef.current;
    if (!mapFrame || shouldLoadMap) return undefined;

    if (!('IntersectionObserver' in window)) {
      const fallbackTimer = window.setTimeout(() => setShouldLoadMap(true), 0);
      return () => window.clearTimeout(fallbackTimer);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;

      setShouldLoadMap(true);
      observer.disconnect();
    }, { rootMargin: '300px 0px' });

    observer.observe(mapFrame);
    return () => observer.disconnect();
  }, [shouldLoadMap]);

  return (
    <div ref={mapFrameRef} style={{ width: '100%', height: '100%' }}>
      {shouldLoadMap ? (
        <MapPreview position={position} title={title} />
      ) : (
        <div
          role="status"
          style={{
            display: 'grid',
            width: '100%',
            height: '100%',
            minHeight: '280px',
            placeItems: 'center',
            borderRadius: '1rem',
            background: 'var(--paper)',
            color: 'var(--muted)',
            fontSize: '0.85rem',
          }}
        >
          Map preview loads as you approach.
        </div>
      )}
    </div>
  );
}
