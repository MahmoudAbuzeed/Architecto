import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { LiveRoom } from '@/types/lamma-ops';
import { clearCache } from '@/lib/request-cache';

const rooms = vi.fn();
vi.mock('@/services/lamma/moderation.service', () => ({
  lammaModerationService: { rooms: (...a: unknown[]) => rooms(...a) },
}));
vi.mock('@/services/lamma/ops.service', () => ({ lammaOpsService: { closeRoom: vi.fn() } }));

import LammaLiveRoomsPage from './LammaLiveRoomsPage';

const room = (patch: Partial<LiveRoom> = {}): LiveRoom => ({
  id: 'r1',
  code: '123456',
  title: 'سهرة',
  lang: 'ar-EG',
  visibility: 'PRIVATE',
  status: 'IN_MATCH',
  createdAt: '2026-12-17T10:00:00Z',
  lastActivityAt: '2026-12-17T10:05:00Z',
  closedAt: null,
  host: { id: 'h', name: 'Host', username: null },
  members: 4,
  match: { id: 'm', kind: 'ROOM', startedAt: null, quiz: { id: 'q1', title: 'عواصم' } },
  listed: true,
  callActive: true,
  ...patch,
});

describe('LammaLiveRoomsPage', () => {
  beforeEach(() => {
    clearCache();
    rooms.mockReset();
  });

  it('lists private rooms with a Watch link, and an Aflam match by its mode', async () => {
    rooms.mockResolvedValue({
      items: [
        room(),
        room({
          id: 'r2',
          code: '654321',
          listed: false,
          match: { id: 'm2', kind: 'ROOM', startedAt: null, quiz: null, mode: { id: 'x', slug: 'aflam', name: 'أفلام' } },
        }),
      ],
      total: 2,
      page: 0,
      pageSize: 30,
    });
    render(
      <MemoryRouter>
        <LammaLiveRoomsPage />
      </MemoryRouter>,
    );
    expect(await screen.findByText('عواصم')).toBeTruthy();
    expect(screen.getByText('أفلام')).toBeTruthy();
    expect(screen.getByText('not on home')).toBeTruthy();
    const links = screen.getAllByRole('link', { name: /Watch/ }).map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/admin/lamma/live/r1/watch', '/admin/lamma/live/r2/watch']);
  });
});
