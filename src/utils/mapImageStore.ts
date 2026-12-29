import { useEffect, useState } from 'react';

const DB_NAME = 'yousef-gis-map-images-v1';
const STORE_NAME = 'images';
const IDB_PREFIX = 'idb:';

const objectUrlCache = new Map<string, string>();
let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export function isIdbRef(src?: string): boolean {
  return Boolean(src && src.startsWith(IDB_PREFIX));
}

export function makeIdbRef(key: string): string {
  return `${IDB_PREFIX}${key}`;
}

export function getIdbKey(ref: string): string {
  return ref.slice(IDB_PREFIX.length);
}

/**
 * Compresses very large local images before storing inside IndexedDB so
 * hundreds of portfolio maps remain crisp while scrolling smoothly.
 */
async function compressToBlob(
  file: File,
  maxDim = 1600,
  quality = 0.84
): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return file;
  }
  return new Promise((resolve) => {
    const imgUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(imgUrl);
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      if (scale === 1 && file.size < 450_000) {
        resolve(file);
        return;
      }
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => resolve(blob ?? file),
        'image/webp',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(imgUrl);
      resolve(file);
    };
    img.src = imgUrl;
  });
}

export async function saveMapImageFile(key: string, file: File): Promise<string> {
  const blob = await compressToBlob(file);
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  const prevUrl = objectUrlCache.get(key);
  if (prevUrl) URL.revokeObjectURL(prevUrl);
  const nextUrl = URL.createObjectURL(blob);
  objectUrlCache.set(key, nextUrl);
  return makeIdbRef(key);
}

export async function loadMapImageUrl(ref: string): Promise<string | undefined> {
  if (!isIdbRef(ref)) return ref;
  const key = getIdbKey(ref);
  const cached = objectUrlCache.get(key);
  if (cached) return cached;
  try {
    const db = await openDb();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!blob) return undefined;
    const url = URL.createObjectURL(blob);
    objectUrlCache.set(key, url);
    return url;
  } catch {
    return undefined;
  }
}

export async function clearMapImageStore(): Promise<void> {
  for (const url of objectUrlCache.values()) {
    URL.revokeObjectURL(url);
  }
  objectUrlCache.clear();
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore storage clear errors
  }
}

/**
 * Resolves regular URLs immediately and transparently loads `idb:` references
 * stored in IndexedDB with zero localStorage quota impact.
 */
export function useResolvedImage(src?: string): string | undefined {
  const [resolved, setResolved] = useState<string | undefined>(() => {
    if (!src) return undefined;
    if (!isIdbRef(src)) return src;
    return objectUrlCache.get(getIdbKey(src));
  });

  useEffect(() => {
    if (!src) {
      setResolved(undefined);
      return;
    }
    if (!isIdbRef(src)) {
      setResolved(src);
      return;
    }
    const cached = objectUrlCache.get(getIdbKey(src));
    if (cached) {
      setResolved(cached);
      return;
    }
    let cancelled = false;
    loadMapImageUrl(src).then((url) => {
      if (!cancelled) setResolved(url);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return resolved;
}
