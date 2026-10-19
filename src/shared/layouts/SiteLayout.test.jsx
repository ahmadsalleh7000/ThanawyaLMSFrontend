import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import SiteLayout from './SiteLayout';

const route = vi.hoisted(() => ({ pathname: '/courses', hash: '' }));
vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useLocation: () => route,
}));
vi.mock('../../i18n/LanguageContext', () => ({ useLanguage: () => ({ t: (key) => key }) }));
vi.mock('./SiteHeader', () => ({ default: () => null }));
vi.mock('./SiteFooter', () => ({ default: () => null }));
vi.mock('../ui/ConnectionStatus', () => ({ default: () => null }));

describe('SiteLayout navigation scrolling', () => {
  let frames;
  beforeEach(() => {
    route.pathname = '/courses';
    route.hash = '';
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (callback) => frames.push(callback));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('scrollTo', vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  const layout = () => <MemoryRouter><SiteLayout><h1>Page</h1></SiteLayout></MemoryRouter>;
  const flushFrames = () => act(() => frames.splice(0).forEach((callback) => callback()));

  it('starts new pages at the top without letting focus scroll past the header', () => {
    const view = render(layout());
    flushFrames();
    const focus = vi.spyOn(document.getElementById('main-content'), 'focus');
    window.scrollTo.mockClear();
    route.pathname = '/about';
    view.rerender(layout());
    flushFrames();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' });
  });

  it('keeps section links targeting their anchor instead of resetting to the top', () => {
    route.hash = '#details';
    const target = document.createElement('div');
    target.id = 'details';
    target.scrollIntoView = vi.fn();
    document.body.append(target);
    const view = render(layout());
    flushFrames();
    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' });
    view.unmount();
    target.remove();
  });
});
