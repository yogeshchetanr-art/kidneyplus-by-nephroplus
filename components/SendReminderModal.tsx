
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PatientProfile } from '../types';
import { XIcon, SparklesIcon } from './icons';
import * as db from '../services/dbService';

interface SendReminderModalProps {
    patient: PatientProfile;
    onClose: () => void;
}

const backdropVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 } };
const modalVariants = { hidden: { scale: 0.9, y: 20 }, visible: { scale: 1, y: 0 } };

const SendReminderModal: React.FC<SendReminderModalProps> = ({ patient, onClose }) => {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [dueAt, setDueAt] = useState(new Date().toISOString().slice(0, 16));
    const [severity, setSeverity] = useState<'routine' | 'important' | 'critical'>('routine');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSend = async () => {
        if (!title || !body || !dueAt) {
            setError("All fields are required.");
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            await db.sendReminder(patient.user_id, title, body, new Date(dueAt).toISOString(), severity);
            alert('Reminder sent successfully!');
            onClose();
        } catch (err: any) {
            setError(err.message || "Failed to send reminder.");
        } finally {
            setIsLoading(false);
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
                    onClick: onClose
                } as any}
            >
                <motion.div
                    {...{
                        variants: modalVariants,
                        className: "bg-white rounded-lg shadow-xl w-full max-w-md",
                        onClick: (e: React.MouseEvent) => e.stopPropagation()
                    } as any}
                >
                    <header className="flex justify-between items-center p-4 border-b">
                        <h2 className="text-lg font-bold text-text-primary">Send Reminder to {patient.full_name}</h2>
                        <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100">
                            <XIcon className="w-6 h-6 text-text-secondary" />
                        </button>
                    </header>
                    <main className="p-4 space-y-4">
                        <div>
                            <label className="text-sm font-medium text-text-secondary">Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                className="w-full p-2 border rounded-md mt-1 text-gray-900"
                                placeholder="e.g., Don't forget your meds"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-text-secondary">Message</label>
                            <textarea
                                value={body}
                                onChange={e => setBody(e.target.value)}
                                className="w-full p-2 border rounded-md mt-1 text-gray-900"
                                rows={3}
                                placeholder="e.g., Please remember to take your evening blood pressure medication."
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-text-secondary">Due Date & Time</label>
                                <input
                                    type="datetime-local"
                                    value={dueAt}
                                    onChange={e => setDueAt(e.target.value)}
                                    className="w-full p-2 border rounded-md mt-1 text-gray-900"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-text-secondary">Severity</label>
                                <select
                                    value={severity}
                                    onChange={e => setSeverity(e.target.value as any)}
                                    className="w-full p-2 border rounded-md mt-1 bg-white text-gray-900"
                                >
                                    <option value="routine">Routine</option>
                                    <option value="important">Important</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                        </div>
                        <div className="text-xs text-text-secondary bg-gray-50 p-2 rounded">
                            {severity === 'routine' && "Routine: Shown 12h before due time."}
                            {severity === 'important' && "Important: Shown 24h before due time."}
                            {severity === 'critical' && "Critical: Shown immediately until read."}
                        </div>
                        {error && <p className="text-sm text-red-600">{error}</p>}
                    </main>
                    <footer className="p-4 bg-gray-50 border-t">
                        <button
                            onClick={handleSend}
                            disabled={isLoading}
                            className="w-full bg-primary text-white font-bold py-2.5 rounded-lg hover:bg-primary-dark disabled:bg-primary-light"
                        >
                            {isLoading ? 'Sending...' : 'Send Reminder'}
                        </button>
                    </footer>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default SendReminderModal;
