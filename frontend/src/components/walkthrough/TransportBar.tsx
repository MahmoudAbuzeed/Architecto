import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TransportBarProps {
  isPlaying: boolean;
  canPrev: boolean;
  canNext: boolean;
  isMuted: boolean;
  gender: 'male' | 'female';
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReplay: () => void;
  onToggleMute: () => void;
  onToggleGender: () => void;
}

export function TransportBar({
  isPlaying,
  canPrev,
  canNext,
  isMuted,
  gender,
  onPlayPause,
  onPrev,
  onNext,
  onReplay,
  onToggleMute,
  onToggleGender,
}: TransportBarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.4, ease: 'easeOut' }}
      className="pointer-events-auto flex items-center gap-1 rounded-full border border-border/60 bg-background/85 px-2 py-1.5 shadow-2xl backdrop-blur-xl"
      role="toolbar"
      aria-label="Walkthrough transport"
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={onPrev}
        disabled={!canPrev}
        aria-label="Previous step"
        className="h-9 w-9 rounded-full"
      >
        <SkipBack className="h-4 w-4" />
      </Button>

      <Button
        variant="default"
        size="icon"
        onClick={onPlayPause}
        aria-label={isPlaying ? 'Pause' : 'Play'}
        className="h-11 w-11 rounded-full shadow-md"
      >
        {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onNext}
        disabled={!canNext}
        aria-label="Next step"
        className="h-9 w-9 rounded-full"
      >
        <SkipForward className="h-4 w-4" />
      </Button>

      <div className="mx-1 h-6 w-px bg-border/60" aria-hidden />

      <Button
        variant="ghost"
        size="icon"
        onClick={onReplay}
        aria-label="Replay current step"
        className="h-9 w-9 rounded-full"
      >
        <RotateCcw className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleMute}
        aria-label={isMuted ? 'Unmute' : 'Mute'}
        className={cn('h-9 w-9 rounded-full', isMuted && 'text-muted-foreground')}
      >
        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={onToggleGender}
        disabled={isMuted}
        aria-label="Toggle voice"
        className="h-9 rounded-full px-3 text-[11px] font-medium tracking-wide"
      >
        {gender === 'male' ? 'PUCK' : 'KORE'}
      </Button>
    </motion.div>
  );
}
