import { Toaster } from 'sonner';
import { useLanguage } from '../../i18n/LanguageContext';

export default function ToastHost() {
  const { language } = useLanguage();
  return <Toaster position={language === 'ar' ? 'top-left' : 'top-right'} richColors closeButton />;
}
