import { act, renderHook } from '@testing-library/react';
import { useWalkthroughStream } from './useWalkthroughStream';
import { useWalkthroughStore } from '../store/walkthrough.store';
import { walkthroughService } from '../services/walkthrough.service';
import type { WalkthroughStreamEvent } from '../types/walkthrough';

vi.mock('../services/walkthrough.service', () => ({
  walkthroughService: {
    streamWalkthrough: vi.fn(),
  },
}));

const mockStream = walkthroughService.streamWalkthrough as unknown as ReturnType<
  typeof vi.fn
>;

/** Capture the onEvent callback the hook wires up, so the test can drive
 * server events (a step arriving) exactly as the SSE reader would. */
let capturedOnEvent: ((e: WalkthroughStreamEvent) => void) | null = null;
const abort = vi.fn();

beforeEach(() => {
  mockStream.mockReset();
  abort.mockReset();
  capturedOnEvent = null;
  mockStream.mockImplementation((_sessionId, onEvent) => {
    capturedOnEvent = onEvent;
    return { abort } as unknown as AbortController;
  });
  act(() => useWalkthroughStore.getState().reset());
});

describe('useWalkthroughStream', () => {
  it('opens the stream once and keeps it open across status changes (the core bug)', () => {
    // A live 'generating' session: initialize() maps it to 'streaming'.
    act(() =>
      useWalkthroughStore.setState({
        sessionId: 'sess-1',
        status: 'streaming',
        isGenerationDone: false,
        steps: [],
      }),
    );

    renderHook(() => useWalkthroughStream('sess-1'));
    expect(mockStream).toHaveBeenCalledTimes(1);

    // First step arrives → the store flips status streaming→playing. Previously
    // this re-ran the effect, aborting + reopening the SSE (which the backend
    // read as an interruption). The stream must stay open — no second call.
    act(() =>
      capturedOnEvent?.({
        type: 'step',
        step: { stepIndex: 0, narration: 'Step one.' },
      }),
    );
    expect(useWalkthroughStore.getState().status).toBe('playing');
    expect(mockStream).toHaveBeenCalledTimes(1);
    expect(abort).not.toHaveBeenCalled();

    // Any later action (pause, checkpoint, ask) must also not reopen the stream.
    act(() => useWalkthroughStore.getState().pause());
    expect(useWalkthroughStore.getState().status).toBe('paused');
    act(() => useWalkthroughStore.setState({ status: 'checkpoint' }));
    expect(mockStream).toHaveBeenCalledTimes(1);
    expect(abort).not.toHaveBeenCalled();
  });

  it('does not open a stream for an already-finished session', () => {
    act(() =>
      useWalkthroughStore.setState({
        sessionId: 'sess-2',
        status: 'playing',
        isGenerationDone: true,
        steps: [{ stepIndex: 0, narration: 'done' }],
      }),
    );

    renderHook(() => useWalkthroughStream('sess-2'));
    expect(mockStream).not.toHaveBeenCalled();
  });

  it('waits for initialize() then opens exactly once on the loading→streaming transition', () => {
    // Mount while initialize() is still resolving (status 'loading').
    act(() =>
      useWalkthroughStore.setState({
        sessionId: 'sess-3',
        status: 'loading',
        isGenerationDone: false,
        steps: [],
      }),
    );
    renderHook(() => useWalkthroughStream('sess-3'));
    expect(mockStream).not.toHaveBeenCalled();

    // getSession resolves → 'streaming' → the stream opens.
    act(() => useWalkthroughStore.setState({ status: 'streaming' }));
    expect(mockStream).toHaveBeenCalledTimes(1);

    // Subsequent transition must not open a second stream.
    act(() => useWalkthroughStore.setState({ status: 'playing' }));
    expect(mockStream).toHaveBeenCalledTimes(1);
  });

  it('aborts the stream on unmount', () => {
    act(() =>
      useWalkthroughStore.setState({
        sessionId: 'sess-4',
        status: 'streaming',
        isGenerationDone: false,
        steps: [],
      }),
    );
    const { unmount } = renderHook(() => useWalkthroughStream('sess-4'));
    expect(mockStream).toHaveBeenCalledTimes(1);

    unmount();
    expect(abort).toHaveBeenCalledTimes(1);
  });
});
