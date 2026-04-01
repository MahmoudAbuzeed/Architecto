import { useCallback, useEffect, useRef, useState } from 'react';
import type { ControlConfig, ControlValues, SimulationState } from '../types';

function getDefaultValues(controls: ControlConfig[]): ControlValues {
  const values: ControlValues = {};
  for (const control of controls) {
    if (control.type !== 'button') {
      values[control.id] = control.default;
    }
  }
  return values;
}

interface UseSimulationOptions {
  controls: ControlConfig[];
  totalSteps?: number;
  autoPlay?: boolean;
  tickInterval?: number; // ms per tick at 1x speed
  loop?: boolean;
}

export function useSimulation({
  controls,
  totalSteps = 0,
  autoPlay = false,
  tickInterval = 800,
  loop = true,
}: UseSimulationOptions) {
  const [values, setValues] = useState<ControlValues>(() => getDefaultValues(controls));
  const [state, setState] = useState<SimulationState>({
    isPlaying: autoPlay,
    speed: 1,
    currentStep: 0,
    totalSteps,
    tick: 0,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const updateValue = useCallback((id: string, value: number | boolean | string) => {
    setValues((prev) => ({ ...prev, [id]: value }));
  }, []);

  const play = useCallback(() => {
    setState((s) => ({ ...s, isPlaying: true }));
  }, []);

  const pause = useCallback(() => {
    setState((s) => ({ ...s, isPlaying: false }));
  }, []);

  const togglePlay = useCallback(() => {
    setState((s) => ({ ...s, isPlaying: !s.isPlaying }));
  }, []);

  const reset = useCallback(() => {
    setState((s) => ({ ...s, currentStep: 0, tick: 0, isPlaying: false }));
  }, []);

  const stepForward = useCallback(() => {
    setState((s) => {
      const next = s.currentStep + 1;
      if (next >= s.totalSteps && !loop) {
        return { ...s, currentStep: s.totalSteps - 1, isPlaying: false };
      }
      return { ...s, currentStep: next % Math.max(s.totalSteps, 1), tick: s.tick + 1 };
    });
  }, [loop]);

  const stepBackward = useCallback(() => {
    setState((s) => ({
      ...s,
      currentStep: Math.max(0, s.currentStep - 1),
      tick: s.tick + 1,
    }));
  }, []);

  const setSpeed = useCallback((speed: number) => {
    setState((s) => ({ ...s, speed }));
  }, []);

  const setTotalSteps = useCallback((total: number) => {
    setState((s) => ({ ...s, totalSteps: total }));
  }, []);

  // Tick loop
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (state.isPlaying && state.totalSteps > 0) {
      const interval = tickInterval / state.speed;
      intervalRef.current = setInterval(() => {
        setState((s) => {
          const next = s.currentStep + 1;
          if (next >= s.totalSteps && !loop) {
            return { ...s, currentStep: s.totalSteps - 1, isPlaying: false };
          }
          return { ...s, currentStep: next % s.totalSteps, tick: s.tick + 1 };
        });
      }, interval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [state.isPlaying, state.speed, state.totalSteps, tickInterval, loop]);

  // Update totalSteps when it changes from props
  useEffect(() => {
    if (totalSteps > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState((s) => s.totalSteps === totalSteps ? s : { ...s, totalSteps });
    }
  }, [totalSteps]);

  return {
    values,
    state,
    updateValue,
    play,
    pause,
    togglePlay,
    reset,
    stepForward,
    stepBackward,
    setSpeed,
    setTotalSteps,
  };
}
