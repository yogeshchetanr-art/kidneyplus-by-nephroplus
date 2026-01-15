
import React, { useState, useEffect, useCallback } from 'react';
import * as db from '../services/dbService';
import { generateJourneyPlan } from '../services/journeyService';
import { JourneyEvent, JourneyEventStatus, JourneyEventType, Page, PersonalInfo } from '../types';
import { DietChartIcon, ExerciseIcon, StethoscopeIcon, TrackVitalsIcon, FlaskConicalIcon, CheckCircleIcon, ClockIcon, XCircleIcon, BloodDropIcon, SparklesIcon } from '../components/icons';
import { supabase } from '../lib/supabaseClient';

interface JourneyScreenProps {
  setActivePage: (page: Page) => void;
}

const statusInfo: Record<JourneyEventStatus, { icon: React.ReactElement; textClass: string; }> = {
    'Pending': { icon: <ClockIcon className="w-4 h-4 text-yellow-500" />, textClass: 'text-yellow-600' },
    'Completed': { icon: <CheckCircleIcon className="w-4 h-4 text-green-500" />, textClass: 'text-green-600' },
    'Missed': { icon: <XCircleIcon className="w-4 h-4 text-red-500" />, textClass: 'text-red-600' },
};

const getEventVisuals = (event: JourneyEvent): { icon: React.FC<{ className?: string }>, iconColor: string, borderColor: string, bgColor: string } => {
    let icon: React.FC<{ className?: string }> = TrackVitalsIcon;
    let iconColor = 'text-primary';
    let borderColor = 'border-primary';
    let bgColor = 'bg-primary-lighter';

    const titleLower = event.title.toLowerCase();

    if (titleLower.includes('doctor') || event.type === 'Doctor') {
        icon = StethoscopeIcon;
        iconColor = 'text-indigo-600';
        borderColor = 'border-indigo-500';
        bgColor = 'bg-indigo-100';
    } else if (titleLower.includes('lab test') || event.type === 'Lab Test') {
        icon = FlaskConicalIcon;
        iconColor = 'text-accent';
        borderColor = 'border-accent';
        bgColor = 'bg-accent-light';
    } else if (titleLower.includes('blood pressure')) {
        icon = TrackVitalsIcon;
        iconColor = 'text-blue-600';
        borderColor = 'border-blue-500';
        bgColor = 'bg-blue-100';
    } else if (titleLower.includes('glucose')) {
        icon = BloodDropIcon;
        iconColor = 'text-green-600';
        borderColor = 'border-green-500';
        bgColor = 'bg-green-100';
    } else if (event.type === 'Dietitian') {
        icon = DietChartIcon;
    } else if (event.type === 'Physiotherapist') {
        icon = ExerciseIcon;
    }

    return { icon, iconColor, borderColor, bgColor };
};


// Extended Event interface to hold the logged value for display (e.g. "120/80")
interface JourneyEventWithData extends JourneyEvent {
    loggedValue?: string;
}

