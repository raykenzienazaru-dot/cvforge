import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import {
  DEFAULT_CV_SETTINGS,
  EMPTY_CV_DATA,
  SAMPLE_CV_DATA,
  TEMPLATES_META,
} from './data/presets';
import { AIGeneratorPage } from './pages/AIGeneratorPage';
import { BuilderPage } from './pages/BuilderPage';
import { ExportPage } from './pages/ExportPage';
import { LandingPage } from './pages/LandingPage';
import { TemplatesPage } from './pages/TemplatesPage';
import type { AppRoute, CVData, CVSettings, TemplateId } from './types/cv';
import { hasSectionContent } from './utils/cvHelpers';
import {
  clearAllCVStorage,
  loadAIPrompt,
  loadCVData,
  loadCVSettings,
  saveAIPrompt,
  saveCVData,
  saveCVSettings,
} from './utils/storage';

const VALID_ROUTES: AppRoute[] = [
  'landing',
  'templates',
  'ai-generator',
  'builder',
  'export',
];

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return 'landing';
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as AppRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'landing';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [cvData, setCvData] = useState<CVData>(() => loadCVData());
  const [dataRevision, setDataRevision] = useState(0);
  const [cvSettings, setCvSettings] = useState<CVSettings>(() => loadCVSettings());
  const [aiPromptDraft, setAiPromptDraft] = useState<string>(() => loadAIPrompt());

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      const targetHash = nextRoute === 'landing' ? '#/' : `#/${nextRoute}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleDataChange = useCallback((next: CVData) => {
    setCvData(next);
    saveCVData(next);
  }, []);

  const handleSettingsChange = useCallback((next: CVSettings) => {
    setCvSettings(next);
    saveCVSettings(next);
  }, []);

  const handlePromptDraftChange = useCallback((text: string) => {
    setAiPromptDraft(text);
    saveAIPrompt(text);
  }, []);

  const handleSelectTemplate = useCallback(
    (templateId: TemplateId, withPhoto: boolean) => {
      const meta = TEMPLATES_META.find((t) => t.id === templateId);
      const nextSettings: CVSettings = {
        ...cvSettings,
        templateId,
        showPhoto: withPhoto,
        accentColor: meta?.defaultAccent ?? cvSettings.accentColor,
        fontFamily: meta?.defaultFont ?? cvSettings.fontFamily,
      };
      handleSettingsChange(nextSettings);
      navigate('builder');
    },
    [cvSettings, handleSettingsChange, navigate]
  );

  const handleApplyGeneratedCV = useCallback(
    (generatedData: CVData, nextSettings: CVSettings, goToBuilder: boolean) => {
      // Preserve user's existing uploaded photo if they already uploaded one
      const mergedData: CVData = {
        ...generatedData,
        personalInfo: {
          ...generatedData.personalInfo,
          photo: cvData.personalInfo.photo || generatedData.personalInfo.photo,
        },
      };
      setCvData(mergedData);
      saveCVData(mergedData);
      setDataRevision((r) => r + 1);
      handleSettingsChange(nextSettings);
      navigate(goToBuilder ? 'builder' : 'export');
    },
    [cvData.personalInfo.photo, handleSettingsChange, navigate]
  );

  const handleLoadSample = useCallback(() => {
    const cloned = structuredClone(SAMPLE_CV_DATA);
    setCvData(cloned);
    saveCVData(cloned);
    setDataRevision((r) => r + 1);
  }, []);

  const handleImportBundle = useCallback(
    (nextData: CVData, nextSettings?: Partial<CVSettings>) => {
      const cloned = structuredClone(nextData);
      setCvData(cloned);
      saveCVData(cloned);
      setDataRevision((r) => r + 1);
      if (nextSettings) {
        const mergedSettings: CVSettings = {
          ...cvSettings,
          ...nextSettings,
        };
        handleSettingsChange(mergedSettings);
      }
    },
    [cvSettings, handleSettingsChange]
  );

  const handleResetAll = useCallback(() => {
    const empty = structuredClone(EMPTY_CV_DATA);
    setCvData(empty);
    setCvSettings(structuredClone(DEFAULT_CV_SETTINGS));
    clearAllCVStorage();
    setDataRevision((r) => r + 1);
  }, []);

  const hasDraft = useMemo(() => {
    if (cvData.personalInfo.fullName.trim()) return true;
    return (
      [
        'summary',
        'workExperience',
        'education',
        'organizations',
        'projects',
        'skills',
        'achievements',
        'additionalExperience',
      ] as const
    ).some((sec) => hasSectionContent(sec, cvData));
  }, [cvData]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        hasDraft={hasDraft}
      />

      <main className="flex-1">
        {route === 'landing' && (
          <LandingPage
            onNavigate={navigate}
            onSelectTemplate={handleSelectTemplate}
          />
        )}

        {route === 'templates' && (
          <TemplatesPage
            activeTemplateId={cvSettings.templateId}
            activeWithPhoto={cvSettings.showPhoto}
            onUseTemplate={handleSelectTemplate}
            onGoToAI={() => navigate('ai-generator')}
          />
        )}

        {route === 'ai-generator' && (
          <AIGeneratorPage
            promptDraft={aiPromptDraft}
            onPromptDraftChange={handlePromptDraftChange}
            settings={cvSettings}
            onSettingsChange={handleSettingsChange}
            onApplyGeneratedCV={handleApplyGeneratedCV}
          />
        )}

        {route === 'builder' && (
          <BuilderPage
            data={cvData}
            dataRevision={dataRevision}
            settings={cvSettings}
            onDataChange={handleDataChange}
            onSettingsChange={handleSettingsChange}
            onImportBundle={handleImportBundle}
            onLoadSample={handleLoadSample}
            onResetAll={handleResetAll}
            onNavigate={navigate}
          />
        )}

        {route === 'export' && (
          <ExportPage
            data={cvData}
            settings={cvSettings}
            onNavigate={navigate}
          />
        )}
      </main>

      {route !== 'builder' && (
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 no-print">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>
              <strong className="text-slate-800">CVForge</strong> — Platform Pembuat
              Curriculum Vitae Profesional &amp; AI Auto CV Generator
            </span>
            <span>
              Data formulir disimpan lokal di browser Anda (LocalStorage) demi privasi.
            </span>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;
