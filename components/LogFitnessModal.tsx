
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon } from './icons';

type FitnessType = 'Move Time' | 'Meditation';

interface LogFitnessModalProps {
    fitnessType: FitnessType;
    onClose: () => void;
    onSave: (log: { minutes: number; timestamp: string }) => void;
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

const LogFitnessModal: React.FC<LogFitnessModalProps> = ({ fitnessType, onClose, onSave }) => {
    const [value, setValue] = useState('');
    const [dateTime, setDateTime] = useState(new Date().toISOString().slice(0, 16));

    const handleSave = () => {
        if (!dateTime || !value) {
            alert("Please fill out all fields.");
            return;
        }
        
        const timestamp = new Date(dateTime).toISOString();
        const logData = { minutes: parseInt(value), timestamp };
        
        onSave(logData);
    };
    
    const getFormDetails = () => {
        switch (fitnessType) {
            case 'Move Time': return { label: "Active Time (minutes)", placeholder: "e.g., 30", step: "1" };
            case 'Meditation': return { label: "Meditation Time (minutes)", placeholder: "e.g., 10", step: "1" };
            default: return { label: "", placeholder: "", step: "1"};
        }
    };
    
    const renderContent = () => {
        const details = getFormDetails();
        return (
            <div>
                <label className="text-sm font-medium text-text-secondary">{details.label}</label>
                <input
                    type="number"
                    step={details.step}
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    className="w-full p-2 border rounded-md mt-1 text-gray-900"
                    placeholder={details.placeholder}
                />
            </div>
        );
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
                        <h2 className="text-lg font-bold text-text-primary">Log {fitnessType}</h2>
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
                            {renderContent()}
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

export default LogFitnessModal;
