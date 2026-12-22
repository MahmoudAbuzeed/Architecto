import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Pager } from './ui';

describe('Pager', () => {
  it('says which rows are shown and goes to the page clicked', () => {
    const onPage = vi.fn();
    render(<Pager page={1} pageSize={30} total={100} onPage={onPage} />);
    expect(screen.getByText('31–60 of 100')).toBeTruthy();
    expect(screen.getByRole('button', { name: '2' }).getAttribute('aria-current')).toBe('page');
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    expect(onPage).toHaveBeenLastCalledWith(3);
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onPage).toHaveBeenLastCalledWith(0);
  });

  it('counts the rows really on a short page, and has no way past the ends', () => {
    const onPage = vi.fn();
    render(<Pager page={3} pageSize={30} total={100} shown={10} onPage={onPage} />);
    expect(screen.getByText('91–100 of 100')).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Next page' }).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    expect(onPage).not.toHaveBeenCalled();
  });

  it('shows only the count when everything fits on one page', () => {
    render(<Pager page={0} pageSize={30} total={12} shown={12} onPage={() => undefined} />);
    expect(screen.getByText('1–12 of 12')).toBeTruthy();
    expect(screen.queryByRole('navigation')).toBeNull();
  });
});
