import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import { isDemoMode } from '../shared/api/repository';
import Icon from '../shared/ui/Icon';
import { LoadingState } from '../shared/ui/StatusState';
import '../styles/onboarding.css';
import {
  OnboardingHeader,
  OnboardingResult,
} from '../features/learning/components/OnboardingFrame';

const copy = {
  en: {
    eyebrow: 'Your learning setup',
    title: 'Start with a path built for you',
    intro: 'Tell us where you are now. We will recommend a practical starting point.',
    start: 'Set up my path',
    preferences: 'Learning preferences',
    preferenceHint: 'Choose what matches this school term and your goal.',
    grade: 'Grade',
    semester: 'Semester',
    goal: 'Main learning goal',
    experience: 'Programming experience',
    weekly: 'Weekly study goal',
    next: 'Continue to placement',
    placement: 'Quick placement check',
    placementHint: 'Four short questions help us choose the right starting level.',
    submit: 'See my recommendation',
    result: 'Your starting recommendation',
    score: 'Placement score',
    level: 'Recommended level',
    savedLabel: 'Saved',
    pathReady: 'Path ready',
    nextFocus: 'Suggested focus',
    nextFocusHint: 'Start with the recommended program, then revisit your preferences anytime.',
    program: 'Recommended program',
    browse: 'Open recommended program',
    dashboard: 'Go to dashboard',
    edit: 'Update preferences',
    grade1: 'First Secondary',
    grade2: 'Second Secondary',
    semester1: 'First semester',
    semester2: 'Second semester',
    exam_success: 'Prepare for school assessments',
    programming_foundations: 'Build strong foundations',
    projects: 'Create practical projects',
    career_exploration: 'Explore a technology career',
    none: 'I am completely new',
    basic: 'I know a few basics',
    comfortable: 'I have built small programs',
    minutes: '{value} minutes per week',
    required: 'Complete every selection before continuing.',
    answersRequired: 'Answer every question before submitting.',
    saved: 'Your preferences and recommendation are saved.',
    noCourse: 'Browse programs matching your recommended level.',
    welcome: 'Welcome to TIBYAN',
    step: 'Step {current} of 3',
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    skip: 'Skip for now',
    skipping: 'Opening dashboard…',
    explore: 'Explore my dashboard',
  },
  ar: {
    eyebrow: 'إعداد رحلة تعلمك',
    title: 'ابدأ بمسار مناسب لك',
    intro: 'أخبرنا بمستواك وهدفك لنقترح نقطة بداية عملية.',
    start: 'إعداد مساري',
    preferences: 'تفضيلات التعلم',
    preferenceHint: 'اختر ما يناسب صفك وهدفك في هذا الترم.',
    grade: 'الصف الدراسي',
    semester: 'الترم',
    goal: 'هدفك الأساسي',
    experience: 'خبرتك في البرمجة',
    weekly: 'هدف المذاكرة الأسبوعي',
    next: 'المتابعة لاختبار المستوى',
    placement: 'اختبار مستوى قصير',
    placementHint: 'أربعة أسئلة قصيرة تساعدنا على اختيار البداية المناسبة.',
    submit: 'عرض اقتراحي',
    result: 'بداية مقترحة لك',
    score: 'نتيجة تحديد المستوى',
    level: 'المستوى المقترح',
    savedLabel: 'تم الحفظ',
    pathReady: 'المسار جاهز',
    nextFocus: 'تركيزك التالي',
    nextFocusHint: 'ابدأ بالبرنامج المقترح، ويمكنك تعديل تفضيلاتك في أي وقت.',
    program: 'البرنامج المقترح',
    browse: 'فتح البرنامج المقترح',
    dashboard: 'الذهاب للوحة التعلم',
    edit: 'تحديث التفضيلات',
    grade1: 'الصف الأول الثانوي',
    grade2: 'الصف الثاني الثانوي',
    semester1: 'الترم الأول',
    semester2: 'الترم الثاني',
    exam_success: 'الاستعداد لتقييمات المدرسة',
    programming_foundations: 'بناء أساس قوي',
    projects: 'تنفيذ مشروعات عملية',
    career_exploration: 'استكشاف مستقبل تقني',
    none: 'أبدأ من الصفر',
    basic: 'أعرف بعض الأساسيات',
    comfortable: 'نفذت برامج صغيرة',
    minutes: '{value} دقيقة أسبوعياً',
    required: 'أكمل كل الاختيارات قبل المتابعة.',
    answersRequired: 'أجب عن كل الأسئلة قبل الإرسال.',
    saved: 'تم حفظ تفضيلاتك واقتراحك.',
    noCourse: 'تصفح البرامج المناسبة لمستواك المقترح.',
    welcome: 'مرحباً بك في تِبيان',
    step: 'الخطوة {current} من 3',
    beginner: 'مبتدئ',
    intermediate: 'متوسط',
    advanced: 'متقدم',
    skip: 'التخطي الآن',
    skipping: 'جارٍ فتح لوحة التعلم…',
    explore: 'استكشف لوحة تعلمك',
  },
};

