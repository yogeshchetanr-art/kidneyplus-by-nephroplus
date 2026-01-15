
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SparklesIcon, XIcon } from './icons';

interface MilestoneModalProps {
    isOpen: boolean;
    streakCount: number;
    onClose: () => void;
}

const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
};

const modalVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: { scale: 1, opacity: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 25 } },
};

const MilestoneModal: React.FC<MilestoneModalProps> = ({ isOpen, streakCount, onClose }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    {...{
                        variants: backdropVariants,
                        initial: "hidden",
                        animate: "visible",
                        exit: "hidden",
                        className: "fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[150] p-4",
                        onClick: onClose
                    } as any}
                >
                    <motion.div
                        {...{
                            variants: modalVariants,
                            className: "bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center relative overflow-hidden",
                            onClick: (e: React.MouseEvent) => e.stopPropagation()
                        } as any}
                    >
                        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-primary to-accent" />
                        
                        <div className="mb-4 flex justify-center">
                            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600">
                                <SparklesIcon className="w-8 h-8 animate-pulse" />
                            </div>
                        </div>

                        <h2 className="text-2xl font-bold text-text-primary mb-2">Keep it up!</h2>
                        <p className="text-text-secondary mb-6">
                            You’ve been consistent for <strong className="text-primary text-lg">{streakCount} days</strong> in a row.
                        </p>

                        <button
                            onClick={onClose}
                            className="w-full bg-primary text-white font-bold py-3 px-6 rounded-xl hover:bg-primary-dark transition-colors"
                        >
                            Continue Learning
                        </button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default MilestoneModal;
