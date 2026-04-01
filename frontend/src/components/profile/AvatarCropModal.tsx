import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut } from 'lucide-react';

const CROP_SIZE = 280;
// const CIRCLE_R = CROP_SIZE / 2;
const OUTPUT_SIZE = 512; // Output resolution

interface AvatarCropModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageSrc: string;
  onApply: (blob: Blob) => void;
}

export function AvatarCropModal({
  open,
  onOpenChange,
  imageSrc,
  onApply,
}: AvatarCropModalProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [baseScale, setBaseScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [imgNaturalSize, setImgNaturalSize] = useState({ width: 0, height: 0 });
  const dragStart = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Calculate base scale to fit image into crop circle when loaded
  const handleImageLoad = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    setImgNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
    const minDim = Math.min(img.naturalWidth, img.naturalHeight);
    const fitScale = CROP_SIZE / minDim;
    setBaseScale(fitScale);
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!containerRef.current) return;
      setIsDragging(true);
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        posX: position.x,
        posY: position.y,
      };
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    [position],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      setPosition({
        x: dragStart.current.posX + (e.clientX - dragStart.current.x),
        y: dragStart.current.posY + (e.clientY - dragStart.current.y),
      });
    },
    [isDragging],
  );

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setScale((prev) => Math.min(3, Math.max(0.5, prev - e.deltaY * 0.002)));
  }, []);

  const handleApply = useCallback(() => {
    const img = imgRef.current;
    if (!img || !img.complete) return;

    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clip to circle
    const outR = OUTPUT_SIZE / 2;
    ctx.beginPath();
    ctx.arc(outR, outR, outR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const totalScale = baseScale * scale;
    const imgW = img.naturalWidth * totalScale;
    const imgH = img.naturalHeight * totalScale;

    // Image center in crop viewport
    const cx = CROP_SIZE / 2 + position.x;
    const cy = CROP_SIZE / 2 + position.y;

    // Map from crop viewport to source image
    const ratio = OUTPUT_SIZE / CROP_SIZE;
    const drawX = (cx - imgW / 2) * ratio;
    const drawY = (cy - imgH / 2) * ratio;
    const drawW = imgW * ratio;
    const drawH = imgH * ratio;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    canvas.toBlob(
      (blob) => {
        if (blob) onApply(blob);
        onOpenChange(false);
      },
      'image/png',
      0.95,
    );
  }, [scale, baseScale, position, onApply, onOpenChange]);

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPosition({ x: 0, y: 0 });
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setScale(1);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBaseScale(1);
    }
  }, [open]);

  const totalScale = baseScale * scale;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[380px]" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Resize & position your photo</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Drag to reposition, use the slider or scroll to resize.
        </p>

        <div
          ref={containerRef}
          className="relative mx-auto rounded-full overflow-hidden border-2 border-primary/30 bg-muted select-none touch-none cursor-grab active:cursor-grabbing"
          style={{ width: CROP_SIZE, height: CROP_SIZE }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onWheel={handleWheel}
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt="Crop preview"
            className="absolute pointer-events-none max-w-none"
            onLoad={handleImageLoad}
            style={{
              width: imgNaturalSize.width ? imgNaturalSize.width * totalScale : 'auto',
              height: imgNaturalSize.height ? imgNaturalSize.height * totalScale : 'auto',
              left: CROP_SIZE / 2 + position.x,
              top: CROP_SIZE / 2 + position.y,
              transform: 'translate(-50%, -50%)',
            }}
            draggable={false}
          />
          <div
            className="absolute inset-0 rounded-full border-2 border-dashed border-white/50 pointer-events-none"
            style={{ boxShadow: 'inset 0 0 0 2px rgba(0,0,0,0.2)' }}
            aria-hidden
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Resize</label>
          <div className="flex items-center gap-3">
            <ZoomOut className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.05}
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="flex-1 h-2 rounded-full appearance-none bg-muted accent-primary"
            />
            <ZoomIn className="h-4 w-4 text-muted-foreground shrink-0" />
          </div>
          <p className="text-xs text-center text-muted-foreground">{Math.round(scale * 100)}%</p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleApply}>Apply</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
