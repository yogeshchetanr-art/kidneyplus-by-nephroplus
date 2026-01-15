
import React, { useState, useEffect } from 'react';
import { Page, PhysiotherapyAssessmentData, PersonalInfo } from '../types';
import * as db from '../services/dbService';
import { ChevronLeftIcon } from '../components/icons';

interface PhysiotherapyAssessmentScreenProps {
  setActivePage: (page: Page) => void;
  assessmentData: PhysiotherapyAssessmentData;
  setAssessmentData: (data: PhysiotherapyAssessmentData) => void;
  personalInfo: PersonalInfo;
}

// Reusable Form Components from DietaryAssessmentScreen
const FormSection: React.FC<{ title: string; children: React.ReactNode; subtext?: string }> = ({ title, children, subtext }) => (
  <div className="bg-white p-4 rounded-lg shadow-sm">
    <h2 className="text-lg font-bold text-text-primary mb-1">{title}</h2>
    {subtext && <p className="text-xs text-text-secondary mb-4 pb-2 border-b">{subtext}</p>}
    <div className="space-y-4">{children}</div>
  </div>
);

const TextInput: React.FC<{ label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void; type?: string; unit?: string; placeholder?: string; disabled?: boolean; isTextarea?: boolean }> = ({ label, name, value, onChange, type = 'text', unit, placeholder, disabled, isTextarea }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-text-secondary">{label}</label>
        <div className="flex items-center mt-1">
            {isTextarea ? (
                <textarea id={name} name={name} value={value} onChange={onChange} className="w-full p-2 border rounded-md text-gray-900" placeholder={placeholder} disabled={disabled} rows={3} />
            ) : (
                <input type={type} id={name} name={name} value={value} onChange={onChange} className="w-full p-2 border rounded-md text-gray-900" placeholder={placeholder} disabled={disabled} />
            )}
            {unit && <span className="ml-2 text-text-secondary">{unit}</span>}
        </div>
    </div>
);