const JourneyEventCard: React.FC<{ event: JourneyEventWithData; dateStr: string; onAction: () => void }> = ({ event, dateStr, onAction }) => {
    const buttonText: Record<JourneyEventType, string> = {
        'Dietitian': 'View Plan',
        'Physiotherapist': 'View Plan',
        'Doctor': 'Book Consult',
        'Vitals': 'Log Now',
        'Lab Test': 'Upload Report',
    };
    
    return (
        <div className="bg-white p-4 rounded-lg shadow-sm w-full">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm font-semibold text-text-primary">{event.title}</p>
                    <p className="text-xs text-text-secondary mt-1">{event.description}</p>
                    <p className="text-xs font-medium text-primary mt-2">{dateStr}</p>
                </div>
                <div className="flex flex-col items-end">
                    <div className={`flex items-center space-x-1 text-xs font-semibold ${statusInfo[event.status].textClass}`}>
                        {statusInfo[event.status].icon}
                        <span>{event.status}</span>
                    </div>
                    {event.status === 'Completed' && event.loggedValue && (
                        <span className="text-xs font-bold text-text-primary mt-1 bg-gray-100 px-2 py-0.5 rounded">
                            {event.loggedValue}
                        </span>
                    )}
                </div>
            </div>
            {/* Only show action button if Pending and not a Nurse Check-in */}
            {event.status !== 'Completed' && !event.title.includes('Nurse') && (
                <div className="mt-3 pt-3 border-t flex justify-end">
                    <button onClick={onAction} className="bg-primary text-white text-sm font-bold py-1.5 px-4 rounded-lg hover:bg-primary-dark transition-colors">
                        {buttonText[event.type] || 'Open'}
                    </button>
                </div>
            )}
            {event.title.includes('Nurse') && event.status !== 'Completed' && (
                 <div className="mt-3 pt-3 border-t flex justify-end">
                    <span className="text-xs text-text-secondary italic">Waiting for nurse update...</span>
                </div>
            )}
        </div>
    );
};

