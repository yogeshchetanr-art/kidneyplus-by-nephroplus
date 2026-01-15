
import React from 'react';
import { Page } from '../types';
import { ChevronLeftIcon, AssessmentIcon, ExerciseIcon, DietChartIcon, ChevronRightIcon, StethoscopeIcon } from '../components/icons';

interface AssessmentScreenProps {
  setActivePage: (page: Page) => void;
}

const AssessmentOption: React.FC<{
    icon: React.ReactElement<{ className?: string }>;
    title: string;
    description: string;
    onClick: () => void;
    disabled?: boolean;
}> = ({ icon, title, description, onClick, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className="w-full text-left bg-white p-4 rounded-lg shadow-sm hover:bg-gray-50 flex items-center space-x-4 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
        <div className="w-12 h-12 bg-primary-lighter rounded-full flex items-center justify-center text-accent">
            {React.cloneElement(icon, { className: 'w-7 h-7' })}
        </div>
        <div className="flex-1">
            <h3 className="font-bold text-text-primary">{title}</h3>
            <p className="text-sm text-text-secondary">{description}</p>
        </div>
        {!disabled && (
            <ChevronRightIcon className="w-5 h-5 text-gray-400" />
        )}
    </button>
);

const AssessmentScreen: React.FC<AssessmentScreenProps> = ({ setActivePage }) => {
  return (
    <div>
      <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
        <button onClick={() => setActivePage(Page.Home)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
          <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
        </button>
        <h1 className="text-2xl font-bold text-text-primary">Assessments</h1>
      </header>
      <main className="p-4 space-y-4">
        <AssessmentOption
          icon={<AssessmentIcon />}
          title="Health Score Assessment"
          description="Evaluate your wellness, lifestyle, and vital health."
          onClick={() => setActivePage(Page.HealthScore)}
        />
        <AssessmentOption
          icon={<ExerciseIcon />}
          title="Physical Activeness Assessment"
          description="Gauge your current activity levels and get a score."
          onClick={() => setActivePage(Page.PhysicalActivenessAssessment)}
        />
        <AssessmentOption
          icon={<DietChartIcon />}
          title="Dietary Assessment"
          description="Analyze your nutritional habits before your first consultation."
          onClick={() => setActivePage(Page.DietaryAssessment)}
        />
        <AssessmentOption
          icon={<StethoscopeIcon />}
          title="Physiotherapy Assessment"
          description="Complete a virtual assessment for your physiotherapist."
          onClick={() => setActivePage(Page.PhysiotherapyAssessment)}
        />
      </main>
    </div>
  );
};

export default AssessmentScreen;
