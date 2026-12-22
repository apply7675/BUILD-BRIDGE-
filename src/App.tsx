import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './components/AboutPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { AppointmentPage } from './components/AppointmentPage';
import { AuthPage } from './components/AuthPage';
import { ColorMixerPage } from './components/ColorMixerPage';
import { ConstructionPlannerPage } from './components/ConstructionPlannerPage';
import {
  ContactPage,
  NotFoundPage,
  PrivacyPage,
  TermsPage,
} from './components/ContactAndLegalPages';
import { Footer } from './components/Footer';
import { HeaderNav } from './components/HeaderNav';
import { HelpPage } from './components/HelpPage';
import { HomePage } from './components/HomePage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PortfolioPage } from './components/PortfolioPage';
import { ProfessionalsPage } from './components/ProfessionalsPage';
import { QuotationMakerPage } from './components/QuotationMakerPage';
import { ServicesPage } from './components/ServicesPage';
import { ToolsHubPage } from './components/ToolsHubPage';
import { UserDashboardPage } from './components/UserDashboardPage';
import { WelcomeSplash } from './components/WelcomeSplash';
import { WhatsAppButton } from './components/WhatsAppButton';

const AppShell: React.FC = () => {
  const { route } = useApp();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F2] text-[#202522]">
      <HeaderNav />

      <main className="flex-1">
        {route === 'home' && <HomePage />}
        {route === 'about' && <AboutPage />}
        {route === 'services' && <ServicesPage />}
        {route === 'portfolio' && <PortfolioPage />}
        {route === 'professionals' && (
          <ProfessionalsPage key="directory" initialTab="directory" />
        )}
        {route === 'join-professional' && (
          <ProfessionalsPage key="join" initialTab="join" />
        )}
        {route === 'appointment' && <AppointmentPage />}
        {route === 'color-mixer' && <ColorMixerPage />}
        {route === 'quotation-maker' && <QuotationMakerPage />}
        {route === 'construction-planner' && <ConstructionPlannerPage />}
        {route === 'tools' && <ToolsHubPage />}
        {route === 'help' && <HelpPage />}
        {route === 'contact' && <ContactPage />}
        {route === 'privacy' && <PrivacyPage />}
        {route === 'terms' && <TermsPage />}
        {route === 'auth' && <AuthPage />}
        {route === 'dashboard' && <UserDashboardPage />}
        {route === 'admin' && <AdminDashboardPage />}
        {route === 'not-found' && <NotFoundPage />}
      </main>

      <Footer />
      <WhatsAppButton />
      <OfflineIndicator />
      <WelcomeSplash />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
