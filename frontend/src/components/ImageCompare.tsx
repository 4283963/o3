import { useState, useRef, useEffect, useCallback } from 'react';
import type { BeadPhoto } from '@/types';
import type { BeadAnalysisResult, BeadInfo } from '@/services/api';
import { getUploadUrl } from '@/services/api';

interface ImageCompareProps {
  photo: BeadPhoto;
  analysis?: BeadAnalysisResult | null;
}

export default function ImageCompare({ photo, analysis }: ImageCompareProps) {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [zoom, setZoom] = useState({ x: 50, y: 50, active: false });
  const [imgSize, setImgSize] = useState({ width: 0, height: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const originalUrl = photo.original_path ? getUploadUrl(photo.original_path) : '';
  const correctedUrl = photo.corrected_path ? getUploadUrl(photo.corrected_path) : '';
  const displayUrl = correctedUrl || originalUrl;

  const handleImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setImgSize({ width: img.naturalWidth, height: img.naturalHeight });
    setIsLoading(false);
  }, []);

  useEffect(() => {
    setIsLoading(true);
  }, [displayUrl]);

  const handleSliderMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const percent = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, percent)));
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    handleSliderMove(e.clientX);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) handleSliderMove(e.clientX);
    };
    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleSliderMove]);

  const handleZoomMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setZoom({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const outlierIndices = new Set(analysis?.outliers?.map((o) => o.index) || []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-400" />
            <span className="text-sm font-medium text-gray-600">原图</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-jade-500" />
            <span className="text-sm font-medium text-jade-700">校正后</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {photo.gray_card_detected && (
            <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium border border-green-200">
              灰卡已识别
            </span>
          )}
          {analysis && (
            <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium border border-amber-200">
              检测到 {analysis.count} 颗珠子
            </span>
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative w-full aspect-[4/3] bg-cream-100 rounded-xl overflow-hidden shadow-soft cursor-crosshair select-none"
        onMouseMove={handleZoomMove}
        onMouseLeave={() => setZoom((z) => ({ ...z, active: false }))}
      >
        <div className="absolute inset-0">
          <img
            src={originalUrl}
            alt="原图"
            className="w-full h-full object-contain"
            draggable={false}
            onLoad={handleImageLoad}
          />
        </div>
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
        >
          {displayUrl && (
            <img
              src={displayUrl}
              alt="校正后"
              className="w-full h-full object-contain"
              draggable={false}
            />
          )}
        </div>

        {analysis && analysis.beads.length > 0 && !isLoading && (
          <BeadMarkers
            beads={analysis.beads}
            outlierIndices={outlierIndices}
            containerRef={containerRef}
            imgSize={imgSize}
          />
        )}

        <div
          className="absolute top-0 bottom-0 w-1 bg-white shadow-lg cursor-ew-resize z-10"
          style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
          onMouseDown={handleMouseDown}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center border-2 border-jade-500">
            <div className="flex gap-0.5">
              <div className="w-0.5 h-4 bg-jade-500 rounded" />
              <div className="w-0.5 h-4 bg-jade-500 rounded" />
            </div>
          </div>
        </div>

        {zoom.active && (
          <>
            <div
              className="absolute w-32 h-32 border-2 border-white rounded-full pointer-events-none opacity-80 shadow-lg z-10"
              style={{
                left: `${zoom.x}%`,
                top: `${zoom.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />
            <div
              className="absolute w-48 h-48 rounded-full overflow-hidden border-4 border-white shadow-elevated pointer-events-none z-10"
              style={{
                left: `${zoom.x + 15}%`,
                top: `${zoom.y + 15}%`,
                transform: 'translate(0, -50%)',
              }}
            >
              <div
                className="w-full h-full bg-cover"
                style={{
                  backgroundImage: `url(${displayUrl || originalUrl})`,
                  backgroundSize: '400%',
                  backgroundPosition: `${zoom.x}% ${zoom.y}%`,
                }}
              />
            </div>
          </>
        )}
      </div>

      <div className="bg-cream-50 rounded-xl p-4 border border-cream-200">
        <h4 className="text-sm font-semibold text-jade-800 mb-3">色彩偏差分析</h4>
        <div className="grid grid-cols-4 gap-4">
          <DeviationBar label="R 偏差" value={photo.dev_r} color="#ef4444" />
          <DeviationBar label="G 偏差" value={photo.dev_g} color="#22c55e" />
          <DeviationBar label="B 偏差" value={photo.dev_b} color="#3b82f6" />
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">色温</div>
            <div className="text-lg font-semibold text-jade-700">
              {photo.color_temp ? `${photo.color_temp.toFixed(0)}K` : '—'}
            </div>
          </div>
        </div>
      </div>

      {analysis && (
        <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
          <h4 className="text-sm font-semibold text-amber-800 mb-3">🔍 珠子色差检测结果</h4>
          <div className="grid grid-cols-3 gap-4 mb-3">
            <div className="text-center">
              <div className="text-xs text-amber-600 mb-1">检测珠子数</div>
              <div className="text-2xl font-bold text-amber-800">{analysis.count}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-amber-600 mb-1">色调标准差</div>
              <div className="text-2xl font-bold text-amber-800">{analysis.hue_std}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-amber-600 mb-1">色差较大</div>
              <div className="text-2xl font-bold text-red-600">{analysis.outliers?.length || 0}</div>
            </div>
          </div>
          {analysis.outliers && analysis.outliers.length > 0 && (
            <div className="text-xs text-red-600 bg-red-50 rounded-lg p-2 border border-red-100">
              ⚠️ 发现 {analysis.outliers.length} 颗珠子色调偏差较大，已用红圈标记
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BeadMarkers({
  beads,
  outlierIndices,
  containerRef,
  imgSize,
}: {
  beads: BeadInfo[];
  outlierIndices: Set<number>;
  containerRef: React.RefObject<HTMLDivElement>;
  imgSize: { width: number; height: number };
}) {
  const [offset, setOffset] = useState({ x: 0, y: 0, scale: 1 });

  useEffect(() => {
    const updateOffset = () => {
      if (!containerRef.current || imgSize.width === 0) return;
      const container = containerRef.current;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      const iw = imgSize.width;
      const ih = imgSize.height;
      const scale = Math.min(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      setOffset({
        x: (cw - dw) / 2,
        y: (ch - dh) / 2,
        scale,
      });
    };

    updateOffset();
    window.addEventListener('resize', updateOffset);
    return () => window.removeEventListener('resize', updateOffset);
  }, [containerRef, imgSize]);

  return (
    <>
      {beads.map((bead, idx) => {
        const isOutlier = outlierIndices.has(idx);
        const cx = offset.x + bead.center_x * offset.scale;
        const cy = offset.y + bead.center_y * offset.scale;
        const r = bead.radius * offset.scale;

        return (
          <div
            key={idx}
            className="absolute rounded-full pointer-events-none z-5"
            style={{
              left: `${(cx / containerRef.current!.clientWidth) * 100}%`,
              top: `${(cy / containerRef.current!.clientHeight) * 100}%`,
              width: `${(r * 2 / containerRef.current!.clientWidth) * 100}%`,
              paddingTop: `${(r * 2 / containerRef.current!.clientHeight) * 100}%`,
              transform: 'translate(-50%, -50%)',
              border: isOutlier ? '3px solid #ef4444' : '2px solid rgba(34, 197, 94, 0.6)',
              boxShadow: isOutlier ? '0 0 12px rgba(239, 68, 68, 0.5)' : 'none',
            }}
          />
        );
      })}
    </>
  );
}

function DeviationBar({ label, value, color }: { label: string; value: number | null; color: string }) {
  const absVal = value ? Math.abs(value) : 0;
  const pct = Math.min(absVal, 50);
  const isPositive = (value || 0) > 0;

  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium" style={{ color }}>
          {value !== null ? `${isPositive ? '+' : ''}${value.toFixed(1)}%` : '—'}
        </span>
      </div>
      <div className="h-2 bg-cream-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color, opacity: 0.7 }}
        />
      </div>
    </div>
  );
}
