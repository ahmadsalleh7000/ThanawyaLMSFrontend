import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useCatalog } from '../features/catalog';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import { localizeContent } from '../shared/lib/localizeContent';
import Icon from '../shared/ui/Icon';
import { EmptyState, ErrorState, LoadingState } from '../shared/ui/StatusState';
import AppSelect from '../shared/ui/AppSelect';
import { formatLocalizedDate, formatLocalizedNumber, intlLocale } from '../shared/lib/formatLocale';
import '../styles/contact-reviews.css';
import '../styles/pages-art.css';

export default function CourseReviews() {
  const { id } = useParams();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { getCourseById } = useCatalog();
  const course = getCourseById(id);
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({
    status: 'loading',
    reviews: [],
    meta: {},
    lastPage: 1,
    error: '',
  });
  const [form, setForm] = useState({ rating: 5, comment: '' });
  const [submitState, setSubmitState] = useState({ busy: false, message: '', error: '' });
  const reviewStatus =
    language === 'ar'
      ? { pending: 'قيد المراجعة', published: 'منشور', rejected: 'يحتاج تعديلاً' }
      : { pending: 'Under moderation', published: 'Published', rejected: 'Needs revision' };

  const load = useCallback(async () => {
    setState((current) => ({ ...current, status: 'loading', error: '' }));
    try {
      const result = await lmsApi.courseReviews(id, { sort, page });
      setState({
        status: 'ready',
        reviews: result.data || [],
        meta: result.meta || {},
        lastPage: result.last_page || 1,
        error: '',
      });
      if (result.meta?.ownReview)
        setForm({ rating: result.meta.ownReview.rating, comment: result.meta.ownReview.comment });
    } catch (error) {
      setState((current) => ({ ...current, status: 'error', error: getApiError(error) }));
    }
  }, [id, page, sort]);
  useEffect(() => {
    load();
  }, [load]);

  if (!course) return <EmptyState message={t('courseNotFound')} />;
  const submit = async (event) => {
    event.preventDefault();
    if (form.comment.trim().length < 10)
      return setSubmitState({ busy: false, message: '', error: t('reviewMinLength') });
    setSubmitState({ busy: true, message: '', error: '' });
    try {
      await lmsApi.submitCourseReview(id, form);
      setSubmitState({ busy: false, message: t('reviewSubmitted'), error: '' });
      await load();
    } catch (error) {
      setSubmitState({ busy: false, message: '', error: getApiError(error) });
    }
  };
  const removeReview = async () => {
    const confirmed = window.confirm(
      language === 'ar' ? 'هل تريد حذف تقييمك؟' : 'Delete your review?',
    );
    if (!confirmed) return;
    setSubmitState({ busy: true, message: '', error: '' });
    try {
      await lmsApi.deleteCourseReview(id);
      setForm({ rating: 5, comment: '' });
      setSubmitState({
        busy: false,
        message: language === 'ar' ? 'تم حذف التقييم.' : 'Review deleted.',
        error: '',
      });
      await load();
    } catch (error) {
      setSubmitState({ busy: false, message: '', error: getApiError(error) });
    }
  };

  return (
    <main className="container page reviews-page">
      <header className="reviews-header">
        <Link to={`/courses/${id}`}>
          <Icon name="arrow" size={15} className="back-directional-icon" />
          {t('backToCourse')}
        </Link>
        <span>{t('studentReviews')}</span>
        <h1>{localizeContent(course, 'title', language)}</h1>
        <div className="reviews-score">
          <strong>
            {formatLocalizedNumber(Number(state.meta.averageRating || 0), language, {
              maximumFractionDigits: 1,
            })}
          </strong>
          <span aria-label={`${state.meta.averageRating || 0} ${t('outOfFive')}`}>★★★★★</span>
          <small>
            {state.meta.reviewCount || 0} {t('reviews')}
          </small>
        </div>
      </header>
      <div className="reviews-layout">
        <section className="reviews-main" aria-labelledby="reviews-list-title">
          <div className="reviews-toolbar">
            <h2 id="reviews-list-title">{t('studentExperiences')}</h2>
            <div>
              <label className="sr-only" htmlFor="review-sort">
                {t('sortReviews')}
              </label>
              <AppSelect
                id="review-sort"
                value={sort}
                onChange={(value) => {
                  setSort(value);
                  setPage(1);
                }}
                options={[
                  { value: 'recent', label: t('mostRecent') },
                  { value: 'highest', label: t('highestRated') },
                  { value: 'lowest', label: t('lowestRated') },
                ]}
              />
            </div>
          </div>
          {state.status === 'loading' ? (
            <LoadingState />
          ) : state.status === 'error' ? (
            <ErrorState message={state.error} onRetry={load} />
          ) : state.reviews.length ? (
            <div className="reviews-list">
              {state.reviews.map((review) => (
                <article key={review.id} className="review-card">
                  <header>
                    <span className="review-avatar" aria-hidden="true">
                      {review.name.charAt(0)}
                    </span>
                    <div>
                      <h3>{review.name}</h3>
                      <small>{formatLocalizedDate(review.date, language)}</small>
                    </div>
                    <span className="review-rating">
                      <Icon name="star" size={14} />
                      {review.rating}/5
                    </span>
                  </header>
                  <p>{review.comment}</p>
                  {review.verifiedEnrollment && (
                    <span className="verified-review">
                      <Icon name="check" size={13} />
                      {t('verifiedLearner')}
                    </span>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <EmptyState message={t('noReviews')} />
          )}{' '}
          {state.lastPage > 1 && (
            <nav className="reviews-pagination" aria-label={t('pagination')}>
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((value) => value - 1)}
              >
                {t('previous')}
              </button>
              <span>
                {formatLocalizedNumber(page, language)} /{' '}
                {formatLocalizedNumber(state.lastPage, language)}
              </span>
              <button
                type="button"
                disabled={page === state.lastPage}
                onClick={() => setPage((value) => value + 1)}
              >
                {t('next')}
              </button>
            </nav>
          )}
        </section>
        <aside className="review-compose">
          <h2>{state.meta.ownReview ? t('editYourReview') : t('shareYourReview')}</h2>
          {!user ? (
            <p>
              {t('loginToReview')} <Link to="/login">{t('login')}</Link>
            </p>
          ) : state.meta.canReview ? (
            <form onSubmit={submit}>
              <fieldset>
                <legend>{t('rating')}</legend>
                <div className="review-stars">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <label key={rating}>
                      <input
                        type="radio"
                        name="rating"
                        value={rating}
                        checked={form.rating === rating}
                        onChange={() => setForm({ ...form, rating })}
                      />
                      <Icon name="star" size={23} />
                      <span className="sr-only">
                        {rating} {t('outOfFive')}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label>
                {t('yourReview')}
                <textarea
                  rows="6"
                  maxLength={2000}
                  value={form.comment}
                  onChange={(event) => setForm({ ...form, comment: event.target.value })}
                />
                <small>{form.comment.length.toLocaleString(intlLocale(language))} / 2000</small>
              </label>
              {state.meta.ownReview && (
                <div
                  className={`review-moderation-status is-${state.meta.ownReview.status}`}
                  role="status"
                >
                  <strong>
                    {reviewStatus[state.meta.ownReview.status] || state.meta.ownReview.status}
                  </strong>
                  {state.meta.ownReview.moderationNote && (
                    <p>{state.meta.ownReview.moderationNote}</p>
                  )}
                </div>
              )}
              {submitState.error && (
                <p className="contact-feedback is-error" role="alert">
                  {submitState.error}
                </p>
              )}
              {submitState.message && (
                <p className="contact-feedback is-success" role="status">
                  {submitState.message}
                </p>
              )}
              <div className="review-compose-actions">
                <button className="button button-primary" disabled={submitState.busy}>
                  {submitState.busy ? t('processing') : t('submitReview')}
                </button>
                {state.meta.ownReview && (
                  <button
                    className="button button-quiet review-delete"
                    type="button"
                    disabled={submitState.busy}
                    onClick={removeReview}
                  >
                    {language === 'ar' ? 'حذف التقييم' : 'Delete review'}
                  </button>
                )}
              </div>
            </form>
          ) : (
            <p>{t('enrollmentRequiredForReview')}</p>
          )}
        </aside>
      </div>
    </main>
  );
}
