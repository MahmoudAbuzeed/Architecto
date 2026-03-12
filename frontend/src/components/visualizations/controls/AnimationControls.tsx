import { memo } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
} from 'lucide-react';
import type { SimulationState } from '../types';

interface AnimationControlsProps {
  state: SimulationState;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2, 3];

export const AnimationControls = memo(function AnimationControls({
  state,
  onTogglePlay,
  onStepForward,
  onStepBackward,
  onReset,
  onSpeedChange,
}: AnimationControlsProps) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 rounded-lg border border-border/40">
      {/* Playback controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={onReset}
          className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          title="Reset"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onStepBackward}
          className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          title="Step back"
        >
          <SkipBack className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onTogglePlay}
          className="p-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          title={state.isPlaying ? 'Pause' : 'Play'}
        >
          {state.isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" />
          )}
        </button>
        <button
          onClick={onStepForward}
          className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          title="Step forward"
        >
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Progress */}
      {state.totalSteps > 0 && (
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="flex-1 h-1 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{
                width: `${((state.currentStep + 1) / state.totalSteps) * 100}%`,
              }}
            />
          </div>
          <span className="text-[10px] font-mono text-muted-foreground tabular-nums whitespace-nowrap">
            {state.currentStep + 1}/{state.totalSteps}
          </span>
        </div>
      )}

      {/* Speed selector */}
      <div className="flex items-center gap-1 ml-auto">
        {SPEED_OPTIONS.map((speed) => (
          <button
            key={speed}
            onClick={() => onSpeedChange(speed)}
            className={`
              px-1.5 py-0.5 text-[10px] font-mono rounded transition-colors
              ${state.speed === speed
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted'
              }
            `}
          >
            {speed}x
          </button>
        ))}
      </div>
    </div>
  );
});
