import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import { formatLocalizedDate, calendarDay } from '../shared/lib/formatLocale';
import '../styles/calendar.css';
import '../styles/work-page-header.css';
import '../styles/pages-art.css';
import { getSafeHttpUrl } from '../shared/lib/safeUrl';

const isExternalUrl = (url) => /^https?:\/\//i.test(url);

const copy = {
  en: {
    eyebrow: 'Stay on schedule',
    title: 'Learning calendar',
    subtitle: 'One view for lessons, assignments, assessments, announcements, and live classes.',
    lesson: 'Lesson',
    assignment: 'Assignment',
    assessment: 'Assessment',
    announcement: 'Announcement',
    live_session: 'Live class',
    empty: 'Nothing is scheduled yet.',
    retry: 'Try again',
  },
  ar: {
    eyebrow: 'تابع جدولك',
    title: 'تقويم التعلم',
    subtitle: 'عرض واحد للدروس والمهام والتقييمات والإعلانات والحصص المباشرة.',
    lesson: 'درس',
    assignment: 'مهمة',
    assessment: 'تقييم',
    announcement: 'إعلان',
    live_session: 'حصة مباشرة',
    empty: 'لا توجد مواعيد مجدولة بعد.',
    retry: 'حاول مرة أخرى',
  },
};

export default function Calendar() {
  const { language } = useLanguage();
  const text = copy[language] || copy.en;
  const [state, setState] = useState({ status: 'loading', events: [], error: '' });
  const load = useCallback(() => {
    setState({ status: 'loading', events: [], error: '' });
    lmsApi
      .calendar()
      .then((events) => setState({ status: 'ready', events: events || [], error: '' }))
      .catch((error) => setState({ status: 'error', events: [], error: getApiError(error) }));
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') return <ErrorState message={state.error} onRetry={load} />;
  const grouped = state.events
    .filter((event) => event?.date && !Number.isNaN(new Date(event.date).getTime()))
    .reduce((groups, event) => {
      const key = calendarDay(event.date);
      groups[key] = [...(groups[key] || []), event];
      return groups;
    }, {});
  const labels = {
    lesson: text.lesson,
    assignment: text.assignment,
    assessment: text.assessment,
    announcement: text.announcement,
    live_session: text.live_session,
  };
  return (
    <main className="calendar-page container page">
      <header className="calendar-hero">
        <span>
          <Icon name="calendar" size={27} />
        </span>
        <div>
          <small>{text.eyebrow}</small>
          <h1>{text.title}</h1>
          <p>
            {text.subtitle} · {language === 'ar' ? 'بتوقيت القاهرة' : 'Cairo time'}
          </p>
        </div>
      </header>
      {Object.keys(grouped).length ? (
        <div className="calendar-list">
          {Object.entries(grouped).map(([date, events]) => (
            <section key={date} className="calendar-day">
              <header>
                <strong>
                  {formatLocalizedDate(`${date}T12:00:00Z`, language, {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                </strong>
                <span>{events.length}</span>
              </header>
              {events.map((event) => {
                const content = (
                  <>
                    <Icon
                      name={
                        event.type === 'lesson'
                          ? 'book'
                          : event.type === 'announcement'
                            ? 'bell'
                            : event.type === 'live_session'
                              ? 'play'
                              : 'check'
                      }
                      size={18}
                    />
                    <span>
                      <small>
                        {labels[event.type]} · {language === 'ar' ? event.course : event.courseEn}
                      </small>
                      <strong>
                        {event.isRecording ? (language === 'ar' ? 'تسجيل: ' : 'Recording: ') : ''}
                        {language === 'ar' ? event.title : event.titleEn}
                      </strong>
                    </span>
                    <time>
                      {formatLocalizedDate(event.date, language, {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </time>
                  </>
                );
                // Event links come from the API: in-app paths stay in the app; anything else
                // must be http(s), otherwise fall back to notifications.
                const raw = event.url || '/notifications';
                const url = /^\/(?!\/)/.test(raw) ? raw : getSafeHttpUrl(raw) || '/notifications';
                return event.type === 'live_session' || isExternalUrl(url) ? (
                  <a
                    className={`calendar-event is-${event.type}`}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    key={event.id}
                  >
                    {content}
                  </a>
                ) : (
                  <Link className={`calendar-event is-${event.type}`} to={url} key={event.id}>
                    {content}
                  </Link>
                );
              })}
            </section>
          ))}
        </div>
      ) : (
        <section className="calendar-empty">
          <Icon name="calendar" size={30} />
          <p>{text.empty}</p>
        </section>
      )}
    </main>
  );
}
