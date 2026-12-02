import { afterEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AdminSidebarNav } from './AdminSidebarNav';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AdminSidebarNav compact={false} />
    </MemoryRouter>,
  );
}

const menu = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}$`) });

describe('AdminSidebarNav', () => {
  afterEach(() => localStorage.clear());

  it('opens only the sub-menu of the current page', () => {
    renderAt('/admin/lamma/review');
    expect(screen.getByRole('link', { name: 'Packs to Review' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Daily Quiz' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument();
    // Sub-menus of one page are plain links, always shown.
    expect(screen.getAllByRole('link', { name: 'Overview' }).length).toBeGreaterThan(0);
  });

  it('closes the open sub-menu of a menu when another one opens', () => {
    renderAt('/admin/lamma/review');
    const lamma = document.getElementById('admin-nav-lamma') as HTMLElement;
    fireEvent.click(within(lamma).getByRole('button', { name: 'Engagement' }));
    expect(screen.getByRole('link', { name: 'Daily Quiz' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Packs to Review' })).not.toBeInTheDocument();
    fireEvent.click(within(lamma).getByRole('button', { name: 'Engagement' }));
    expect(screen.queryByRole('link', { name: 'Daily Quiz' })).not.toBeInTheDocument();
  });

  it('folds a whole menu and remembers it, but never hides the current page', () => {
    renderAt('/admin/lamma/review');
    fireEvent.click(menu('Architecto'));
    expect(document.getElementById('admin-nav-architecto')).toBeNull();
    expect(JSON.parse(localStorage.getItem('admin-nav-closed-sections') ?? '[]')).toEqual([
      'architecto',
    ]);
    fireEvent.click(menu('Lamma'));
    expect(document.getElementById('admin-nav-lamma')).not.toBeNull();
  });

  it('marks the current page', () => {
    renderAt('/admin/lamma/users/123');
    expect(screen.getByRole('link', { name: 'Players' })).toHaveClass('bg-sidebar-primary');
  });
});