const JourneyScreen: React.FC<JourneyScreenProps> = ({ setActivePage }) => {
    const [journey, setJourney] = useState<JourneyEventWithData[] | null>(null);
    // Init from cache
    const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(() => db.getCachedPersonalInfo());
    const [currentDay, setCurrentDay] = useState(0);
    
    // Logic to generate timeline based on info
    const calculateJourney = useCallback(async (info: PersonalInfo) => {
        if (!info || !info.ckdStage) {
            setJourney([]); // Set empty array instead of null to stop loading state
            return;
        }

        // Get the onboarding date (journey start date)
        let onboardingDateStr = info.onboardingDate;
        if (!onboardingDateStr) {
            onboardingDateStr = db.getOnboardingDate() || new Date().toISOString();
        }
        
        const onboardingDate = new Date(onboardingDateStr);
        const today = new Date();
        const dayDiff = Math.floor((today.getTime() - onboardingDate.getTime()) / (1000 * 3600 * 24));
        setCurrentDay(dayDiff >= 0 ? dayDiff : 0);

        // Use duration from profile
        const programDuration = info.programDuration;

        if (programDuration) {
            const events = generateJourneyPlan(info.ckdStage, programDuration);
            
            // If generation failed (empty events), stop here
            if (!events || events.length === 0) {
                console.warn("No journey events generated.");
                setJourney([]);
                return;
            }

            // --- Zero Latency Data Aggregation ---
            // 1. Try to get cached data immediately
            let vitals = db.getCachedVitals();
            let appointments = db.getCachedMyAppointments();
            let progress = db.getCachedJourneyProgress();

            // 2. Refresh data in background (SWR pattern)
            // We call the async getters which will update the cache and resolve
            const fetchData = async () => {
                const [freshVitals, freshAppointments, freshProgress] = await Promise.all([
                    db.getVitals(),
                    db.getMyAppointments(),
                    db.getJourneyProgress()
                ]);
                return { freshVitals, freshAppointments, freshProgress };
            };

            const processEvents = (
                v: typeof vitals, 
                a: typeof appointments, 
                p: typeof progress
            ) => {
                return events.map(event => {
                    const eventDate = new Date(onboardingDate);
                    eventDate.setDate(onboardingDate.getDate() + event.day);
                    const eventDateStr = eventDate.toISOString().split('T')[0];

                    let status: JourneyEventStatus = 'Pending';
                    let loggedValue: string | undefined = undefined;
                    
                    if (event.title.toLowerCase().includes('blood pressure')) {
                        const bpLog = v?.bp.find(l => l.timestamp.startsWith(eventDateStr));
                        if (bpLog && bpLog.systolic > 0 && bpLog.diastolic > 0) {
                            status = 'Completed';
                            loggedValue = `${bpLog.systolic}/${bpLog.diastolic} mmHg`;
                        }
                    } else if (event.title.toLowerCase().includes('glucose')) {
                        const glucLog = v?.glucose.find(l => l.timestamp.startsWith(eventDateStr));
                        if (glucLog && glucLog.level > 0) {
                            status = 'Completed';
                            loggedValue = `${glucLog.level} mg/dL`;
                        }
                    } else if (event.type === 'Doctor') {
                        const appt = a?.find(appt => appt.startTime.startsWith(eventDateStr));
                        if (appt) {
                            status = 'Completed';
                            loggedValue = 'Booked';
                        }
                    }
                    
                    // Override with explicit progress status
                    if (p && p[event.id]) {
                        status = p[event.id];
                    }

                    if (status !== 'Completed') {
                        if (dayDiff > event.day) status = 'Missed';
                    }

                    return { ...event, status, loggedValue };
                });
            };

            // Render immediately with whatever cache we have (or empty structures if null)
            const initialProcessedEvents = processEvents(
                vitals || { bp: [], weight: [], glucose: [] },
                appointments || [],
                progress || {}
            );
            setJourney(initialProcessedEvents);

            // Fetch fresh data and update
            fetchData().then(({ freshVitals, freshAppointments, freshProgress }) => {
                const freshEvents = processEvents(freshVitals, freshAppointments, freshProgress);
                // Simple equality check to avoid unnecessary re-renders could be added here
                // For now, just update
                setJourney(freshEvents);
            }).catch(e => console.error("Background journey refresh failed", e));

        } else {
            setJourney([]);
        }
    }, []);

    const initializeJourney = useCallback(async () => {
        try {
            const info = await db.getPersonalInfo(); // Fetch fresh data
            if (info) {
                setPersonalInfo(info);
                calculateJourney(info);
            }
        } catch (e) {
            console.error("Error initializing journey:", e);
        }
    }, [calculateJourney]);

    useEffect(() => {
        // Initial calculation if we have cached info
        if (personalInfo) {
            calculateJourney(personalInfo);
        }
        // Then fetch fresh
        initializeJourney();
        
        const handleFocus = () => {
            initializeJourney();
        };
        window.addEventListener('focus', handleFocus);
        return () => window.removeEventListener('focus', handleFocus);
    }, [initializeJourney, calculateJourney]); 

    const handleSelectProgram = async (duration: 6 | 12) => {
        if (!personalInfo) return;
        // Update profile with duration
        await db.savePersonalInfo({ ...personalInfo, programDuration: duration });
        // Re-init journey
        initializeJourney();
    };

    const handleChangeProgram = async () => {
        if (!personalInfo) return;
        // Clear duration
        if (window.confirm("Change program duration? Your progress might be reset visually.")) {
             await db.savePersonalInfo({ ...personalInfo, programDuration: null });
             initializeJourney();
        }
    };

    const handleAction = async (event: JourneyEvent) => {
        // Navigation only - no manual completion for the user.
        // Completion is derived from data (logs/appointments).
        switch (event.type) {
            case 'Dietitian':
            case 'Physiotherapist':
            case 'Doctor':
                setActivePage(Page.Store);
                break;
            case 'Vitals':
                setActivePage(Page.Tracker);
                break;
            case 'Lab Test':
                setActivePage(Page.Symptoms);
                break;
        }
    };

    const getEventDate = (dayOffset: number): string => {
        if (!personalInfo || !personalInfo.onboardingDate) return `Day ${dayOffset}`;
        const start = new Date(personalInfo.onboardingDate);
        const eventDate = new Date(start);
        eventDate.setDate(start.getDate() + dayOffset);
        return eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' });
    };

    if (personalInfo === null) {
        return (
             <div className="p-4 text-center">
                <h1 className="text-2xl font-bold text-text-primary">Your Health Journey</h1>
                <div className="mt-8 bg-white p-6 rounded-lg shadow-sm">
                    <SparklesIcon className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
                    <p className="text-text-secondary">Loading your profile...</p>
                </div>
            </div>
        )
    }

    if (!personalInfo.ckdStage) {
        return (
            <div className="p-4 text-center">
                <h1 className="text-2xl font-bold text-text-primary">Your Health Journey</h1>
                <div className="mt-8 bg-white p-6 rounded-lg shadow-sm">
                    <p className="text-text-secondary">Please complete your profile with your CKD Stage to generate your personalized health journey.</p>
                    <button onClick={() => setActivePage(Page.Profile)} className="mt-4 bg-primary text-white font-bold py-2 px-6 rounded-lg">
                        Go to Profile
                    </button>
                </div>
            </div>
        );
    }
    
    // Check duration from profile
    if (!personalInfo.programDuration) {
        return (
            <div className="p-4 text-center">
                <h1 className="text-2xl font-bold text-text-primary">Select Your Journey</h1>
                <div className="mt-8 bg-white p-6 rounded-lg shadow-sm">
                    <p className="text-text-secondary">Choose the program duration that best fits your health goals.</p>
                    <div className="mt-4 flex flex-col space-y-4">
                        <button onClick={() => handleSelectProgram(6)} className="w-full bg-primary text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-primary-dark">
                            6-Month Program
                        </button>
                         <button onClick={() => handleSelectProgram(12)} className="w-full bg-primary-dark text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-primary">
                            12-Month Program
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Loading State specifically for Journey generation
    if (journey === null) {
        return (
            <div className="p-4 text-center">
                <h1 className="text-3xl font-bold text-text-primary mb-6 text-left">Your Health Journey</h1>
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-lg shadow-sm">
                    <SparklesIcon className="w-10 h-10 text-primary animate-spin mb-4" />
                    <p className="text-text-secondary font-medium">Generating your personalized plan...</p>
                </div>
            </div>
        );
    }

    const programDurationDays = personalInfo.programDuration * 30;
    const progress = Math.min((currentDay / programDurationDays) * 100, 100);

    return (
        <div className="p-4">
            <header className="mb-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-text-primary">Your Health Journey</h1>
                    <button onClick={handleChangeProgram} className="text-sm font-medium text-primary hover:underline">Change Program</button>
                </div>
                <p className="text-text-secondary mt-1">{programDurationDays}-Day Personalised Program</p>
                <div className="mt-4">
                    <div className="flex justify-between text-sm font-semibold text-primary mb-1">
                        <span>Day {currentDay}</span>
                        <span>{progress.toFixed(0)}% Complete</span>
                    </div>
                    <div className="w-full bg-primary-lighter rounded-full h-2.5">
                        <div className="bg-primary h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            </header>
            
            <div className="relative pl-5">
                {/* Timeline Line */}
                <div className="absolute left-10 top-0 bottom-0 w-0.5 bg-gray-200"></div>

                <div className="space-y-6">
                    {journey.length === 0 ? (
                        <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                            <p className="text-text-secondary">No journey steps found for your current stage and duration.</p>
                        </div>
                    ) : (
                        journey.map((event) => {
                            const { icon: EventIcon, iconColor, borderColor, bgColor } = getEventVisuals(event);
                            return (
                                <div key={event.id} className="flex items-start space-x-4 relative">
                                    <div className="absolute left-0 top-1.5 text-right w-16 -ml-9 pr-4">
                                    <p className="font-bold text-sm text-text-primary">Day {event.day}</p>
                                    </div>
                                    <div className={`relative z-10 w-11 h-11 rounded-full flex items-center justify-center border-2 ${borderColor} ${bgColor}`}>
                                        <EventIcon className={`w-6 h-6 ${iconColor}`} />
                                    </div>
                                    <div className="flex-1 pt-1.5">
                                    <JourneyEventCard event={event} dateStr={getEventDate(event.day)} onAction={() => handleAction(event)} />
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default JourneyScreen;
