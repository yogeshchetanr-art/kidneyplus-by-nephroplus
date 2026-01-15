
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon } from './icons';

interface AboutProgramModalProps {
    isOpen: boolean;
    onClose: () => void;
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

const AboutProgramModal: React.FC<AboutProgramModalProps> = ({ isOpen, onClose }) => {
    return (
        <AnimatePresence>
            {isOpen && (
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
                            className: "bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] grid grid-rows-[auto_1fr_auto]",
                            onClick: (e: React.MouseEvent) => e.stopPropagation()
                        } as any}
                    >
                        <header className="flex justify-between items-center p-4 border-b bg-white">
                            <h2 className="text-lg font-bold text-text-primary">About Our Kidney+ Programme</h2>
                            <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100">
                                <XIcon className="w-6 h-6 text-text-secondary" />
                            </button>
                        </header>
                        <main className="p-6 overflow-y-auto space-y-4">
                            <p className="text-text-primary font-semibold">
                                Welcome to a proactive approach to kidney health. Our programme is designed to empower you with the knowledge, tools, and support needed to prevent or manage early-stage Chronic Kidney Disease (CKD).
                            </p>
                            <p className="text-text-secondary">
                                We believe that through guided lifestyle modifications, personalized health tracking, and continuous education, you can take control of your health and significantly improve your quality of life.
                            </p>
                            <div>
                                <h3 className="font-bold text-text-primary mb-2">Key Features:</h3>
                                <ul className="list-disc list-inside space-y-2 text-text-secondary">
                                    <li>
                                        <strong>Personalized Health Tracking:</strong> Log your vitals, diet, fitness, and symptoms to see trends and gain insights into your health journey.
                                    </li>
                                    <li>
                                        <strong>AI-Powered Insights:</strong> Our smart assistant helps you understand your data, providing gentle encouragement and highlighting progress.
                                    </li>
                                    <li>
                                        <strong>Daily Education Reels:</strong> Bite-sized, engaging content to help you learn about CKD management in a simple and fun way.
                                    </li>
                                    <li>
                                        <strong>Guided Care Plans:</strong> Access tools like our AI Diet Planner to get meal plans tailored to your specific health needs.
                                    </li>
                                    <li>
                                        <strong>Community Support:</strong> Connect with others on a similar journey, share experiences, and find motivation in our supportive community.
                                    </li>
                                </ul>
                            </div>
                            <p className="text-text-secondary">
                                Our goal is to be your trusted partner in health. By using this app consistently, you are making a commitment to a healthier future.
                            </p>
                        </main>
                        <footer className="p-4 bg-gray-50 border-t text-right">
                            <button
                                onClick={onClose}
                                className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-primary-dark transition-colors"
                            >
                                Get Started
                            </button>
                        </footer>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AboutProgramModal;
