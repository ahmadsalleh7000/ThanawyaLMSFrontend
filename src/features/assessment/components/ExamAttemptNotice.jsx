import '../../../styles/exam-controls.css';
import '../../../styles/learning-art.css';
import { intlLocale } from '../../../shared/lib/formatLocale';

export default function ExamAttemptNotice({ policy, language }) {
  if (!policy) return null;
  const ar = language === 'ar';
  const messages = {
    attempt_limit: ar ? 'استخدمت جميع المحاولات المتاحة.' : 'You have used all available attempts.',
    already_passed: ar
      ? 'اجتزت هذا الاختبار. الإعادة بعد النجاح غير متاحة.'
      : 'You passed this assessment. Retakes after passing are disabled.',
    retry_delay: ar ? 'يمكنك المحاولة مجددًا في' : 'You can try again at',
  };
  return (
    <div className="exam-attempt-notice" role="status">
      <p>
        {ar ? 'المحاولات المستخدمة' : 'Attempts used'}: <strong>{policy.attemptsUsed}</strong>
        {policy.maxAttempts !== null && (
          <>
            {' '}
            · {ar ? 'المتبقي' : 'Remaining'}: <strong>{policy.attemptsRemaining}</strong>
          </>
        )}
      </p>
      {policy.blockedReason && (
        <p>
          {messages[policy.blockedReason]}
          {policy.blockedReason === 'retry_delay' && (
            <>
              {' '}
              <time dateTime={policy.retryAvailableAt}>
                {new Intl.DateTimeFormat(intlLocale(language), {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(new Date(policy.retryAvailableAt))}
              </time>
            </>
          )}
        </p>
      )}
    </div>
  );
}
