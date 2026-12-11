import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import StatusBanner, { summarize } from '../components/StatusBanner';
import { Modal } from '../components/ui';
import { useDebounce } from '../hooks/useDebounce';
import { usePageTitle } from '../hooks/usePageTitle';

describe('summarize (status banner logic)', () => {
  it('reports the worst state present', () => {
    expect(summarize({}).tone).toBe('neutral');
    expect(summarize({ operational: 3 })).toEqual({ tone: 'green', text: 'All systems operational' });
    expect(summarize({ operational: 2, degraded: 1 }).tone).toBe('amber');
    expect(summarize({ operational: 1, degraded: 1, outage: 2 })).toEqual({
      tone: 'red',
      text: 'Outage: 2 services down',
    });
    expect(summarize({ operational: 1, maintenance: 1 }).tone).toBe('sky');
    expect(summarize({ outage: 1 }).text).toBe('Outage: 1 service down');
  });
  it('renders accessibly', () => {
    render(<StatusBanner counts={{ operational: 2 }} />);
    expect(screen.getByRole('status')).toHaveTextContent('All systems operational');
  });
});

describe('useDebounce', () => {
  it('only updates after the delay', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), { initialProps: { v: 'a' } });
    rerender({ v: 'ab' });
    rerender({ v: 'abc' });
    expect(result.current).toBe('a');
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(result.current).toBe('a');
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe('abc');
    vi.useRealTimers();
  });
});

describe('usePageTitle', () => {
  it('sets and formats the document title', () => {
    renderHook(() => usePageTitle('Incidents'));
    expect(document.title).toBe('Incidents · PulseBoard');
    renderHook(() => usePageTitle(undefined));
    expect(document.title).toBe('PulseBoard');
  });
});

describe('Modal', () => {
  it('closes on Escape and via the close button', async () => {
    const onClose = vi.fn();
    render(
      <Modal title="Demo" onClose={onClose}>
        <p>body</p>
      </Modal>
    );
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: /close/i }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
