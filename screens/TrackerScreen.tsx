
import React, { useState } from 'react';
import VitalsTracker from '../components/VitalsTracker';
import DietTracker from '../components/DietTracker';
import FitnessTracker from '../components/FitnessTracker';
import { Page, TrackerTab, Vitals } from '../types';

interface TrackerScreenProps {
  initialTab?: TrackerTab;
  setActivePage: (page: Page) => void;
  vitals: Vitals; // Receive cached vitals
  onRefreshVitals: () => Promise<void>; // Receive refresh function
  userId: string;
}

const TrackerScreen: React.FC<TrackerScreenProps> = ({ initialTab = 'Vitals', setActivePage, vitals, onRefreshVitals, userId }) => {
  const [activeTab, setActiveTab] = useState<TrackerTab>(initialTab);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Vitals':
        return <VitalsTracker vitals={vitals} onRefresh={onRefreshVitals} />;
      case 'Diet':
        return <DietTracker userId={userId} />;
      case 'Fitness':
        return <FitnessTracker setActivePage={setActivePage} userId={userId} />;
      default:
        return <VitalsTracker vitals={vitals} onRefresh={onRefreshVitals} />;
    }
  };

  return (
    <div className="p-4">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-text-primary">Health Tracker</h1>
        <p className="text-text-secondary mt-1">Monitor your daily progress across all pillars.</p>
      </header>

      <div className="mb-4 border-b border-gray-200">
        <nav className="-mb-px flex" aria-label="Tabs">
          {(['Vitals', 'Diet', 'Fitness'] as TrackerTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`${
                activeTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-primary hover:border-primary-light'
              } flex-1 text-center whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      <div>
        {renderTabContent()}
      </div>
    </div>
  );
};

export default TrackerScreen;
