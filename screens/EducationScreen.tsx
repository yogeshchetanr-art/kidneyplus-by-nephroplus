
import React, { useState, useEffect, useCallback } from 'react';
// FIX: Added AnimatePresence to enable exit animations
import { motion, AnimatePresence } from 'framer-motion';
import { EDUCATION_REELS } from '../data/educationReels';
import ReelsViewer from '../components/ReelsViewer';
import { Page, LearningProgress } from '../types';
import { BookOpenIcon, ExerciseIcon, DietChartIcon, RelaxIcon, UsersIcon, ChevronDownIcon, SparklesIcon } from '../components/icons';
import * as db from '../services/dbService';
import MilestoneModal from '../components/MilestoneModal';

const ActionCard: React.FC<{icon: React.ReactElement; title: string; description: string; buttonText: string; onClick?: () => void;}> = ({ icon, title, description, buttonText, onClick }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center space-x-4">
        <div className="text-primary">
            {icon}
        </div>
        <div className="flex-1">
            <h3 className="font-bold text-text-primary">{title}</h3>
            <p className="text-sm text-text-secondary">{description}</p>
        </div>
        <button onClick={onClick} className="bg-primary text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-primary-dark transition-colors whitespace-nowrap">
            {buttonText}
        </button>
    </div>
);

// FIX: Changed icon type to allow cloning with className prop, resolving a TypeScript error.
const GridButton: React.FC<{ icon: React.ReactElement<{ className?: string }>, label: string, onClick?: () => void }> = ({ icon, label, onClick }) => (
    <button onClick={onClick} className="bg-white p-4 rounded-lg shadow-sm flex flex-col items-center justify-center text-center space-y-2 hover:shadow-md transition-shadow cursor-pointer w-full">
        <div className="w-12 h-12 bg-primary-lighter rounded-full flex items-center justify-center text-primary">
            {React.cloneElement(icon, { className: 'w-7 h-7' })}
        </div>
        <p className="font-semibold text-text-primary text-sm">{label}</p>
    </button>
);

// FIX: Added variants to resolve framer-motion prop type error
const faqVariants = {
    hidden: { opacity: 0, height: 0 },
    visible: { opacity: 1, height: 'auto' },
};

