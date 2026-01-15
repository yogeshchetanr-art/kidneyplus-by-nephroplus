
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon } from './icons';

type VitalType = 'BP' | 'Glucose' | 'Weight';

interface LogVitalModalProps {
    vitalType: VitalType;
    onClose: () => void;
    onSave: (log: any) => Promise<void> | void;
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const modalVariants = {
  hidden: { scale: 0.9, y: 20 },
  visible: { scale: 1, y: 0 },
};

const LogVitalModal: React.FC<LogVitalModalProps> = ({ vitalType, onClose, onSave }) => {
    const [bp, setBp] = useState({ systolic: '', diastolic: '' });
    const [weight, setWeight] = useState('');
    const [glucose, setGlucose] = useState({ level: '', type: 'Fasting' });
    const [dateTime, setDateTime] = useState(new Date().toISOString().slice(0, 16));
    const [isSaving, setIsSaving] = useState(false);

    // Validation logic
    const isValid = () => {
        if (!dateTime) return false;
        switch (vitalType) {
            case 'BP':
                return bp.systolic.trim() !== '' && bp.diastolic.trim() !== '';
            case 'Weight':
                return weight.trim() !== '';
            case 'Glucose':
                return glucose.level.trim() !== '';
            default:
                return false;
        }
    };

    const handleSave = async () => {
        if (!isValid() || isSaving) return;
        
        setIsSaving(true);
        const timestamp = new Date(dateTime).toISOString();
        let logData = {};

        try {
            switch (vitalType) {
                case 'BP':
                    logData = { systolic: parseInt(bp.systolic), diastolic: parseInt(bp.diastolic), timestamp };
                    break;
                case 'Weight':
                    logData = { weight: parseFloat(weight), timestamp };
                    break;
                case 'Glucose':
                    logData = { level: parseInt(glucose.level), type: glucose.type, timestamp };
                    break;
            }
            
            await onSave(logData);
            // Note: onSave usually closes the modal, so we don't need to manually reset isSaving here
            // unless the parent keeps the modal open on error (handled by catch below if onSave throws)
        } catch (error) {
            console.error("Failed to save vital log:", error);
            alert("Failed to save entry. Please try again.");
            setIsSaving(false);
        }
    };

    const renderForm = () => {
        switch (vitalType) {
            case 'BP':
                return (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-text-secondary">Systolic (SYS)</label>
                            <input type="number" value={bp.systolic} onChange={e => setBp({...bp, systolic: e.target.value})} className="w-full p-2 border rounded-md mt-1 text-gray-900" placeholder="e.g., 120" disabled={isSaving} />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-text-secondary">Diastolic (DIA)</label>
                            <input type="number" value={bp.diastolic} onChange={e => setBp({...bp, diastolic: e.target.value})} className="w-full p-2 border rounded-md mt-1 text-gray-900" placeholder="e.g., 80" disabled={isSaving} />
                        </div>
                    </div>
                );
            case 'Weight':
                return (
                    <div>
                        <label className="text-sm font-medium text-text-secondary">Weight (kg)</label>
                        <input type="number" step="0.1" value={weight} onChange={e => setWeight(e.target.value)} className="w-full p-2 border rounded-md mt-1 text-gray-900" placeholder="e.g., 72.5" disabled={isSaving} />
                    </div>
                );
            case 'Glucose':
                 return (
                    <div className="space-y-4">
                        <div>
                             <label className="text-sm font-medium text-text-secondary">Glucose Level (mg/dL)</label>
                             <input type="number" value={glucose.level} onChange={e => setGlucose({...glucose, level: e.target.value})} className="w-full p-2 border rounded-md mt-1 text-gray-900" placeholder="e.g., 95" disabled={isSaving} />
                        </div>
                        <div>
                             <label className="text-sm font-medium text-text-secondary">Measurement Type</label>
                             <select value={glucose.type} onChange={e => setGlucose({...glucose, type: e.target.value})} className="w-full p-2 border rounded-md mt-1 bg-white text-gray-900" disabled={isSaving}>
                                 <option>Fasting</option>
                                 <option>Pre-meal</option>
                                 <option>Post-Meal</option>
                                 <option>Random</option>
                             </select>
                        </div>
                    </div>
                );
        }
    };

    return (
         <AnimatePresence>
            <motion.div
                {...{
                    variants: backdropVariants,
                    initial: "hidden",
                    animate: "visible",
                    exit: "hidden",
                    className: "fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4",
                    onClick: !isSaving ? onClose : undefined
                } as any}
            >
                <motion.div
                    {...{
                        variants: modalVariants,
                        initial: "hidden",
                        animate: "visible",
                        exit: "hidden",
                        className: "bg-white rounded-lg shadow-xl w-full max-w-sm",
                        onClick: (e: React.MouseEvent) => e.stopPropagation()
                    } as any}
                >
                    <header className="flex justify-between items-center p-4 border-b">
                        <h2 className="text-lg font-bold text-text-primary">Log {vitalType}</h2>
                        <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100" disabled={isSaving}>
                            <XIcon className="w-6 h-6 text-text-secondary" />
                        </button>
                    </header>
                    <main className="p-4">
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-text-secondary">Date & Time</label>
                                <input 
                                    type="datetime-local" 
                                    value={dateTime} 
                                    onChange={e => setDateTime(e.target.value)}
                                    className="w-full p-2 border rounded-md mt-1 text-gray-900"
                                    disabled={isSaving}
                                />
                            </div>
                            {renderForm()}
                        </div>
                    </main>
                    <footer className="p-4 bg-gray-50 border-t flex space-x-2">
                         <button 
                            onClick={onClose} 
                            disabled={isSaving}
                            className="flex-1 bg-gray-200 text-text-primary font-bold py-2 px-4 rounded-lg hover:bg-gray-300 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                         <button 
                            onClick={handleSave} 
                            disabled={!isValid() || isSaving}
                            className="flex-1 bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-dark disabled:bg-primary-light disabled:cursor-not-allowed flex items-center justify-center"
                        >
                            {isSaving ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Saving...
                                </>
                            ) : (
                                'Save'
                            )}
                        </button>
                    </footer>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default LogVitalModal;