const initial = {
  grade: '',
  semester: '',
  learning_goal: '',
  experience_level: '',
  weekly_goal_minutes: 120,
};
export default function Onboarding() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const text = copy[language] || copy.en;
  const [step, setStep] = useState(0),
    [profile, setProfile] = useState(initial),
    [questions, setQuestions] = useState([]),
    [answers, setAnswers] = useState({}),
    [result, setResult] = useState(null),
    [status, setStatus] = useState('loading'),
    [error, setError] = useState('');
  useEffect(() => {
    if (isDemoMode) {
      setQuestions([]);
      setStatus('ready');
      return;
    }
    lmsApi
      .onboarding()
      .then(({ data, questions: items }) => {
        setQuestions(items);
        setProfile({
          grade: data.grade || '',
          semester: data.semester || '',
          learning_goal: data.learningGoal || '',
          experience_level: data.experienceLevel || '',
          weekly_goal_minutes: data.weeklyGoalMinutes || 120,
        });
        setResult(data.completed ? data : null);
        setStep(data.completed ? 3 : 0);
        setStatus('ready');
      })
      .catch((requestError) => {
        setError(getApiError(requestError));
        setStatus('ready');
      });
  }, []);

  useEffect(() => {
    if (!error) return undefined;
    const timer = globalThis.setTimeout(() => setError(''), 6000);
    return () => globalThis.clearTimeout(timer);
  }, [error]);

  const savePreferences = async () => {
    if (Object.values(profile).some((value) => !value)) return setError(text.required);
    setStatus('busy');
    setError('');
    try {
      if (!isDemoMode) await lmsApi.saveOnboardingPreferences(profile);
      setStep(2);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setStatus('ready');
    }
  };
  const submit = async () => {
    if (questions.some((question) => !answers[question.id])) return setError(text.answersRequired);
    setStatus('busy');
    setError('');
    try {
      const data = isDemoMode
        ? {
            placementScore: 3,
            recommendedLevel: 'Intermediate',
            recommendedCourse: null,
            completed: true,
          }
        : await lmsApi.submitPlacement(answers);
      setResult(data);
      setStep(3);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setStatus('ready');
    }
  };
  const skip = async () => {
    setStatus('busy');
    setError('');
    try {
      if (!isDemoMode) await lmsApi.skipOnboarding();
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(getApiError(requestError));
      setStatus('ready');
    }
  };
  if (status === 'loading') return <LoadingState />;
  const option = (field, value, label) => {
    const selected = profile[field] === value;

    return (
    <label className={selected ? 'selected' : ''}>
      <input
        type="radio"
        name={field}
        checked={selected}
        onChange={() => setProfile({ ...profile, [field]: value })}
      />
      <span>
        {selected && <Icon name="check" size={16} />}
      </span>
      <strong>{label}</strong>
    </label>
    );
  };
  return (
    <main className="onboarding-page">
      <div className="onboarding-shell">
        <OnboardingHeader step={step} text={text} />
        {error && (
          <div className="onboarding-error" role="alert">
            <span className="onboarding-error-icon" aria-hidden="true">
              <Icon name="help" size={16} />
            </span>
            <p>{error}</p>
            <button type="button" onClick={() => setError('')} aria-label={language === 'ar' ? 'إغلاق التنبيه' : 'Close alert'}>
              <Icon name="x" size={15} />
            </button>
          </div>
        )}
        {step === 0 && (
          <section className="onboarding-welcome">
            <div className="onboarding-welcome-visual" aria-hidden="true">
              <code>const path = learn({`{ goal, level }`});</code>
              <Icon name="chart" size={54} />
            </div>
            <h2>{text.title}</h2>
            <p>{text.intro}</p>
            <Link className="onboarding-dashboard-link" to="/dashboard">
              <Icon name="dashboard" size={18} />
              {text.explore}
              <Icon name="arrow" size={17} className="directional-icon" />
            </Link>
            <div className="onboarding-welcome-actions">
              <button className="button button-primary" onClick={() => setStep(1)} disabled={status === 'busy'}>
                {text.start}
                <Icon name="arrow" className="directional-icon" />
              </button>
              <button className="button button-secondary" type="button" onClick={skip} disabled={status === 'busy'}>
                {status === 'busy' ? text.skipping : text.skip}
                {status !== 'busy' && <Icon name="arrow" size={16} className="directional-icon" />}
              </button>
            </div>
          </section>
        )}
        {step === 1 && (
          <section className="onboarding-step">
            <header>
              <h2>{text.preferences}</h2>
              <p>{text.preferenceHint}</p>
            </header>
            <fieldset>
              <legend>{text.grade}</legend>
              <div className="onboarding-options two">
                {option('grade', 'grade-1', text.grade1)}
                {option('grade', 'grade-2', text.grade2)}
              </div>
            </fieldset>
            <fieldset>
              <legend>{text.semester}</legend>
              <div className="onboarding-options two">
                {option('semester', 'semester-1', text.semester1)}
                {option('semester', 'semester-2', text.semester2)}
              </div>
            </fieldset>
            <fieldset>
              <legend>{text.goal}</legend>
              <div className="onboarding-options">
                {['exam_success', 'programming_foundations', 'projects', 'career_exploration'].map(
                  (v) => option('learning_goal', v, text[v]),
                )}
              </div>
            </fieldset>
            <fieldset>
              <legend>{text.experience}</legend>
              <div className="onboarding-options">
                {['none', 'basic', 'comfortable'].map((v) =>
                  option('experience_level', v, text[v]),
                )}
              </div>
            </fieldset>
            <fieldset>
              <legend>{text.weekly}</legend>
              <div className="onboarding-options four">
                {[60, 120, 180, 300].map((v) =>
                  option('weekly_goal_minutes', v, text.minutes.replace('{value}', v)),
                )}
              </div>
            </fieldset>
            <button
              className="button button-primary"
              disabled={status === 'busy'}
              onClick={savePreferences}
            >
              {text.next}
              <Icon name="arrow" className="directional-icon" />
            </button>
          </section>
        )}
        {step === 2 && (
          <section className="onboarding-step">
            <header>
              <h2>{text.placement}</h2>
              <p>{text.placementHint}</p>
            </header>
            <div className="placement-questions">
              {questions.map((question, index) => (
                <fieldset key={question.id}>
                  <legend>
                    <span>{index + 1}</span>
                    {language === 'ar' ? question.promptAr : question.prompt}
                  </legend>
                  {question.options.map((answer) => (
                    <label
                      className={answers[question.id] === answer.id ? 'selected' : ''}
                      key={answer.id}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        checked={answers[question.id] === answer.id}
                        onChange={() => setAnswers({ ...answers, [question.id]: answer.id })}
                      />
                      <span>{answer.id.toUpperCase()}</span>
                      {language === 'ar' ? answer.labelAr : answer.label}
                    </label>
                  ))}
                </fieldset>
              ))}
            </div>
            <button className="button button-primary" disabled={status === 'busy'} onClick={submit}>
              {text.submit}
              <Icon name="arrow" className="directional-icon" />
            </button>
          </section>
        )}
        {step === 3 && result && (
          <OnboardingResult
            result={result}
            language={language}
            text={text}
            onEdit={() => setStep(1)}
          />
        )}
      </div>
    </main>
  );
}
