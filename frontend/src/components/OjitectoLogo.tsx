import { LottieDogLogo } from '@/components/animations/LottieDogLogo';

type OjitectoLogoProps = Readonly<{
  className?: string;
  size?: number;
}>;

/**
 * Architecto logo wrapper: uses the animated brain logo everywhere.
 */
export function OjitectoLogo({ className, size = 56 }: OjitectoLogoProps) {
  return <LottieDogLogo className={className} size={size} />;
}
