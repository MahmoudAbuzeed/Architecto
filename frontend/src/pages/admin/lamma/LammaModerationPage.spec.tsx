import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { BannedRow, WarnedRow } from '@/types/lamma-moderation';
import { clearCache } from '@/lib/request-cache';

const banned = vi.fn();
const warned = vi.fn();
const warn = vi.fn();
const ban = vi.fn();
const unban = vi.fn();
vi.mock('@/services/lamma/moderation.service', () => ({
  lammaModerationService: {
    banned: (...a: unknown[]) => banned(...a),
    warned: (...a: unknown[]) => warned(...a),
    warn: (...a: unknown[]) => warn(...a),
    ban: (...a: unknown[]) => ban(...a),
    unban: (...a: unknown[]) => unban(...a),
  },
}));
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import LammaModerationPage from './LammaModerationPage';

const blockedRow = (patch: Partial<BannedRow> = {}): BannedRow => ({
  id: 'u1',
  name: 'Sami',
  username: 'sami',
  avatarUrl: null,
  email: 'sami@example.com',
  banReason: 'شتائم في الغرفة',
  bannedAt: '2026-12-16T10:00:00Z',
  bannedBy: { id: 'a', name: 'Mahmoud' },
  warningCount: 2,
  ...patch,
});

const warnedRow = (patch: Partial<WarnedRow> = {}): WarnedRow => ({
  id: 'u2',
  name: 'Huda',
  username: null,
  avatarUrl: null,
  email: null,
  isBanned: false,
  bannedAt: null,
  warningCount: 1,
  lastWarnedAt: '2026-12-16T12:00:00Z',
  ...patch,
});

const renderPage = () =>
  render(
    <MemoryRouter>
      <LammaModerationPage />
    </MemoryRouter>,
  );

describe('LammaModerationPage', () => {
  beforeEach(() => {
    clearCache();
    for (const f of [banned, warned, warn, ban, unban]) f.mockReset();
    banned.mockResolvedValue({ items: [blockedRow()], total: 1, page: 0, pageSize: 30 });
    warned.mockResolvedValue({ items: [warnedRow()], total: 1, page: 0, pageSize: 30 });
  });

  it('lists blocked players with why, when and by whom, and unblocks one', async () => {
    unban.mockResolvedValue({});
    renderPage();
    expect(await screen.findByText('شتائم في الغرفة')).toBeTruthy();
    expect(screen.getByText('Mahmoud')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Unblock…' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Unblock' }));
    await waitFor(() => expect(unban).toHaveBeenCalledWith('u1'));
    await waitFor(() => expect(banned).toHaveBeenCalledTimes(2));
  });

  it('warns a warned player again, offering Block, and never blocks by itself', async () => {
    warn.mockResolvedValue({ warning: { id: 'w2' }, warningCount: 2 });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Warned' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Warn again…' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/warned once before/)).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: 'Block instead…' })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Abusive language' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send warning' }));
    await waitFor(() =>
      expect(warn).toHaveBeenCalledWith('u2', 'استخدام ألفاظ مسيئة أو شتائم في الغرفة.', undefined),
    );
    expect(ban).not.toHaveBeenCalled();
  });

  it('turns a warning into a block when the admin chooses to, keeping the reason', async () => {
    ban.mockResolvedValue({});
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Warned' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Warn again…' }));
    let dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/What they did/), { target: { value: 'again and again' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Block instead…' }));
    dialog = await screen.findByRole('dialog');
    expect((within(dialog).getByRole('textbox') as HTMLTextAreaElement).value).toBe('again and again');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Block' }));
    await waitFor(() => expect(ban).toHaveBeenCalledWith('u2', 'again and again', undefined));
    expect(warn).not.toHaveBeenCalled();
  });

  it('offers no Block instead to someone never warned before', async () => {
    warned.mockResolvedValue({ items: [], total: 0, page: 0, pageSize: 30 });
    banned.mockResolvedValue({ items: [], total: 0, page: 0, pageSize: 30 });
    renderPage();
    expect(await screen.findByText('Nobody is blocked.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Warned' }));
    expect(await screen.findByText('Nobody has been warned.')).toBeTruthy();
  });
});
