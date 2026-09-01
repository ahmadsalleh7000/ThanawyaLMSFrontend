import { describe, expect, it, vi } from 'vitest';
import { trackUiEvent } from './analytics';

describe('UI analytics bridge', () => {
  it('emits a local event and forwards to an available data layer', () => {
    const listener = vi.fn();
    window.dataLayer = [];
    window.addEventListener('lms:analytics', listener);

    trackUiEvent('catalog_viewed', { courseCount: 4 });

    expect(listener.mock.calls[0][0].detail).toEqual({
      name: 'catalog_viewed',
      courseCount: 4,
    });
    expect(window.dataLayer).toContainEqual({ event: 'catalog_viewed', courseCount: 4 });
    window.removeEventListener('lms:analytics', listener);
    delete window.dataLayer;
  });
});
