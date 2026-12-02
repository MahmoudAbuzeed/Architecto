import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render } from '@testing-library/react';
import type { MediaRef } from '@/types/lamma';
import { MediaPicker } from './MediaPicker';
import { EditorContext, type EditorApi } from './editor-context';
import { defaultDoc } from './formats';

describe('MediaPicker', () => {
  it('hands a finished upload to the latest handler, keeping what was typed meanwhile', async () => {
    let finish: (ref: MediaRef) => void = () => undefined;
    const api: EditorApi = {
      doc: defaultDoc('PICTURE_BOX'),
      lang: 'ar-EG',
      readOnly: false,
      quizId: 'q1',
      update: () => undefined,
      upload: () => new Promise<MediaRef>((resolve) => (finish = resolve)),
    };
    const first = vi.fn();
    const second = vi.fn();
    const ui = (onChange: typeof first) => (
      <EditorContext.Provider value={api}>
        <MediaPicker kind="image" value={undefined} onChange={onChange} />
      </EditorContext.Provider>
    );
    const { container, rerender } = render(ui(first));
    const file = new File(['x'], 'p.png', { type: 'image/png' });
    fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [file] } });

    // The admin typed while it uploaded: the form re-rendered with a newer handler.
    rerender(ui(second));
    const ref: MediaRef = { id: 'm1', assetId: 'a1', kind: 'image' };
    await act(async () => finish(ref));

    expect(second).toHaveBeenCalledWith('m1', ref);
    expect(first).not.toHaveBeenCalled();
  });
});
