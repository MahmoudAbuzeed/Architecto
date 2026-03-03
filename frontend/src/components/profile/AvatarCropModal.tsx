import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const CROP_SIZE = 280;
const CIRCLE_R = CROP_SIZE / 2;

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
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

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

  const handleApply = useCallback(() => {
    const img = imgRef.current;
    if (!img || !img.complete) return;

    const canvas = document.createElement('canvas');
    canvas.width = CROP_SIZE;
    canvas.height = CROP_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.arc(CIRCLE_R, CIRCLE_R, CIRCLE_R, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const imgW = img.naturalWidth;
    const imgH = img.naturalHeight;
    const r = CIRCLE_R / scale;
    const srcX = imgW / 2 - position.x / scale - r;
    const srcY = imgH / 2 - position.y / scale - r;
    const srcSize = 2 * r;
    ctx.drawImage(img, srcX, srcY, srcSize, srcSize, 0, 0, CROP_SIZE, CROP_SIZE);

    canvas.toBlob(
      (blob) => {
        if (blob) onApply(blob);
        onOpenChange(false);
      },
      'image/png',
      0.95,
    );
  }, [scale, position, onApply, onOpenChange]);

  useEffect(() => {
    if (!open) {
      setPosition({ x: 0, y: 0 });
      setScale(1);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[320px]">
        <DialogHeader>
          <DialogTitle>Position your photo</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Drag the image to center your face in the circle, then tap Apply.
        </p>

        <div
          ref={containerRef}
          className="relative mx-auto rounded-full overflow-hidden border-2 border-primary/30 bg-muted select-none touch-none"
          style={{ width: CROP_SIZE, height: CROP_SIZE }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt="Crop preview"
            className="absolute pointer-events-none max-w-none"
            style={{
              width: CROP_SIZE,
              height: CROP_SIZE,
              objectFit: 'cover',
              left: '50%',
              top: '50%',
              marginLeft: -CROP_SIZE / 2 + position.x,
              marginTop: -CROP_SIZE / 2 + position.y,
              transform: `scale(${scale})`,
              transformOrigin: 'center center',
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
          <label className="text-xs font-medium text-muted-foreground">Zoom</label>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="w-full h-2 rounded-full appearance-none bg-muted accent-primary"
          />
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
