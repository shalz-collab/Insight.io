import React, { useState } from 'react';
import { TabType, Dataset, AppNotification } from './types';
import { INITIAL_DATASETS } from './data/sampleDatasets';
import { Navbar } from './components/Navbar';
import { FooterPhaseNav } from './components/FooterPhaseNav';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { NotificationPopover } from './components/NotificationPopover';
import { HomeModule } from './modules/HomeModule';
import { DataHubModule } from './modules/DataHubModule';
import { EdaModule } from './modules/EdaModule';
import { ForecastingModule } from './modules/ForecastingModule';
import { InsightsModule } from './modules/InsightsModule';
import { ResultsModule } from './modules/ResultsModule';
import { AboutModule } from './modules/AboutModule';
import { SettingsModule } from './modules/SettingsModule';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [datasets, setDatasets] = useState<Dataset[]>(INITIAL_DATASETS);
  const [activeDatasetId, setActiveDatasetId] = useState<string>(INITIAL_DATASETS[0]?.id || '');
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState<boolean>(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState<boolean>(false);

  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif-1',
      title: 'Ready for Data Ingestion',
      message: 'Upload your CSV or JSON datasets in Data Hub to start automated hygiene and analytics.',
      timestamp: 'Just now',
      type: 'info',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Statistical Engine Primed',
      message: 'Pearson correlation matrix and Holt-Winters time-series algorithms are ready.',
      timestamp: '1 min ago',
      type: 'info',
      read: false,
    },
    {
      id: 'notif-3',
      title: 'AI Grounding Active',
      message: 'Server-side Gemini AI model initialized for mathematically verified strategic insights.',
      timestamp: '2 mins ago',
      type: 'ai',
      read: true,
    },
  ]);

  // Current active dataset
  const activeDataset = datasets.find((d) => d.id === activeDatasetId) || datasets[0];

  // Update an existing dataset (e.g. after cleaning/imputation)
  const handleUpdateDataset = (updated: Dataset) => {
    setDatasets((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    
    // Add notification
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Dataset Hygiene Updated',
      message: `Updated "${updated.name}" - Quality Score now ${updated.qualityReport.score}/100.`,
      timestamp: 'Just now',
      type: 'success',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Add a newly uploaded user dataset
  const handleAddDataset = (newDataset: Dataset) => {
    setDatasets((prev) => [newDataset, ...prev]);
    setActiveDatasetId(newDataset.id);
    setActiveTab('data-hub');

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'New Dataset Ingested',
      message: `"${newDataset.name}" ingested with ${newDataset.rawData.length} records.`,
      timestamp: 'Just now',
      type: 'success',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Reset all data
  const handleResetAllData = () => {
    setDatasets(INITIAL_DATASETS);
    setActiveDatasetId('');
    setActiveTab('home');
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans selection:bg-[#187594] selection:text-white max-w-full overflow-x-hidden">
      
      {/* Top Enterprise Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        datasets={datasets}
        activeDatasetId={activeDatasetId}
        onSelectDataset={setActiveDatasetId}
        onToggleAiDrawer={() => setIsAiDrawerOpen(!isAiDrawerOpen)}
        isAiDrawerOpen={isAiDrawerOpen}
        notifications={notifications}
        onToggleNotifications={() => setIsNotificationOpen(!isNotificationOpen)}
        isNotificationOpen={isNotificationOpen}
      />

      {/* Live Notification Popover */}
      <NotificationPopover
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllNotificationsRead}
      />

      {/* Main Workspace View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-6 pb-12 overflow-x-hidden">
        {activeTab === 'home' && (
          <HomeModule
            setActiveTab={setActiveTab}
            activeDataset={activeDataset}
          />
        )}

        {activeTab === 'data-hub' && (
          <DataHubModule
            activeDataset={activeDataset}
            onUpdateDataset={handleUpdateDataset}
            onAddDataset={handleAddDataset}
            datasets={datasets}
            onSelectDataset={setActiveDatasetId}
          />
        )}

        {activeTab === 'eda' && (
          <EdaModule
            activeDataset={activeDataset}
            onGoToDataHub={() => setActiveTab('data-hub')}
          />
        )}

        {activeTab === 'forecasting' && (
          <ForecastingModule
            activeDataset={activeDataset}
          />
        )}

        {activeTab === 'insights' && (
          <InsightsModule
            activeDataset={activeDataset}
          />
        )}

        {activeTab === 'results' && (
          <ResultsModule
            activeDataset={activeDataset}
          />
        )}

        {activeTab === 'about' && (
          <AboutModule />
        )}

        {activeTab === 'settings' && (
          <SettingsModule
            onResetAllData={handleResetAllData}
            activeDataset={activeDataset}
          />
        )}
      </main>

      {/* Persistent Step-by-Step Footer Navigation Bar */}
      <FooterPhaseNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        datasetName={activeDataset?.name}
      />

      {/* Slide-over "Ask AI Assistant" Chat Drawer */}
      <AiAssistantDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
        activeDataset={activeDataset}
      />

    </div>
  );
}
