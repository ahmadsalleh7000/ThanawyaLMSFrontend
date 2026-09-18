import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import { isDemoMode } from '../../../shared/api/repository';
import Icon from '../../../shared/ui/Icon';

const copy = {
  en: { eyebrow: 'Personal study focus', title: 'Topics to revisit', hint: 'Based on your recent assessment answers.', empty: 'Keep practicing and your focus topics will appear here.', open: 'Review assessment', score: '{score}% accuracy' },
  ar: { eyebrow: 'تركيز مذاكرتك', title: 'موضوعات تحتاج مراجعة', hint: 'بناءً على إجاباتك الأخيرة في التقييمات.', empty: 'واصل التدريب وستظهر هنا الموضوعات التي تحتاج تركيزًا.', open: 'مراجعة التقييم', score: 'دقة {score}٪' },
};

export default function WeakTopicRecommendations() {
  const { language } = useLanguage();
  const text = copy[language] || copy.en;
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (isDemoMode) return undefined;
    let active = true;
    lmsApi.weakTopicRecommendations().then((data) => { if (active) setItems(data); }).catch(() => {});
    return () => { active = false; };
  }, []);

  return <section className="student-dashboard-panel weak-topic-recommendations" aria-labelledby="weak-topics-title">
    <header className="student-dashboard-section-heading"><div><span>{text.eyebrow}</span><h2 id="weak-topics-title">{text.title}</h2><p>{text.hint}</p></div><Icon name="chart" size={20} /></header>
    {items.length ? <div className="weak-topic-list">{items.map((item) => <Link key={`${item.courseId}-${item.topic}`} to={item.url}><span className="weak-topic-icon"><Icon name="chart" size={16} /></span><div><strong>{language === 'ar' ? item.topicAr : item.topic}</strong><small>{language === 'ar' ? item.course : item.courseEn} · {text.score.replace('{score}', item.score)}</small></div><Icon name="arrow" size={15} className="directional-icon" /></Link>)}</div> : <p className="weak-topic-empty">{text.empty}</p>}
  </section>;
}
