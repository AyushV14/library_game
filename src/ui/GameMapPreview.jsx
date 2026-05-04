import { useEffect, useRef, useState } from 'react';

// Cache per-tab so opening multiple instructions pages doesn't re-fetch.
let cachedAssets = null;

async function loadMapAssets() {
  if (cachedAssets) return cachedAssets;

  const [tileset, mapData, tilesetData] = await Promise.all([
    loadImage('/assets/tiles/libassetpack-tiled.png'),
    fetch('/assets/tiles/library_main.tmj').then((r) => r.json()),
    fetch('/assets/tiles/libassetpack-tiled.tsj').then((r) => r.json()),
  ]);

  cachedAssets = { tileset, mapData, tilesetData };
  return cachedAssets;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Renders the library tilemap to a canvas at any scale, with optional glowing
// highlight zones positioned in absolute coordinates over the canvas. Used in
// the instructions panel to point at specific interactables.
export function GameMapPreview({ highlights = [], scale = 0.55 }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [mapSize, setMapSize] = useState({ w: 552, h: 624 });

  useEffect(() => {
    let mounted = true;

    loadMapAssets()
      .then(({ tileset, mapData, tilesetData }) => {
        if (!mounted) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const tileW = tilesetData.tilewidth;
        const tileH = tilesetData.tileheight;
        const tilesetCols = tilesetData.columns;
        const mapW = mapData.width * tileW;
        const mapH = mapData.height * tileH;

        canvas.width = Math.round(mapW * scale);
        canvas.height = Math.round(mapH * scale);
        setMapSize({ w: mapW, h: mapH });

        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.scale(scale, scale);

        for (const layer of mapData.layers) {
          if (layer.type !== 'tilelayer' || !layer.data) continue;
          for (let i = 0; i < layer.data.length; i++) {
            const gid = layer.data[i];
            if (gid === 0) continue;
            const tileId = gid - 1;
            const sx = (tileId % tilesetCols) * tileW;
            const sy = Math.floor(tileId / tilesetCols) * tileH;
            const dx = (i % layer.width) * tileW;
            const dy = Math.floor(i / layer.width) * tileH;
            ctx.drawImage(tileset, sx, sy, tileW, tileH, dx, dy, tileW, tileH);
          }
        }

        setReady(true);
      })
      .catch((err) => console.error('GameMapPreview: failed to render', err));

    return () => { mounted = false; };
  }, [scale]);

  return (
    <div
      className="map-preview"
      style={{
        width: Math.round(mapSize.w * scale),
        height: Math.round(mapSize.h * scale),
      }}
    >
      <canvas ref={canvasRef} className="map-preview-canvas" />
      {ready && highlights.map((h, i) => (
        <div
          key={`${h.x}-${h.y}-${i}`}
          className="map-preview-ring"
          style={{
            left: Math.round((h.x - 4) * scale),
            top: Math.round((h.y - 4) * scale),
            width: Math.round((h.w + 8) * scale),
            height: Math.round((h.h + 8) * scale),
          }}
        />
      ))}
    </div>
  );
}
