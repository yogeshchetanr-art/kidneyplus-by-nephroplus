
import React, { useState } from 'react';
import { Page, DietaryAssessmentData } from '../types';
import * as db from '../services/dbService';
import { ChevronLeftIcon } from '../components/icons';

interface DietaryAssessmentScreenProps {
  setActivePage: (page: Page) => void;
  assessmentData: DietaryAssessmentData;
  setAssessmentData: (data: DietaryAssessmentData) => void;
}

// Reusable Form Components
const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-white p-4 rounded-lg shadow-sm">
    <h2 className="text-lg font-bold text-text-primary mb-4 pb-2 border-b">{title}</h2>
    <div className="space-y-4">{children}</div>
  </div>
);

const TextInput: React.FC<{ label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; type?: string; unit?: string; placeholder?: string; children?: React.ReactNode }> = ({ label, name, value, onChange, type = 'text', unit, placeholder, children }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-text-secondary">{label}</label>
        <div className="flex items-center mt-1">
            {children || <input type={type} id={name} name={name} value={value} onChange={onChange} className="w-full p-2 border rounded-md text-gray-900" placeholder={placeholder} />}
            {unit && <span className="ml-2 text-text-secondary">{unit}</span>}
        </div>
    </div>
);

const RadioGroup: React.FC<{ label: string; name: keyof DietaryAssessmentData; value: string | null; options: string[]; onChange: (name: keyof DietaryAssessmentData, value: string) => void; }> = ({ label, name, value, options, onChange }) => (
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

const CheckboxGroup: React.FC<{ label: string; name: keyof DietaryAssessmentData; values: Record<string, boolean>; options: string[]; onChange: (name: keyof DietaryAssessmentData, option: string) => void; }> = ({ label, name, values, options, onChange }) => (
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

const DietaryAssessmentScreen: React.FC<DietaryAssessmentScreenProps> = ({ setActivePage, assessmentData, setAssessmentData }) => {
  const [formData, setFormData] = useState<DietaryAssessmentData>(assessmentData);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRadioChange = (name: keyof DietaryAssessmentData, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value as any }));
  };

  const handleCheckboxChange = (groupName: keyof DietaryAssessmentData, option: string) => {
    setFormData(prev => {
        const group = prev[groupName] as Record<string, boolean>;
        return {
            ...prev,
            [groupName]: {
                ...group,
                [option]: !group[option]
            }
        };
    });
  };

  const handleSave = async () => {
    try {
        await db.saveAssessment('dietary', formData);
        setAssessmentData(formData);
        alert('Assessment saved successfully!');
        setActivePage(Page.Assessment);
    } catch (e) {
        console.error("Failed to save dietary assessment", e);
        alert('Failed to save assessment. Please try again.');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
        <button onClick={() => setActivePage(Page.Assessment)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
          <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
        </button>
        <h1 className="text-2xl font-bold text-text-primary">Dietary Assessment</h1>
      </header>

      <main className="flex-1 p-4 space-y-4">
        <p className="text-sm text-text-secondary p-4 bg-primary-lighter rounded-lg">Please complete this form with your latest known values before your first dietary consultation.</p>
        
        {/* Section 1 */}
        <FormSection title="1. Basic Details & Measurements">
            <div className="grid grid-cols-2 gap-4">
                <TextInput label="Blood Pressure (Systolic)" name="bloodPressureSystolic" value={formData.bloodPressureSystolic} onChange={handleChange} type="number" unit="mmHg" placeholder="e.g., 120"/>
                <TextInput label="Blood Pressure (Diastolic)" name="bloodPressureDiastolic" value={formData.bloodPressureDiastolic} onChange={handleChange} type="number" unit="mmHg" placeholder="e.g., 80"/>
            </div>
            <TextInput label="MUAC (Mid-Upper Arm Circumference)" name="muac" value={formData.muac} onChange={handleChange} type="number" unit="cm" />
            <TextInput label="Waist Circumference" name="waistCircumference" value={formData.waistCircumference} onChange={handleChange} type="number" unit="cm" />
            <RadioGroup label="Urine Dipstick (Protein)" name="urineDipstick" value={formData.urineDipstick} options={['Negative', 'Trace', '+', '++', '+++', '++++']} onChange={handleRadioChange} />
            <TextInput label="ACR (mg/g)" name="acr" value={formData.acr} onChange={handleChange} type="number" />
            <TextInput label="Serum Creatinine (mg/dL)" name="serumCreatinine" value={formData.serumCreatinine} onChange={handleChange} type="number" />
            <TextInput label="Estimated GFR (mL/min/1.73m²)" name="egfr" value={formData.egfr} onChange={handleChange} type="number" />
        </FormSection>

        {/* Section 2 */}
        <FormSection title="2. Diet & Lifestyle (Past 3 Months)">
            <RadioGroup label="Add extra salt at the table?" name="addExtraSalt" value={formData.addExtraSalt} options={['Never', 'Sometimes', 'Often']} onChange={handleRadioChange} />
            <RadioGroup label="Salty snacks ≥3 times/week?" name="saltySnacks" value={formData.saltySnacks} options={['No', 'Yes']} onChange={handleRadioChange} />
            <RadioGroup label="Daily water/fluids:" name="dailyWater" value={formData.dailyWater} options={['<1 L', '1–2 L', '>2 L']} onChange={handleRadioChange} />
            <CheckboxGroup label="Daily protein source:" name="dailyProteinSource" values={formData.dailyProteinSource} options={['Pulses', 'Eggs', 'Milk/Curd', 'Soy', 'Meat/Fish', 'Rarely']} onChange={handleCheckboxChange} />
            <RadioGroup label="Fruits & vegetables/day:" name="fruitsAndVeg" value={formData.fruitsAndVeg} options={['0–1', '2–3', '≥4']} onChange={handleRadioChange} />
            <RadioGroup label="Sugary drinks/sweets ≥3 times/week?" name="sugaryDrinks" value={formData.sugaryDrinks} options={['No', 'Yes']} onChange={handleRadioChange} />
            <RadioGroup label="NSAID painkillers ≥3 days/week?" name="nsaidPainkillers" value={formData.nsaidPainkillers} options={['No', 'Yes']} onChange={handleRadioChange} />
            
            <CheckboxGroup label="Cultural Food Preferences" name="culturalFoodPreferences" values={formData.culturalFoodPreferences} options={['South Indian', 'North Indian', 'East Indian', 'West Indian', 'Mixed / Fusion']} onChange={handleCheckboxChange} />
            {formData.culturalFoodPreferences['Other'] && <TextInput label="" name="culturalFoodPreferencesOther" value={formData.culturalFoodPreferencesOther} onChange={handleChange} placeholder="Please specify"/>}

            <CheckboxGroup label="Food Allergy History" name="foodAllergies" values={formData.foodAllergies} options={['No Known Allergies', 'Milk / Dairy', 'Egg', 'Wheat / Gluten', 'Soy', 'Nuts', 'Fish / Seafood', 'Other']} onChange={handleCheckboxChange} />
            {formData.foodAllergies['Other'] && <TextInput label="" name="foodAllergiesOther" value={formData.foodAllergiesOther} onChange={handleChange} placeholder="Please specify allergy"/>}

            <CheckboxGroup label="Food Intolerances / Sensitivities" name="foodIntolerances" values={formData.foodIntolerances} options={['Lactose Intolerance', 'Gluten Sensitivity', 'High spice intolerance', 'Other']} onChange={handleCheckboxChange} />
            {formData.foodIntolerances['Other'] && <TextInput label="" name="foodIntolerancesOther" value={formData.foodIntolerancesOther} onChange={handleChange} placeholder="Please specify intolerance"/>}
        </FormSection>

        {/* Section 3 */}
        <FormSection title="3. Subjective Global Assessment (SGA)">
            <RadioGroup label="Dietary Intake" name="dietaryIntake" value={formData.dietaryIntake} options={['Normal', 'Slight', 'Moderate', 'Severe']} onChange={handleRadioChange} />
            <RadioGroup label="GI (Gastrointestinal) Symptoms" name="giSymptoms" value={formData.giSymptoms} options={['None', 'Mild', 'Nausea/Early Satiety', 'Persistent Severe']} onChange={handleRadioChange} />
            <RadioGroup label="Functional Capacity (ability to carry out daily activities)" name="functionalCapacity" value={formData.functionalCapacity} options={['Normal', 'Mild', 'Moderate', 'Severe']} onChange={handleRadioChange} />
            <RadioGroup label="Disease / Metabolic Stress" name="diseaseMetabolicStress" value={formData.diseaseMetabolicStress} options={['None/Mild', 'Moderate', 'Severe']} onChange={handleRadioChange} />
        </FormSection>

        {/* Section 4 */}
        <FormSection title="4. Physical Examination">
            <RadioGroup label="Fat loss:" name="fatLoss" value={formData.fatLoss} options={['None', 'Mild', 'Severe']} onChange={handleRadioChange} />
            <RadioGroup label="Muscle wasting:" name="muscleWasting" value={formData.muscleWasting} options={['None', 'Mild', 'Severe']} onChange={handleRadioChange} />
            <RadioGroup label="Edema / Ascites:" name="edemaAscites" value={formData.edemaAscites} options={['None', 'Mild', 'Severe']} onChange={handleRadioChange} />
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

export default DietaryAssessmentScreen;