const FAQItem: React.FC<{ q: string, a: string }> = ({ q, a }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center text-left py-4">
                <span className="font-medium text-text-primary">{q}</span>
                <ChevronDownIcon className={`w-5 h-5 text-primary transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {/* FIX: Wrapped conditional motion component in AnimatePresence for exit animations */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        // FIX: Cast to any to resolve TS error with motion props
                        {...{
                            variants: faqVariants,
                            initial: "hidden",
                            animate: "visible",
                            exit: "hidden",
                            className: "pb-4 text-text-secondary text-sm"
                        } as any}
                    >
                        {a}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const FAQS = [
    { q: "What is CKD?", a: "Chronic Kidney Disease (CKD) means your kidneys are damaged and can't filter blood the way they should. This damage can cause wastes to build up in your body." },
    { q: "How can lifestyle changes help?", a: "Healthy lifestyle choices, like a balanced diet, regular exercise, and avoiding smoking, can help slow the progression of kidney disease, manage symptoms, and improve your overall quality of life." },
    { q: "Why is diet so important?", a: "A kidney-friendly diet limits certain minerals like sodium, potassium, and phosphorus to prevent them from building up in your body. This reduces the strain on your kidneys." },
    { q: "Can I still exercise with CKD?", a: "Yes! Regular physical activity is beneficial. It can help control blood pressure, blood sugar, and improve your mood. Always consult your doctor before starting a new exercise routine to find what's safe for you." }
];

const EducationScreen: React.FC<{ setActivePage?: (page: Page) => void }> = ({ setActivePage }) => {
    const [showReels, setShowReels] = useState(false);
    const [progress, setProgress] = useState<LearningProgress | null>(null);
    const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
    const [hitStreak, setHitStreak] = useState(0);

    const fetchProgress = useCallback(async () => {
        try {
            const p = await db.getLearningProgress();
            setProgress(p);
        } catch (e) {
            console.error(e);
        }
    }, []);

    useEffect(() => {
        fetchProgress();
    }, [fetchProgress]);
    
    const handleShowReels = () => {
        if (progress && progress.daily_reels_watched >= 3) {
            return; // Locked
        }
        setShowReels(true);
    };

    const handleReelComplete = async () => {
        try {
            const { progress: newProgress, milestoneHit } = await db.incrementReelCount();
            setProgress(newProgress);
            if (milestoneHit) {
                setHitStreak(milestoneHit);
                setMilestoneModalOpen(true);
                // Close reels to show modal
                setShowReels(false);
            } else if (newProgress.daily_reels_watched >= 3) {
                // Optional: Close reels automatically when daily limit hit? 
                // Or let ReelsViewer handle the "limit reached" UI.
                // We'll update state so UI reflects it immediately.
            }
        } catch (e) {
            console.error(e);
        }
    };

    const isLocked = progress && progress.daily_reels_watched >= 3;

    return (
        <>
            <div className="p-4 space-y-8">
                <header>
                    <h1 className="text-3xl font-bold text-text-primary">Education Hub</h1>
                    <p className="text-text-secondary mt-1">Your daily guide to a healthier life.</p>
                </header>

                {/* Learning Progress Section */}
                <section className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-end mb-2">
                        <div>
                            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Daily Learning</p>
                            <h2 className="text-2xl font-bold text-primary">
                                {progress ? progress.daily_reels_watched : 0}<span className="text-gray-400 text-lg">/3</span> <span className="text-sm font-normal text-text-primary">lessons</span>
                            </h2>
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide flex items-center justify-end">
                                <SparklesIcon className="w-3 h-3 mr-1 text-yellow-500" /> Streak
                            </p>
                            <p className="text-xl font-bold text-text-primary">{progress ? progress.streak_count : 0} <span className="text-sm font-normal">days</span></p>
                        </div>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                        <div 
                            className={`h-2.5 rounded-full transition-all duration-500 ${isLocked ? 'bg-green-500' : 'bg-primary'}`} 
                            style={{ width: `${Math.min(((progress?.daily_reels_watched || 0) / 3) * 100, 100)}%` }}
                        ></div>
                    </div>
                    {isLocked && (
                        <p className="text-xs text-green-600 font-medium mt-2 text-center bg-green-50 py-1 rounded">
                            You’ve completed today’s 3 lessons. Come back tomorrow!
                        </p>
                    )}
                </section>

                <section>
                    <div 
                        onClick={handleShowReels}
                        className={`relative p-6 rounded-2xl shadow-lg text-white flex flex-col items-center text-center transition-all ${isLocked ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-br from-primary to-primary-dark cursor-pointer hover:shadow-xl'}`}
                    >
                        <div className="w-16 h-16 mb-3 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9" viewBox="0 0 20 20" fill="currentColor">
                               <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 001.553.832l3-2a1 1 0 000-1.664l-3-2z" />
                           </svg>
                        </div>
                        <h2 className="text-xl font-bold">CKD Learning Reels</h2>
                        <p className="text-sm opacity-90 mt-1">
                            {isLocked ? "Daily limit reached." : "Swipe through daily tips, facts, and motivation."}
                        </p>
                        
                        {/* Lock Overlay visual if needed, though gray background works */}
                    </div>
                </section>
                
                <ActionCard 
                    icon={<UsersIcon className="w-8 h-8"/>} 
                    title="Join My Community" 
                    description="Connect with others on a similar journey." 
                    buttonText="Connect Now" 
                    onClick={() => setActivePage && setActivePage(Page.Community)} 
                />

                <section>
                    <h2 className="text-xl font-bold text-text-primary mb-4">Learning Modules</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <GridButton icon={<BookOpenIcon />} label="CKD Learnings" onClick={() => setActivePage && setActivePage(Page.CKDLearnings)} />
                        <GridButton icon={<ExerciseIcon />} label="Exercise Learnings" onClick={() => setActivePage && setActivePage(Page.ExerciseVideos)} />
                        <GridButton icon={<DietChartIcon />} label="Diet Learnings" onClick={() => setActivePage && setActivePage(Page.DietLearnings)} />
                        <GridButton icon={<RelaxIcon />} label="Wellness Learnings" onClick={() => setActivePage && setActivePage(Page.WellnessLearnings)} />
                    </div>
                </section>

                <section>
                    <h2 className="text-xl font-bold text-text-primary mb-2">Frequently Asked Questions</h2>
                    <div className="bg-white p-4 rounded-lg shadow-sm">
                        {FAQS.map((faq, i) => <FAQItem key={i} q={faq.q} a={faq.a} />)}
                    </div>
                </section>

            </div>
            
            {showReels && !isLocked && (
                <ReelsViewer 
                    reels={EDUCATION_REELS} 
                    onClose={() => { setShowReels(false); fetchProgress(); }} 
                    onReelComplete={handleReelComplete}
                    currentCount={progress ? progress.daily_reels_watched : 0}
                />
            )}

            <MilestoneModal 
                isOpen={milestoneModalOpen}
                streakCount={hitStreak}
                onClose={() => setMilestoneModalOpen(false)}
            />
        </>
    );
};

export default EducationScreen;
