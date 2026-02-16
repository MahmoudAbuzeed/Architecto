import Lottie from 'lottie-react';
import brainLogoAnimation from '@/assets/animations/brain.json';

export function LottieDogLogo({ className, size = 96 }: Readonly<{ className?: string; size?: number }>) {
  return (
    <div
      className={className}
      style={{ width: size, height: size }}
    >
      <Lottie animationData={brainLogoAnimation} loop autoplay style={{ width: '100%', height: '100%' }} />
    </div>
  );
}

