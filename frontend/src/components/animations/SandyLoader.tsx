import Lottie from 'lottie-react';
import sandyAnimation from '@/assets/animations/sandy.json';

export function SandyLoader() {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <div className="h-32 w-32">
          <Lottie animationData={sandyAnimation} loop autoplay style={{ width: '100%', height: '100%' }} />
        </div>
        <p className="text-sm text-muted-foreground">Preparing your architecture workspace…</p>
      </div>
    </div>
  );
}

