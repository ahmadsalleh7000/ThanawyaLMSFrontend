import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEngagement } from '../../features/engagement';
import { useAuth } from '../../features/auth';
import { useTheme } from '../../features/theme/ThemeContext';
import { useLanguage } from '../../i18n/LanguageContext';
import GradeLottie from '../../features/home/components/GradeLottie';
import { isNavigationTargetActive } from '../lib/navigation';
import Icon from '../ui/Icon';
import BrandMark from '../ui/BrandMark';

function buildNavigation(t, user) {
  // A signed-in student's menu holds their daily pages; the academy pages are in the footer.
  if (user?.role === 'student')
    return [
      { path: '/', label: t('home'), icon: 'home' },
      { path: '/my-courses', label: t('myCourses'), icon: 'book' },
      { path: '/my-assessments', label: t('assessmentHub'), icon: 'check' },
      { path: '/planner', label: t('learningPlanner'), icon: 'calendar' },
      { path: '/courses', label: t('courses'), icon: 'search' },
    ];
  // A parent's menu leads to their children's progress, then what they can subscribe to.
  if (user?.role === 'parent')
    return [
      { path: '/', label: t('home'), icon: 'home' },
      { path: '/parent-dashboard', label: t('parentDashboard'), icon: 'users' },
      { path: '/courses', label: t('courses'), icon: 'book' },
      { path: '/learning-paths', label: t('learningPaths'), icon: 'award' },
      { path: '/subscriptions', label: t('subscriptions'), icon: 'wallet' },
    ];
  return [
    { path: '/', label: t('home'), icon: 'home' },
    { path: '/courses', label: t('courses'), icon: 'book' },
    { path: '/learning-paths', label: t('learningPaths'), icon: 'award' },
    { path: '/subscriptions', label: t('subscriptions'), icon: 'wallet' },
    { path: '/about', label: t('aboutAcademy'), icon: 'users' },
  ];
}

function buildHomeSectionNavigation(t) {
  return [
    { id: 'home', label: t('homeShortcutOverview') },
    { id: 'subscription', label: t('homeShortcutPricing') },
    { id: 'grades', label: t('homeShortcutGrades') },
    { id: 'courses', label: t('homeShortcutCourses') },
    { id: 'why-us', label: t('homeShortcutWhy') },
    { id: 'audience', label: t('homeShortcutAudience') },
    { id: 'start', label: t('homeShortcutStart') },
  ];
}

function getThemeToggleCopy(language, themePreference, theme) {
  const isArabic = language === 'ar';
  const current =
    themePreference === 'system'
      ? isArabic
        ? `النظام (${theme === 'dark' ? 'داكن' : 'فاتح'})`
        : `System (${theme})`
      : isArabic
        ? themePreference === 'dark'
          ? 'داكن'
          : 'فاتح'
        : themePreference;
  const next =
    themePreference === 'dark'
      ? isArabic
        ? 'النظام'
        : 'system mode'
      : themePreference === 'system'
        ? isArabic
          ? 'الفاتح'
          : 'light mode'
        : isArabic
          ? 'الداكن'
          : 'dark mode';

  return isArabic
    ? `الوضع الحالي: ${current}. التبديل إلى ${next}`
    : `Current theme: ${current}. Switch to ${next}`;
}

