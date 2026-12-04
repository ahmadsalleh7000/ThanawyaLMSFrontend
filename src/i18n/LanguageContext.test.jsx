import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getInitialLanguage, LanguageProvider, useLanguage } from './LanguageContext';

function Probe() {
  const { language, t, toggleLanguage } = useLanguage();
  return (
    <button type="button" onClick={toggleLanguage}>
      {language}:{t('courses')}
    </button>
  );
}

describe('LanguageProvider', () => {
  it('starts in Arabic when the visitor has not chosen a language', () => {
    localStorage.removeItem('language');
    expect(getInitialLanguage()).toBe('ar');
  });

  it('switches direction and copy, and remembers the choice', async () => {
    localStorage.setItem('language', 'ar');
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>,
    );
    expect(screen.getByRole('button')).toHaveTextContent('ar:الدورات');
    expect(document.documentElement).toHaveAttribute('dir', 'rtl');

    await act(() => screen.getByRole('button').click());

    expect(await screen.findByText('en:Courses')).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('dir', 'ltr');
    expect(document.documentElement).toHaveAttribute('lang', 'en');
    expect(localStorage.getItem('language')).toBe('en');
  });
});
