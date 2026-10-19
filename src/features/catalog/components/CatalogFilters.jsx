import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../../../shared/ui/Icon';

const CATEGORY_LABELS = {
  All: 'categoryAll',
  Programming: 'categoryProgramming',
  'Programming and Artificial Intelligence': 'categoryProgrammingAi',
  'Web Development': 'categoryWebDevelopment',
  Backend: 'categoryBackend',
};

const LEVEL_LABELS = {
  All: 'levelAll',
  Beginner: 'beginnerLevel',
  Intermediate: 'intermediateLevel',
};

export const getCategoryLabel = (value) => CATEGORY_LABELS[value] ?? value;
export const getLevelLabel = (value) => LEVEL_LABELS[value] ?? value;

export default function CatalogFilters({
  filters,
  categories,
  onChange,
  onClear,
  open,
  onToggle,
  isMobile,
  t,
}) {
  const sidebarRef = useRef(null);
  const searchRef = useRef(null);
  const previousFocusRef = useRef(null);
  const [searchValue, setSearchValue] = useState(filters.q);
  const [selectedFilters, setSelectedFilters] = useState(filters);
  const activeCount = Object.entries(filters).filter(
    ([key, value]) => key !== 'sort' && value && value !== 'All',
  ).length;

  const groups = useMemo(
    () => [
      {
        key: 'category',
        label: t('courseCategory'),
        icon: 'code',
        options: categories.map((value) => ({ value, label: t(getCategoryLabel(value)) })),
      },
      {
        key: 'level',
        label: t('level'),
        icon: 'chart',
        options: Object.keys(LEVEL_LABELS).map((value) => ({
          value,
          label: t(getLevelLabel(value)),
        })),
      },
      {
        key: 'grade',
        label: t('schoolGrade'),
        icon: 'book',
        options: [
          { value: 'All', label: t('allGrades') },
          { value: 'grade-1', label: t('firstSecondary') },
          { value: 'grade-2', label: t('secondSecondary') },
        ],
      },
      {
        key: 'semester',
        label: t('schoolSemester'),
        icon: 'clock',
        options: [
          { value: 'All', label: t('allSemesters') },
          { value: 'semester-1', label: t('firstSemester') },
          { value: 'semester-2', label: t('secondSemester') },
        ],
      },
    ],
    [categories, t],
  );

  const [expandedGroups, setExpandedGroups] = useState(
    () =>
      new Set([
        'category',
        ...groups.filter((group) => filters[group.key] !== 'All').map((group) => group.key),
      ]),
  );

  useEffect(() => setSearchValue(filters.q), [filters.q]);
  useEffect(() => setSelectedFilters(filters), [filters]);

  useEffect(() => {
    if (searchValue === filters.q) return undefined;
    const timeout = window.setTimeout(() => onChange('q', searchValue), 300);
    return () => window.clearTimeout(timeout);
  }, [filters.q, onChange, searchValue]);

  useEffect(() => {
    if (!isMobile || !open) return undefined;
    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.requestAnimationFrame(() => searchRef.current?.focus());

    const handleKeyboard = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onToggle();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = sidebarRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), a[href]',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyboard);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyboard);
      previousFocusRef.current?.focus();
    };
  }, [isMobile, onToggle, open]);

  const toggleGroup = (key) => {
    setExpandedGroups((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  useEffect(() => {
    setExpandedGroups((current) => {
      const next = new Set(current);
      groups.forEach((group) => {
        if (filters[group.key] !== 'All') next.add(group.key);
      });
      return next;
    });
  }, [filters, groups]);

  return (
    <>
      {open && (
        <button
          className="catalog-filter-backdrop"
          type="button"
          onClick={onToggle}
          aria-label={t('hideFilters')}
        />
      )}
      <aside
        ref={sidebarRef}
        className={`catalog-sidebar ${open ? 'is-open' : ''}`}
        aria-label={t('catalogFilters')}
        role={isMobile && open ? 'dialog' : undefined}
        aria-modal={isMobile && open ? 'true' : undefined}
      >
        <button
          className="catalog-filter-toggle"
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls="catalog-filter-panel"
          title={open ? t('hideFilters') : t('showFilters')}
        >
          <span>
            <Icon name="filter" size={17} />
            <span className="catalog-filter-toggle-label">
              {open ? t('hideFilters') : t('showFilters')}
            </span>
          </span>
          <span className="catalog-filter-toggle-end">
            {activeCount > 0 && <strong>{activeCount}</strong>}
            <Icon name="arrow" size={14} className="catalog-filter-toggle-arrow" />
          </span>
        </button>

        <div id="catalog-filter-panel" className="catalog-filter-panel" hidden={!open}>
          <label className="catalog-search-field">
            <span>{t('searchCourses')}</span>
            <span className="catalog-input-shell">
              <Icon name="search" size={17} />
              <input
                ref={searchRef}
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder={t('searchCourseSkill')}
              />
            </span>
          </label>

          <div className="catalog-radio-groups">
            {groups.map((group) => {
              const expanded = expandedGroups.has(group.key);
              const selected = group.options.find((option) => option.value === filters[group.key]);
              return (
                <section
                  key={group.key}
                  className={`catalog-radio-group catalog-filter-accordion ${group.key === 'grade' || group.key === 'semester' ? 'is-segmented' : ''}`}
                >
                  <button
                    type="button"
                    className="catalog-filter-group-toggle"
                    onClick={() => toggleGroup(group.key)}
                    aria-expanded={expanded}
                    aria-controls={`catalog-${group.key}-options`}
                  >
                    <span>
                      <Icon name={group.icon} size={15} />
                      {group.label}
                    </span>
                    <span>
                      <small>{selected?.label}</small>
                      <Icon name="arrow" size={13} />
                    </span>
                  </button>
                  <div
                    id={`catalog-${group.key}-options`}
                    role="radiogroup"
                    aria-label={group.label}
                    hidden={!expanded}
                  >
                    {group.options.map((option) => (
                      <label key={option.value}>
                        <input
                          type="radio"
                          name={`catalog-${group.key}`}
                          value={option.value}
                          checked={selectedFilters[group.key] === option.value}
                          onChange={() => {}}
                          onClick={() => {
                            setSelectedFilters((current) => ({
                              ...current,
                              [group.key]: option.value,
                            }));
                            onChange(group.key, option.value);
                          }}
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <fieldset className="catalog-radio-group catalog-sort-group">
            <legend>
              <Icon name="sort" size={15} />
              {t('sortCourses')}
            </legend>
            <div>
              {[
                ['recommended', 'sortRecommended'],
                ['rating', 'sortRating'],
                ['popular', 'sortPopular'],
              ].map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="catalog-sort"
                    value={value}
                    checked={filters.sort === value}
                    onChange={(event) => onChange('sort', event.target.value)}
                  />
                  <span>{t(label)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="catalog-sidebar-footer">
            <span>
              <strong>{activeCount}</strong> {t('activeFilters')}
            </span>
            <button
              className="catalog-clear-button"
              type="button"
              onClick={onClear}
              disabled={!activeCount}
            >
              <Icon name="refresh" size={15} />
              <span>{t('clearFilters')}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
