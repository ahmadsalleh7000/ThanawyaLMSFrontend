import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useLanguage } from '../../../i18n/LanguageContext';
import { getApiError } from '../../../shared/api/client';
import { lmsApi } from '../../../shared/api/lmsApi';
import Icon from '../../../shared/ui/Icon';

const copy = {
  ar: { eyebrow: 'رأيك في الدرس', title: 'كيف كان هذا الدرس؟', hint: 'ساعدنا على تحسين تجربة التعلم بتقييم سريع.', ratingLabel: 'التقييم من 5', commentLabel: 'ملاحظة اختيارية', placeholder: 'ما الذي أعجبك أو يحتاج إلى تحسين؟', submit: 'حفظ التقييم', saving: 'جارٍ الحفظ…', saved: 'تم حفظ تقييمك.', loadError: 'تعذّر تحميل تقييمك السابق.', validation: 'اختر تقييمًا من 1 إلى 5.', stars: (value) => `${value} من 5` },
  en: { eyebrow: 'Lesson feedback', title: 'How was this lesson?', hint: 'Give us a quick rating to help improve the learning experience.', ratingLabel: 'Rating out of 5', commentLabel: 'Optional note', placeholder: 'What worked well or could be improved?', submit: 'Save feedback', saving: 'Saving…', saved: 'Your feedback was saved.', loadError: 'Your previous feedback could not be loaded.', validation: 'Choose a rating from 1 to 5.', stars: (value) => `${value} out of 5` },
};

export default function LessonFeedback({ courseId, lessonId }) {
  const { language } = useLanguage();
  const labels = copy[language] || copy.en;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  const loadFeedback = useCallback(async () => {
    if (!courseId || !lessonId) return;
    setStatus('loading');
    setError('');
    try {
      const feedback = await lmsApi.lessonFeedback(courseId, lessonId);
      setRating(Number(feedback?.rating) || 0);
      setComment(feedback?.comment || '');
      setStatus('ready');
    } catch (requestError) {
      setError(getApiError(requestError) || labels.loadError);
      setStatus('ready');
    }
  }, [courseId, lessonId, labels.loadError]);

  useEffect(() => { loadFeedback(); }, [loadFeedback]);

  const submit = async (event) => {
    event.preventDefault();
    if (!rating || status === 'saving') {
      setError(labels.validation);
      return;
    }
    setStatus('saving');
    setError('');
    try {
      const feedback = await lmsApi.submitLessonFeedback(courseId, lessonId, { rating, comment: comment.trim() || null });
      setRating(Number(feedback?.rating) || rating);
      setComment(feedback?.comment || '');
      setStatus('ready');
      toast.success(labels.saved, { duration: 3000 });
    } catch (requestError) {
      setError(getApiError(requestError));
      setStatus('ready');
    }
  };

  return (
    <section className="lesson-feedback" aria-labelledby="lesson-feedback-title" dir="auto">
      <header className="lesson-feedback-header">
        <div><span>{labels.eyebrow}</span><h2 id="lesson-feedback-title">{labels.title}</h2><p>{labels.hint}</p></div>
        <Icon name="star" size={21} />
      </header>
      <form onSubmit={submit} className="lesson-feedback-form">
        <fieldset disabled={status === 'loading' || status === 'saving'}>
          <legend>{labels.ratingLabel}</legend>
          <div className="lesson-feedback-ratings" role="radiogroup" aria-label={labels.ratingLabel}>
            {[1, 2, 3, 4, 5].map((value) => (
              <button key={value} type="button" className={value <= rating ? 'is-selected' : ''} role="radio" aria-checked={value === rating} aria-label={labels.stars(value)} onClick={() => setRating(value)}>
                <Icon name="star" size={17} /><span>{value}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <label className="lesson-feedback-comment"><span>{labels.commentLabel}</span><textarea value={comment} maxLength={1000} onChange={(event) => setComment(event.target.value)} placeholder={labels.placeholder} disabled={status === 'loading' || status === 'saving'} /></label>
        {error && <p className="lesson-feedback-error" role="alert">{error}</p>}
        <button className="button button-primary lesson-feedback-submit" type="submit" disabled={status === 'loading' || status === 'saving' || !rating}><Icon name="check" size={16} />{status === 'saving' ? labels.saving : labels.submit}</button>
      </form>
    </section>
  );
}
