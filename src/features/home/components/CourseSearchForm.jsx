import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';

export default function CourseSearchForm({ compact = false }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const submit = (event) => {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/courses?q=${encodeURIComponent(value)}` : '/courses');
  };
  return (
    <form
      className={`home-search ${compact ? 'home-search-compact' : ''}`}
      role="search"
      onSubmit={submit}
    >
      <Icon name="search" size={19} />
      <label
        className="sr-only"
        htmlFor={compact ? 'dashboard-course-search' : 'home-course-search'}
      >
        {t('searchCourses')}
      </label>
      <input
        id={compact ? 'dashboard-course-search' : 'home-course-search'}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t('searchCourseSkill')}
      />
      <button type="submit" className="button button-primary">
        {t('search')}
      </button>
    </form>
  );
}