export default function SiteHeader() {
  const { t, language, toggleLanguage } = useLanguage();
  const { theme, themePreference, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { unreadCount = 0 } = useEngagement() || {};
  const location = useLocation();
  const accountMenuRef = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const links = buildNavigation(t, user);
  const homeSectionLinks = buildHomeSectionNavigation(t);
  const showHomeSections = location.pathname === '/' && !user;
  const isLearner = user && user.role !== 'teacher';
  const themeToggleLabel = getThemeToggleCopy(language, themePreference, theme);

  useEffect(() => {
    setMobileOpen(false);
    if (accountMenuRef.current) accountMenuRef.current.open = false;
  }, [location.pathname, location.search, location.hash]);

  const handleAccountSelection = (event) => {
    if (!event.target.closest('a, button')) return;
    if (accountMenuRef.current) accountMenuRef.current.open = false;
    setMobileOpen(false);
  };

  useEffect(() => {
    const updateHeader = () => setIsScrolled(window.scrollY > 12);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const closeOnEscape = (event) => event.key === 'Escape' && setMobileOpen(false);
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileOpen]);

  return (
    <header className={`header ${isScrolled ? 'header-scrolled' : ''}`}>
      <div className="container header-inner">
        <div className="brand-group">
          <Link to="/" className="brand">
            <BrandMark />
            <span className="brand-copy">
              <strong>{t('academyBrand')}</strong>
            </span>
          </Link>
          {showHomeSections && <GradeLottie tone="violet" className="header-tech-lottie" />}
        </div>

        {!user && (
          <Link to="/register" className="nav-login-button header-mobile-signup">
            {t('guestSignUp')}
          </Link>
        )}
        <button
          className="mobile-menu-button"
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={t('toggleMenu')}
          aria-expanded={mobileOpen}
          aria-controls="primary-navigation"
        >
          <span className="menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>

        <nav
          id="primary-navigation"
          aria-label={t('mainNavigation')}
          className={`nav ${mobileOpen ? 'nav-open' : ''}`}
        >
          <div className="nav-primary">
            {links.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={() =>
                  isNavigationTargetActive(item.path, location) ? 'nav-link active' : 'nav-link'
                }
              >
                <Icon name={item.icon} size={15} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
          <div className="nav-actions">
            <button
              onClick={toggleTheme}
              className="theme-toggle"
              type="button"
              aria-label={themeToggleLabel}
              title={themeToggleLabel}
            >
              <Icon
                name={themePreference === 'system' ? 'sunMoon' : theme === 'dark' ? 'sun' : 'moon'}
                size={16}
              />
            </button>
            <button
              onClick={toggleLanguage}
              className="language-toggle"
              type="button"
              dir={language === 'ar' ? 'ltr' : 'rtl'}
            >
              <Icon name="globe" size={16} />
              <span lang={language === 'en' ? 'ar' : 'en'}>
                {language === 'en' ? 'العربية' : 'EN'}
              </span>
            </button>
            {user ? (
              <div className="nav-account">
                {/* Teachers have no notifications or learner pages; those routes would bounce them. */}
                {isLearner && (
                  <NavLink
                    to="/notifications"
                    className="icon-link"
                    aria-label={t('notifications')}
                  >
                    {unreadCount > 0 && <span className="notification-dot" aria-hidden="true" />}
                    <Icon name="bell" size={18} />
                  </NavLink>
                )}
                <details ref={accountMenuRef} className="nav-user-menu">
                  <summary>
                    <span className="nav-user-avatar" aria-hidden="true">
                      {user.name?.trim().charAt(0).toUpperCase() || 'A'}
                    </span>
                    <span className="nav-user-copy">
                      <strong>{user.name}</strong>
                      <small>
                        {t({ parent: 'parent', teacher: 'instructor' }[user.role] || 'student')}
                      </small>
                    </span>
                    <span className="nav-user-chevron" aria-hidden="true">
                      ⌄
                    </span>
                  </summary>
                  <div className="nav-user-popover" onClick={handleAccountSelection}>
                    <NavLink to={isLearner ? '/dashboard' : '/teacher-dashboard'}>
                      <Icon name="dashboard" size={16} />
                      <span>{t('dashboard')}</span>
                    </NavLink>
                    {isLearner && (
                      <NavLink to="/my-courses">
                        <Icon name="book" size={16} />
                        <span>{t('myCourses')}</span>
                      </NavLink>
                    )}
                    {user.role === 'student' && (
                      <>
                        <NavLink to="/planner">
                          <Icon name="calendar" size={16} />
                          <span>{t('learningPlanner')}</span>
                        </NavLink>
                        <NavLink to="/calendar">
                          <Icon name="calendar" size={16} />
                          <span>{t('learningCalendar')}</span>
                        </NavLink>
                        <NavLink to="/my-assessments">
                          <Icon name="check" size={16} />
                          <span>{t('assessmentHub')}</span>
                        </NavLink>
                        <NavLink to="/saved-lessons">
                          <Icon name="bookmark" size={16} />
                          <span>
                            {language === 'ar'
                              ? 'دروسي المحفوظة وملاحظاتي'
                              : 'Saved lessons & notes'}
                          </span>
                        </NavLink>
                      </>
                    )}
                    {user.role === 'parent' && (
                      <NavLink to="/parent-dashboard">
                        <Icon name="users" size={16} />
                        <span>{t('parentDashboard')}</span>
                      </NavLink>
                    )}
                    <NavLink to="/saved-reading">
                      <Icon name="book" size={16} />
                      <span>{language === 'ar' ? 'مواد القراءة المحفوظة' : 'Saved reading'}</span>
                    </NavLink>
                    {isLearner && (
                      <>
                        <NavLink to="/profile">
                          <Icon name="user" size={16} />
                          <span>{t('profile')}</span>
                        </NavLink>
                        <NavLink to="/support">
                          <Icon name="help" size={16} />
                          <span>{t('support')}</span>
                        </NavLink>
                      </>
                    )}
                    <button onClick={logout} className="logout-link" type="button">
                      <Icon name="logout" size={16} />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                </details>
              </div>
            ) : (
              <>
                {/* Guests: sign-up is the main action, signing in the quiet one. */}
                <NavLink
                  to="/login"
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                >
                  <Icon name="login" size={15} />
                  <span>{t('login')}</span>
                </NavLink>
                <NavLink
                  to="/register"
                  className={({ isActive }) =>
                    isActive ? 'nav-login-button active' : 'nav-login-button'
                  }
                >
                  {t('guestSignUp')} <Icon name="arrow" size={16} />
                </NavLink>
              </>
            )}
          </div>
        </nav>
      </div>
      {showHomeSections && (
        <nav className="home-shortcut-nav" aria-label={t('homeSectionsNavigation')}>
          <div className="container home-shortcut-track">
            {homeSectionLinks.map((item) => (
              <Link
                key={item.id}
                to={`/#${item.id}`}
                onClick={() =>
                  window.setTimeout(
                    () => document.getElementById(item.id)?.scrollIntoView({ block: 'start' }),
                    0,
                  )
                }
                className={`home-shortcut-link ${location.hash === `#${item.id}` ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
