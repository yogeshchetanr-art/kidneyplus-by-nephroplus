
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon } from './icons';
// FIX: Import LabTestType from the central types file and remove the local definition.
import { UrineProteinValue, LabTestType } from '../types';

interface LogLabTestModalProps {
    labType: LabTestType;
    onClose: () => void;
    onSave: (log: any) => void;
}

// FIX: Added variants to resolve framer-motion prop type errors
const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const modalVariants = {
  hidden: { scale: 0.9, y: 20 },
  visible: { scale: 1, y: 0 },
};

const LogLabTestModal: React.FC<LogLabTestModalProps> = ({ labType, onClose, onSave }) => {
    const [value, setValue] = useState('');
    const [proteinValue, setProteinValue] = useState<UrineProteinValue>('Negative');
    const [dateTime, setDateTime] = useState(new Date().toISOString().slice(0, 16));

    const handleSave = () => {
        if (!dateTime) {
            alert("Please select a date and time.");
            return;
        }
        const timestamp = new Date(dateTime).toISOString();
        let logData = {};

        switch (labType) {
            case 'eGFR':
            case 'uACR':
                if (value) {
                    logData = { value: parseFloat(value), timestamp };
                    onSave(logData);
                }
                break;
            case 'Urine Protein':
                logData = { value: proteinValue, timestamp };
                onSave(logData);
                break;
        }
    };

    const renderForm = () => {
        switch (labType) {
            case 'eGFR':
                return (
                    <div>
                        <label className="text-sm font-medium text-text-secondary">eGFR (mL/min/1.73m²)</label>
                        <input type="number" step="0.1" value={value} onChange={e => setValue(e.target.value)} className="w-full p-2 border rounded-md mt-1 text-gray-900" placeholder="e.g., 95.5"/>
                    </div>
                );
            case 'uACR':
                return (
                    <div>
                        <label className="text-sm font-medium text-text-secondary">uACR (mg/g)</label>
                        <input type="number" step="0.1" value={value} onChange={e => setValue(e.target.value)} className="w-full p-2 border rounded-md mt-1 text-gray-900" placeholder="e.g., 25.0"/>
                    </div>
                );
            case 'Urine Protein':
                 return (
                    <div>
                         <label className="text-sm font-medium text-text-secondary">Urine Protein (CUE)</label>
                         <select value={proteinValue} onChange={e => setProteinValue(e.target.value as UrineProteinValue)} className="w-full p-2 border rounded-md mt-1 bg-white text-gray-900">
                             <option>Negative</option>
                             <option>Trace</option>
                             <option>+</option>
                             <option>++</option>
                             <option>+++</option>
                         </select>
                    </div>
                );
        }
    };

    return (
         <AnimatePresence>
            <motion.div
                // FIX: Replaced direct props with variants
                {...{
                    variants: backdropVariants,
                    initial: "hidden",
                    animate: "visible",
                    exit: "hidden",
                    className: "fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4",
                    onClick: onClose
                } as any}
            >
                <motion.div
                    // FIX: Replaced direct props with variants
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
                        <h2 className="text-lg font-bold text-text-primary">Log {labType}</h2>
                        <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100">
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
                                />
                            </div>
                            {renderForm()}
                        </div>
                    </main>
                    <footer className="p-4 bg-gray-50 border-t flex space-x-2">
                         <button onClick={onClose} className="flex-1 bg-gray-200 text-text-primary font-bold py-2 px-4 rounded-lg hover:bg-gray-300">Cancel</button>
                         <button onClick={handleSave} className="flex-1 bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-dark">Save</button>
                    </footer>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default LogLabTestModal;
