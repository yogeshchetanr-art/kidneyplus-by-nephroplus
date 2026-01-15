
import React, { useState } from 'react';
import { Page, PhysicalActivenessAssessmentData } from '../types';
import * as db from '../services/dbService';
import { ChevronLeftIcon } from '../components/icons';

interface PhysicalActivenessAssessmentScreenProps {
  setActivePage: (page: Page) => void;
  assessmentData: PhysicalActivenessAssessmentData;
  setAssessmentData: (data: PhysicalActivenessAssessmentData) => void;
}

// Reusable Form Components
const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-white p-4 rounded-lg shadow-sm">
    <h2 className="text-lg font-bold text-text-primary mb-4 pb-2 border-b">{title}</h2>
    <div className="space-y-4">{children}</div>
  </div>
);

const RadioGroup: React.FC<{ label: string; name: keyof PhysicalActivenessAssessmentData; value: string | null; options: string[]; onChange: (name: keyof PhysicalActivenessAssessmentData, value: string) => void; }> = ({ label, name, value, options, onChange }) => (
    <div>
        <p className="text-sm font-medium text-text-secondary mb-2">{label}</p>
        <div className="flex flex-wrap gap-2">
            {options.map(option => (
                <button key={option} onClick={() => onChange(name, option)} className={`px-3 py-1.5 text-xs font-semibold rounded-full border ${value === option ? 'bg-primary text-white border-primary' : 'bg-gray-100 text-text-secondary border-gray-200 hover:border-primary'}`}>
                    {option}
                </button>
            ))}
        </div>
    </div>
);

const PhysicalActivenessAssessmentScreen: React.FC<PhysicalActivenessAssessmentScreenProps> = ({ setActivePage, assessmentData, setAssessmentData }) => {
  const [formData, setFormData] = useState<PhysicalActivenessAssessmentData>(assessmentData);
  const [showResult, setShowResult] = useState(!!assessmentData.classification);

  const handleRadioChange = (name: keyof PhysicalActivenessAssessmentData, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value as any }));
  };

  const calculateScore = () => {
    const { stepsPerDay, inactiveTime, moderateActivityDays, moderateActivityMinutes, walkDistance, fatigue } = formData;
    
    if (!stepsPerDay || !inactiveTime || !moderateActivityDays || !moderateActivityMinutes || !walkDistance || !fatigue) {
        alert("Please answer all questions to calculate your score.");
        return;
    }
    
    const lowAnswers = [
        stepsPerDay === '< 5000',
        inactiveTime === '> 8 hours',
        moderateActivityDays === '0 days' || moderateActivityDays === '1–2 days',
        moderateActivityMinutes === '< 10 min',
        walkDistance === '< 100 m',
        fatigue === 'Frequently'
    ].filter(Boolean).length;

    const highAnswers = [
        stepsPerDay === '≥ 8000',
        inactiveTime === '< 4 hours',
        moderateActivityDays === '≥ 6 days',
        moderateActivityMinutes === '30–60 min' || moderateActivityMinutes === '> 60 min',
        walkDistance === '> 150 m',
        fatigue === 'Rarely / Never'
    ].filter(Boolean).length;

    let classification: PhysicalActivenessAssessmentData['classification'];
    if (lowAnswers >= 3) {
        classification = 'Less Active (Sedentary)';
    } else if (highAnswers >= 3) {
        classification = 'Active';
    } else {
        classification = 'Moderately Active';
    }

    setFormData(prev => ({ ...prev, classification }));
    setShowResult(true);
  };
  
  const handleSave = async () => {
    if (!formData.classification) {
        alert('Please calculate your score before saving.');
        return;
    }
    try {
        await db.saveAssessment('physical', formData);
        setAssessmentData(formData);
        alert('Assessment saved successfully!');
        setActivePage(Page.Assessment);
    } catch (e) {
        console.error("Failed to save physical assessment", e);
        alert('Failed to save assessment. Please try again.');
    }
  };
  
  const getResultColor = () => {
      switch(formData.classification) {
          case 'Less Active (Sedentary)': return 'text-accent';
          case 'Moderately Active': return 'text-yellow-500';
          case 'Active': return 'text-green-500';
          default: return 'text-text-primary';
      }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
        <button onClick={() => setActivePage(Page.Assessment)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
          <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
        </button>
        <h1 className="text-2xl font-bold text-text-primary">Physical Activeness Assessment</h1>
      </header>

      <main className="flex-1 p-4 space-y-4">
        {/* Section A */}
        <FormSection title="Section A: Daily Activity (Steps / Movement)">
            <RadioGroup label="On average, how many steps do you take per day?" name="stepsPerDay" value={formData.stepsPerDay} options={['< 5000', '5000–8000', '≥ 8000']} onChange={handleRadioChange} />
            <RadioGroup label="How much time per day do you spend sitting or inactive (TV, desk, mobile use)?" name="inactiveTime" value={formData.inactiveTime} options={['> 8 hours', '4–8 hours', '< 4 hours']} onChange={handleRadioChange} />
        </FormSection>
        
        {/* Section B */}
        <FormSection title="Section B: Weekly Physical Activity">
            <RadioGroup label="In the last 7 days, how many days did you do moderate activity (e.g., brisk walking, cycling, yoga, household chores that make you breathe faster)?" name="moderateActivityDays" value={formData.moderateActivityDays} options={['0 days', '1–2 days', '3–5 days', '≥ 6 days']} onChange={handleRadioChange} />
            <RadioGroup label="On those days, how long (minutes) did you usually spend in activity?" name="moderateActivityMinutes" value={formData.moderateActivityMinutes} options={['< 10 min', '10–30 min', '30–60 min', '> 60 min']} onChange={handleRadioChange} />
        </FormSection>
        
        {/* Section C */}
        <FormSection title="Section C: Functional Capacity">
            <RadioGroup label="If you were asked to walk for 2 minutes at your normal pace, how far do you think you could go?" name="walkDistance" value={formData.walkDistance} options={['< 100 m', '100–150 m', '> 150 m']} onChange={handleRadioChange} />
            <RadioGroup label="Do you experience fatigue, breathlessness, or muscle weakness while performing daily chores (climbing stairs, carrying groceries)?" name="fatigue" value={formData.fatigue} options={['Frequently', 'Sometimes', 'Rarely / Never']} onChange={handleRadioChange} />
        </FormSection>

        {showResult && formData.classification && (
             <FormSection title="Your Result">
                <div className="text-center p-4">
                    <p className="text-text-secondary">Your Activity Level is classified as:</p>
                    <p className={`text-2xl font-bold mt-2 ${getResultColor()}`}>{formData.classification}</p>
                </div>
             </FormSection>
        )}
      </main>

      <footer className="sticky bottom-0 bg-white p-4 border-t grid grid-cols-2 gap-4">
        <button onClick={calculateScore} className="w-full bg-primary-lighter text-primary font-bold py-3 px-4 rounded-lg hover:bg-primary-light transition-colors">
          Calculate Score
        </button>
        <button onClick={handleSave} className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-dark transition-colors">
          Save Assessment
        </button>
      </footer>
    </div>
  );
};

export default PhysicalActivenessAssessmentScreen;