const RadioGroup: React.FC<{ label: string; name: keyof PhysiotherapyAssessmentData; value: string | null; options: string[]; onChange: (name: keyof PhysiotherapyAssessmentData, value: string) => void; }> = ({ label, name, value, options, onChange }) => (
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

const CheckboxGroup: React.FC<{ label: string; name: keyof PhysiotherapyAssessmentData; values: Record<string, boolean>; options: string[]; onChange: (name: keyof PhysiotherapyAssessmentData, option: string) => void; }> = ({ label, name, values, options, onChange }) => (
    <div>
        <p className="text-sm font-medium text-text-secondary mb-2">{label}</p>
        <div className="grid grid-cols-2 gap-2">
            {options.map(option => (
                <label key={option} className="flex items-center p-2 rounded-md hover:bg-gray-50">
                    <input type="checkbox" checked={!!values[option]} onChange={() => onChange(name, option)} className="h-4 w-4 rounded text-primary focus:ring-primary border-gray-300" />
                    <span className="ml-2 text-sm text-text-secondary">{option}</span>
                </label>
            ))}
        </div>
    </div>
);

const PhysiotherapyAssessmentScreen: React.FC<PhysiotherapyAssessmentScreenProps> = ({ setActivePage, assessmentData, setAssessmentData, personalInfo }) => {
  const [formData, setFormData] = useState<PhysiotherapyAssessmentData>(assessmentData);

  useEffect(() => {
    const height = parseFloat(formData.height);
    const weight = parseFloat(formData.weight);
    if (height > 0 && weight > 0) {
      const bmi = (weight / ((height / 100) * (height / 100))).toFixed(1);
      setFormData(prev => ({ ...prev, bmi }));
    }
  }, [formData.height, formData.weight]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRadioChange = (name: keyof PhysiotherapyAssessmentData, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value as any }));
  };

  const handleCheckboxChange = (groupName: keyof PhysiotherapyAssessmentData, option: string) => {
    setFormData(prev => {
        const group = prev[groupName] as Record<string, boolean>;
        return { ...prev, [groupName]: { ...group, [option]: !group[option] } };
    });
  };

  const handleSave = async () => {
    try {
        await db.saveAssessment('physio', formData);
        setAssessmentData(formData);
        alert('Assessment saved successfully!');
        setActivePage(Page.Assessment);
    } catch (e) {
        console.error("Failed to save physio assessment", e);
        alert('Failed to save assessment. Please try again.');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
        <button onClick={() => setActivePage(Page.Assessment)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
          <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
        </button>
        <h1 className="text-2xl font-bold text-text-primary">Physiotherapy Assessment</h1>
      </header>

      <main className="flex-1 p-4 space-y-4">
        <FormSection title="Basic Information">
            <TextInput label="Name" name="name" value={personalInfo.fullName} onChange={() => {}} disabled />
            <RadioGroup label="Age" name="age" value={formData.age} options={['18–39', '40–49', '50–59', '60–69', '≥70']} onChange={handleRadioChange} />
            <RadioGroup label="Sex" name="sex" value={formData.sex} options={['Male', 'Female', 'Other']} onChange={handleRadioChange} />
            <div className="grid grid-cols-3 gap-4">
                <TextInput label="Height" name="height" value={formData.height} onChange={handleChange} type="number" unit="cm" />
                <TextInput label="Weight" name="weight" value={formData.weight} onChange={handleChange} type="number" unit="kg" />
                <TextInput label="BMI" name="bmi" value={formData.bmi} onChange={() => {}} disabled />
            </div>
            <TextInput label="Occupation" name="occupation" value={formData.occupation} onChange={handleChange} />
            <RadioGroup label="Hand dominance" name="handDominance" value={formData.handDominance} options={['Right', 'Left', 'Both']} onChange={handleRadioChange} />
        </FormSection>

        <FormSection title="Presenting Complaint">
            <TextInput label="What is your main concern/problem?" name="mainConcern" value={formData.mainConcern} onChange={handleChange} placeholder="e.g., pain, weakness, balance issues" />
            <RadioGroup label="When did this problem start?" name="problemStart" value={formData.problemStart} options={['<1 month', '1–3 months', '3–6 months', '>6 months']} onChange={handleRadioChange} />
            <RadioGroup label="Nature of onset:" name="natureOfOnset" value={formData.natureOfOnset} options={['Sudden', 'Gradual']} onChange={handleRadioChange} />
            <div>
                 <label htmlFor="painIntensity" className="block text-sm font-medium text-text-secondary">Pain/Discomfort Intensity (0–10 scale): {formData.painIntensity}/10</label>
                 <input type="range" id="painIntensity" name="painIntensity" min="0" max="10" value={formData.painIntensity} onChange={e => setFormData(prev => ({...prev, painIntensity: parseInt(e.target.value)}))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
            </div>
            <RadioGroup label="Pain Pattern:" name="painPattern" value={formData.painPattern} options={['Constant', 'Intermittent', 'Night pain']} onChange={handleRadioChange} />
        </FormSection>
        
        <FormSection title="Functional Assessment">
            <RadioGroup label="Current mobility:" name="currentMobility" value={formData.currentMobility} options={['Independent', 'Needs assistance', 'Wheelchair', 'Bedridden']} onChange={handleRadioChange} />
            <RadioGroup label="Ability in walking:" name="walking" value={formData.walking} options={['No difficulty', 'With aid', 'Severe difficulty']} onChange={handleRadioChange} />
            <RadioGroup label="Ability in climbing stairs:" name="climbingStairs" value={formData.climbingStairs} options={['Normal', 'Slow', 'Needs support', 'Unable']} onChange={handleRadioChange} />
            <RadioGroup label="Ability in dressing:" name="dressing" value={formData.dressing} options={['Independent', 'Needs help']} onChange={handleRadioChange} />
            <RadioGroup label="Ability in bathing:" name="bathing" value={formData.bathing} options={['Independent', 'Needs help']} onChange={handleRadioChange} />
            <RadioGroup label="Fall history in past 6 months:" name="fallHistory" value={formData.fallHistory} options={['None', '1', '>1']} onChange={handleRadioChange} />
        </FormSection>

        <FormSection title="Lifestyle & Physical Activity">
            <RadioGroup label="Physical activity ≥150 min/week?" name="physicalActivity" value={formData.physicalActivity} options={['Yes', 'No']} onChange={handleRadioChange} />
            <TextInput label="Type of exercise done (if any):" name="exerciseType" value={formData.exerciseType} onChange={handleChange} />
            <RadioGroup label="Sedentary time (sitting/lying other than sleep):" name="sedentaryTime" value={formData.sedentaryTime} options={['<4 hrs/day', '4–8 hrs/day', '>8 hrs/day']} onChange={handleRadioChange} />
            <RadioGroup label="Sleep:" name="sleep" value={formData.sleep} options={['Good', 'Disturbed', 'Insomnia']} onChange={handleRadioChange} />
        </FormSection>

        <FormSection title="Physiotherapy-Specific Screening">
            <RadioGroup label="Muscle weakness:" name="muscleWeakness" value={formData.muscleWeakness} options={['None', 'Mild', 'Moderate', 'Severe']} onChange={handleRadioChange} />
            <RadioGroup label="Joint issues:" name="jointIssues" value={formData.jointIssues} options={['None', 'Mild', 'Moderate', 'Severe']} onChange={handleRadioChange} />
            <RadioGroup label="Balance:" name="balance" value={formData.balance} options={['Good', 'Occasional loss', 'Frequent falls']} onChange={handleRadioChange} />
            <RadioGroup label="Endurance:" name="endurance" value={formData.endurance} options={['Normal', 'Reduced with activity', 'Very poor']} onChange={handleRadioChange} />
        </FormSection>

        <FormSection title="Virtual Observation" subtext="To be filled by physiotherapist during video call">
            <RadioGroup label="Posture:" name="posture" value={formData.posture} options={['Normal', 'Forward head', 'Rounded shoulders', 'Scoliosis/other']} onChange={handleRadioChange} />
            <RadioGroup label="Gait (if demonstrated):" name="gait" value={formData.gait} options={['Normal', 'Antalgic', 'Unsteady', 'Other']} onChange={handleRadioChange} />
            {formData.gait === 'Other' && (
                <TextInput label="Specify Gait" name="gaitOther" value={formData.gaitOther} onChange={handleChange} placeholder="Describe other gait" />
            )}
            <RadioGroup label="Range of motion (gross observation):" name="rangeOfMotion" value={formData.rangeOfMotion} options={['Normal', 'Restricted']} onChange={handleRadioChange} />
            <TextInput label="Functional tests (sit-to-stand, single-leg balance, reach test, etc.):" name="functionalTestsNotes" value={formData.functionalTestsNotes} onChange={handleChange} isTextarea placeholder="Notes..." />
        </FormSection>
        
        <FormSection title="Goal Setting">
            <CheckboxGroup label="What are your goals from physiotherapy?" name="goals" values={formData.goals} options={['Improve mobility', 'Increase strength', 'Improve balance', 'Return to work', 'Independence in daily activities', 'Other']} onChange={handleCheckboxChange} />
            {formData.goals['Other'] && <TextInput label="" name="goalsOther" value={formData.goalsOther} onChange={handleChange} placeholder="Please specify other goals"/>}
        </FormSection>

         <FormSection title="Follow-Up Plan" subtext="To be filled by physiotherapist">
            <TextInput label="Initial virtual consultation done on date:" name="initialConsultDate" value={formData.initialConsultDate} onChange={handleChange} type="date"/>
            <RadioGroup label="Exercises prescribed:" name="exercisesPrescribed" value={formData.exercisesPrescribed} options={['Yes', 'No']} onChange={handleRadioChange} />
            <TextInput label="Next review (in weeks):" name="nextReview" value={formData.nextReview} onChange={handleChange} placeholder="e.g., 4 weeks"/>
        </FormSection>

      </main>

      <footer className="sticky bottom-0 bg-white p-4 border-t">
        <button onClick={handleSave} className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-dark transition-colors">
          Save Assessment
        </button>
      </footer>
    </div>
  );
};

export default PhysiotherapyAssessmentScreen;
