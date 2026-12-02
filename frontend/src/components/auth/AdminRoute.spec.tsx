import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AdminRoute } from './AdminRoute';
import { useAuthStore } from '@/store/auth.store';
import { tokenStorage } from '@/lib/tokenStorage';
import type { User } from '@/types';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/admin/*" element={<AdminRoute><div>admin page</div></AdminRoute>} />
        <Route path="/dashboard" element={<div>dashboard</div>} />
        <Route path="/login" element={<div>login</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('AdminRoute', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({ user: null, isAuthenticated: false, isLoading: false });
  });

  it('waits for the profile on a reload instead of bouncing to the dashboard', () => {
    vi.spyOn(tokenStorage, 'getAccessToken').mockReturnValue('token');
    useAuthStore.setState({ user: null, isAuthenticated: true, isLoading: true });
    renderAt('/admin/lamma/review');
    expect(screen.queryByText('dashboard')).not.toBeInTheDocument();
    expect(screen.queryByText('admin page')).not.toBeInTheDocument();
  });

  it('opens the page once the profile says admin', () => {
    vi.spyOn(tokenStorage, 'getAccessToken').mockReturnValue('token');
    useAuthStore.setState({
      user: { id: 'u1', email: 'a@b.c', isAdmin: true } as User,
      isAuthenticated: true,
      isLoading: false,
    });
    renderAt('/admin/lamma/review');
    expect(screen.getByText('admin page')).toBeInTheDocument();
  });

  it('sends a non-admin to the dashboard', () => {
    vi.spyOn(tokenStorage, 'getAccessToken').mockReturnValue('token');
    useAuthStore.setState({
      user: { id: 'u1', email: 'a@b.c', isAdmin: false } as User,
      isAuthenticated: true,
      isLoading: false,
    });
    renderAt('/admin/lamma');
    expect(screen.getByText('dashboard')).toBeInTheDocument();
  });

  it('sends a signed-out visitor to the login page', () => {
    vi.spyOn(tokenStorage, 'getAccessToken').mockReturnValue(null);
    renderAt('/admin/lamma');
    expect(screen.getByText('login')).toBeInTheDocument();
  });
});
