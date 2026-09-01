import { BrowserRouter } from 'react-router-dom';
import { LanguageProvider } from '../../i18n/LanguageContext';
import { ThemeProvider } from '../../features/theme/ThemeContext';
import { AuthProvider } from '../../features/auth';
import { CatalogProvider } from '../../features/catalog';
import { LearningProvider } from '../../features/learning';
import { EngagementProvider } from '../../features/engagement';
import { CommerceProvider } from '../../features/commerce';
import { NetworkPreferencesProvider } from '../../features/settings/model/NetworkPreferencesContext';
import ToastHost from '../../shared/ui/ToastHost';

export default function AppProviders({ children }) {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <LanguageProvider>
        <ThemeProvider>
          <NetworkPreferencesProvider>
            <AuthProvider>
              <CatalogProvider>
                <LearningProvider>
                  <EngagementProvider>
                    <CommerceProvider>{children}<ToastHost /></CommerceProvider>
                  </EngagementProvider>
                </LearningProvider>
              </CatalogProvider>
            </AuthProvider>
          </NetworkPreferencesProvider>
        </ThemeProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
