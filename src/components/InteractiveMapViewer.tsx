import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { MapProject } from '../types/portfolio';
import { CartographicPlate } from './CartographicPlate';

interface InteractiveMapViewerProps {
  project: MapProject;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

export function InteractiveMapViewer({ project }: InteractiveMapViewerProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);

  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null
  );
  const stageRef = useRef<HTMLDivElement | null>(null);

  const hasPairedImages = Boolean(project.beforeImage && project.afterImage);
  const supportsComparisonDemo =
    hasPairedImages || project.id === 'plate-02-remote-sensing';

  // Reset zoom and pan when switching projects
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setCompareMode(false);
    setSliderPos(50);
  }, [project.id]);

  // Esc closes fullscreen mode
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [fullscreen]);

  const clampZoom = useCallback((next: number) => {
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(next.toFixed(2))));
  }, []);

  const handleZoomIn = () => {
    setZoom((prev) => clampZoom(prev + 0.5));
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const next = clampZoom(prev - 0.5);
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (compareMode) return;
    if (!fullscreen && zoom === 1 && e.deltaY > 0) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom((prev) => {
      const next = clampZoom(prev + delta);
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compareMode || zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const limitX = (zoom - 1) * 320;
    const limitY = (zoom - 1) * 200;
    setPan({
      x: Math.max(-limitX, Math.min(limitX, dragStartRef.current.panX + dx)),
      y: Math.max(-limitY, Math.min(limitY, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const viewerContent = (
    <div
      className={`flex flex-col overflow-hidden rounded-xl border border-white/[0.1] bg-[#0A1221] ${
        fullscreen ? 'fixed inset-4 z-[70] shadow-2xl sm:inset-8' : 'w-full'
      }`}
    >
      {/* Inspection canvas */}
      <div
        ref={stageRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={() => {
          if (compareMode) return;
          if (zoom > 1) handleReset();
          else setZoom(2);
        }}
        className={`relative w-full select-none overflow-hidden bg-[#080F1C] ${
          fullscreen ? 'flex-1' : 'aspect-[16/10]'
        } ${
          !compareMode && zoom > 1
            ? dragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : compareMode
              ? 'cursor-ew-resize'
              : 'cursor-zoom-in'
        }`}
      >
        {compareMode && supportsComparisonDemo ? (
          <div className="relative h-full w-full">
            {/* After / Right Layer */}
            <div className="absolute inset-0">
              <CartographicPlate
                project={project}
                imageSrc={project.afterImage}
                comparisonVariant="after"
                preserveFullFrame={Boolean(project.afterImage)}
                showSlotCaption={false}
              />
            </div>

            {/* Before / Left Layer clipped smoothly */}
            <div
              className="absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <CartographicPlate
                project={project}
                imageSrc={project.beforeImage}
                comparisonVariant="before"
                preserveFullFrame={Boolean(project.beforeImage)}
                showSlotCaption={false}
              />
            </div>

            {/* Divider line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#20D8E8]"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#20D8E8] bg-[#080F1C]/92 text-[#F4F7FB]">
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Corner labels */}
            <div className="pointer-events-none absolute left-4 top-4 rounded bg-[#080F1C]/82 px-2.5 py-1 font-mono text-[11px] text-[#F4F7FB]">
              {project.comparisonLabels?.before ?? 'Before (Baseline)'}
            </div>
            <div className="pointer-events-none absolute right-4 top-4 rounded bg-[#080F1C]/82 px-2.5 py-1 font-mono text-[11px] text-[#20D8E8]">
              {project.comparisonLabels?.after ?? 'After (Comparison)'}
            </div>

            {/* Accessible range input controlling split */}
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              aria-label="Compare before and after map states"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
        ) : (
          <div
            className={`h-full w-full ${
              dragging ? '' : 'transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]'
            }`}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
          >
            <CartographicPlate
              project={project}
              preserveFullFrame={Boolean(project.image)}
              showSlotCaption={zoom === 1}
            />
          </div>
        )}
      </div>

      {/* Viewer controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0D1526] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={compareMode || zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/[0.08] text-[#F4F7FB] transition-colors hover:border-white/25 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={compareMode || zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/[0.08] text-[#F4F7FB] transition-colors hover:border-white/25 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={compareMode || (zoom === 1 && pan.x === 0 && pan.y === 0)}
            aria-label="Reset zoom"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/[0.08] px-3 text-xs font-medium text-[#C6D0DE] transition-colors hover:border-white/25 hover:text-[#F4F7FB] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
          <span className="ml-2 font-mono text-xs tabular-nums text-[#9AA7B8]">
            {compareMode ? 'Compare' : `${Math.round(zoom * 100)}%`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {supportsComparisonDemo && (
            <button
              type="button"
              onClick={() => {
                setCompareMode((prev) => !prev);
                handleReset();
              }}
              aria-pressed={compareMode}
              className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border px-3 text-xs font-medium transition-colors ${
                compareMode
                  ? 'border-[#20D8E8]/60 bg-[#20D8E8]/12 text-[#20D8E8]'
                  : 'border-white/[0.1] text-[#C6D0DE] hover:border-white/25 hover:text-[#F4F7FB]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{hasPairedImages ? 'Before / After' : 'Comparison Slider'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setFullscreen((prev) => !prev)}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border border-white/[0.1] px-3 text-xs font-medium text-[#F4F7FB] transition-colors hover:border-white/25 hover:bg-white/[0.06]"
          >
            {fullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Fullscreen</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {fullscreen && (
        <div
          aria-hidden="true"
          onClick={() => setFullscreen(false)}
          className="fixed inset-0 z-[65] bg-[#040912]/90 backdrop-blur-sm"
        />
      )}
      {viewerContent}
    </>
  );
}
