
import React, { useEffect, useState, useMemo } from 'react';
import { Page, HealthTab, TrackerTab, HomeCard, Vitals } from '../types';
import * as db from '../services/dbService';
import { generateReminders } from '../services/reminderService';
import { 
    SearchIcon, BellIcon, UserIcon, ArrowRightIcon,
    TrackVitalsIcon, SymptomsIcon, ReportsIcon,
    CarePlanIcon,
    ExerciseIcon, AssessmentIcon, PrescriptionIcon,
    CalendarIcon, ClockIcon, UsersIcon, StethoscopeIcon, BookOpenIcon, DietChartIcon
} from '../components/icons';
import AboutProgramModal from '../components/AboutProgramModal';
import AllTrendsModal from '../components/AllTrendsModal';
import SearchModal from '../components/SearchModal';

interface HomeScreenProps {
  setActivePage: (page: Page) => void;
  setActivePageWithTab: (page: Page, tab: HealthTab | TrackerTab) => void;
  profilePicture: string | null;
  healthScore: number | null;
  userName: string | null;
  reminderVersion: number;
  vitals: Vitals; // Receive vitals as props
}

const QuickActionButton: React.FC<{ icon: React.ReactElement<{ className?: string }>; label: string; bgColor: string; iconColor: string; onClick?: () => void }> = ({ icon, label, bgColor, iconColor, onClick }) => (
    <button onClick={onClick} className="flex flex-col items-center space-y-2 text-center group">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${bgColor} transition-transform group-hover:scale-105`}>
            {React.cloneElement(icon, { className: `w-8 h-8 ${iconColor}` })}
        </div>
        <span className="text-xs text-text-secondary font-medium">{label}</span>
    </button>
);

const TrendChart: React.FC<{ data: number[]; color: string }> = ({ data, color }) => (
    <div className="flex items-end space-x-1 h-4 mt-2">
      {data.map((val, i) => (
        <div key={i} className={`w-1.5 rounded-full ${color}`} style={{ height: `${val * 12.5}%`}} />
      ))}
    </div>
);
  
const TrendCard: React.FC<{ title: string; value: string; change: string; chartData: number[]; chartColor: string }> = ({ title, value, change, chartData, chartColor }) => (
    <div className="bg-white p-3 rounded-lg shadow-sm">
        <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-text-secondary">{title}</span>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-gray-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
            </svg>
        </div>
        <p className="text-xl font-bold text-text-primary mt-1">{value}</p>
        <p className={`text-xs ${change.startsWith('+') ? 'text-red-500' : 'text-green-600'}`}>{change}</p>
        <TrendChart data={chartData} color={chartColor} />
    </div>
);

const ActionCard: React.FC<{icon: React.ReactElement<{ className?: string }>; title: string; description: string; buttonText: string; onClick?: () => void;}> = ({ icon, title, description, buttonText, onClick }) => (
    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center space-x-4">
        <div className="bg-primary-lighter p-3 rounded-full text-accent">
            {React.cloneElement(icon, { className: "w-8 h-8"})}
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

// Map of icon types to components
const REMINDER_ICON_MAP: Record<string, React.ElementType> = {
    'health_score': AssessmentIcon,
    'consultation': StethoscopeIcon,
    'prescription': PrescriptionIcon,
    'care_plan': CalendarIcon,
    'diet_chart': DietChartIcon,
    'exercise': ExerciseIcon,
    'custom': BellIcon,
};

const ReminderCard: React.FC<{ card: HomeCard; onCtaClick: (deeplink: string) => void }> = ({ card, onCtaClick }) => {
    // Resolve icon component from the type string
    const IconComponent = REMINDER_ICON_MAP[card.iconType] || AssessmentIcon;

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm flex items-center space-x-4">
            <div className="bg-primary-lighter p-3 rounded-full text-accent">
                 <IconComponent className="w-8 h-8" />
            </div>
            <div className="flex-1">
                <h3 className="font-bold text-text-primary">{card.title}</h3>
                <p className="text-sm text-text-secondary">{card.subtitle}</p>
            </div>
            <button onClick={() => onCtaClick(card.deeplink)} className="bg-primary text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-primary-dark transition-colors whitespace-nowrap">
                {card.cta_label}
            </button>
        </div>
    );
};


const HomeScreen: React.FC<HomeScreenProps> = ({ setActivePage, setActivePageWithTab, profilePicture, healthScore, userName, reminderVersion, vitals }) => {
  const [greeting, setGreeting] = useState('Good Afternoon');
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showAllTrendsModal, setShowAllTrendsModal] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  // Use cached cards initially
  const [homeCards, setHomeCards] = useState<HomeCard[]>(() => {
      try {
          // Changed cache key to invalidate old broken cache containing React Elements
          const cached = localStorage.getItem('cached_home_cards_v2');
          return cached ? JSON.parse(cached) : [];
      } catch {
          return [];
      }
  });
  
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    async function fetchInitialData() {
        try {
            const { home_cards } = await generateReminders();
            // Cache the result for next load - using new key
            localStorage.setItem('cached_home_cards_v2', JSON.stringify(home_cards));
            setHomeCards(home_cards || []);
        } catch (error) {
            console.error("Failed to generate reminders:", error);
            setHomeCards([]);
        }
    }
    fetchInitialData();
  }, [reminderVersion]);

  const getScoreColor = () => {
    if (healthScore === null || healthScore <= 0) return 'text-gray-500';
    if (healthScore < 50) return 'text-accent'; // Red
    if (healthScore < 80) return 'text-yellow-500'; // Yellow
    return 'text-green-500'; // Green
  };

  const handleDeeplink = (deeplink: string) => {
    try {
        const url = new URL(deeplink);
        const pageKey = url.hostname; // Use hostname for routing (e.g., 'healthscore')

        // A simple mapping from deeplink path to Page enum
        const pageMapping: { [key: string]: Page } = {
            'healthscore': Page.HealthScore,
            'consultation': Page.MyConsultations,
            'prescriptions': Page.Prescriptions,
            'careplan': Page.Journey,
            'diet': Page.Tracker,
            'exercise': Page.Tracker,
            'home': Page.Home,
        };

        const targetPage = pageMapping[pageKey];
        if (targetPage) {
            if (targetPage === Page.Tracker) {
                const tab = pageKey === 'diet' ? 'Diet' : 'Fitness';
                setActivePageWithTab(Page.Tracker, tab);
            } else {
                setActivePage(targetPage);
            }
        } else {
            console.warn(`No page mapping found for deeplink hostname: ${pageKey}`);
        }
    } catch (error) {
        console.error("Invalid deeplink:", deeplink, error);
    }
  };

  // --- Dynamic Trend Data (Memoized) ---
    const { latestBp, previousBp, latestWeight, previousWeight, latestGlucose, previousGlucose, bpChartData, weightChartData, glucoseChartData } = useMemo(() => {
        const sortedBp = [...(vitals?.bp || [])].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        const sortedWeight = [...(vitals?.weight || [])].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        const sortedGlucose = [...(vitals?.glucose || [])].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        const latestBp = sortedBp[0];
        const previousBp = sortedBp[1];
        
        const latestWeight = sortedWeight[0];
        const previousWeight = sortedWeight[1];

        const latestGlucose = sortedGlucose[0];
        const previousGlucose = sortedGlucose[1];

        const normalizeChartData = (logs: {value: number}[]) => {
            const last7 = logs.slice(0, 7).reverse();
            if (last7.length === 0) return [];
            const values = last7.map(l => l.value);
            const min = Math.min(...values);
            const max = Math.max(...values);
            if (max === min) return values.map(() => 4);
            return values.map(v => 1 + ((v - min) / (max - min || 1)) * 7);
        };

        const bpChartData = normalizeChartData(sortedBp.map(l => ({ value: (l.systolic + l.diastolic) / 2 })));
        const weightChartData = normalizeChartData(sortedWeight.map(l => ({ value: l.weight })));
        const glucoseChartData = normalizeChartData(sortedGlucose.map(l => ({ value: l.level })));

        return { latestBp, previousBp, latestWeight, previousWeight, latestGlucose, previousGlucose, bpChartData, weightChartData, glucoseChartData };
    }, [vitals]);
    
    const getBpChange = () => {
        if (!latestBp || !previousBp) return "Stable";
        const latestAvg = (latestBp.systolic + latestBp.diastolic) / 2;
        const prevAvg = (previousBp.systolic + previousBp.diastolic) / 2;
        if (prevAvg === 0) return "Stable";
        const change = ((latestAvg - prevAvg) / prevAvg) * 100;
        if (Math.abs(change) < 1) return "Stable";
        return `${change > 0 ? '+' : ''}${change.toFixed(0)}%`;
    }

    const getWeightChange = () => {
        if (!latestWeight || !previousWeight) return "Stable";
        const change = latestWeight.weight - previousWeight.weight;
        if (Math.abs(change) < 0.1) return "Stable";
        return `${change > 0 ? '+' : ''}${change.toFixed(1)} kg`;
    }
    
    const getGlucoseChange = () => {
        if (!latestGlucose || !previousGlucose) return "Stable";
        if (Math.abs(latestGlucose.level - previousGlucose.level) < 5) return "Stable";
        const change = latestGlucose.level - previousGlucose.level;
        return `${change > 0 ? '+' : ''}${change} mg/dL`;
    }

  return (
    <>
      <div className="bg-white">
        <div className="p-4 space-y-6">
          {/* Header */}
          <header className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-text-primary">Hello {userName ? userName.split(' ')[0] : 'there'}!</h1>
              <p className="text-text-secondary">{greeting}</p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowAboutModal(true)}
                className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                aria-label="About Our Kidney+ Programme"
              >
                <BookOpenIcon className="w-6 h-6 text-primary" />
                <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full ring-1 ring-white" />
              </button>
              <button onClick={() => setIsSearchOpen(true)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors" aria-label="Search">
                <SearchIcon className="w-6 h-6 text-text-secondary" />
              </button>
              <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors" aria-label="Notifications">
                <BellIcon className="w-6 h-6 text-text-secondary" />
              </button>
              <button onClick={() => setActivePage(Page.Profile)} className="w-10 h-10 bg-primary-lighter rounded-full flex items-center justify-center hover:bg-primary-light transition-colors overflow-hidden">
                  {profilePicture ? (
                    <img src={profilePicture} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="w-6 h-6 text-primary" />
                  )}
              </button>
            </div>
          </header>
          
          {/* Health Score Card */}
          <button onClick={() => setActivePage(Page.HealthScore)} className="w-full text-left p-5 rounded-2xl bg-gradient-to-br from-primary-lighter to-primary-light shadow-sm relative overflow-hidden hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-primary-lighter rounded-full flex items-center justify-center text-accent shadow-inner">
                      <AssessmentIcon className="h-7 w-7" />
                  </div>
                  <div>
                      <h2 className="text-lg font-bold text-text-primary">Health Score</h2>
                      <p className={`font-semibold ${getScoreColor()}`}>
                        {healthScore && healthScore > 0 ? healthScore.toFixed(0) : '--'}
                        <span className="text-gray-400"> / 100</span>
                      </p>
                  </div>
              </div>
              <div className="absolute top-1/2 right-6 -translate-y-1/2 text-gray-400">
                  <ArrowRightIcon className="w-8 h-8" />
              </div>
              <p className="mt-4 text-sm text-text-secondary">Complete your health assessment</p>
          </button>

          {/* Quick Action */}
          <section>
              <h2 className="text-xl font-bold text-text-primary mb-4">Quick Action</h2>
              <div className="grid grid-cols-4 gap-y-6 gap-x-2">
                  <QuickActionButton icon={<SymptomsIcon />} label="Symptoms" bgColor="bg-primary-lighter" iconColor="text-accent" onClick={() => setActivePageWithTab(Page.Symptoms, 'Symptoms')} />
                  <QuickActionButton icon={<ReportsIcon />} label="Reports" bgColor="bg-primary-lighter" iconColor="text-accent" onClick={() => setActivePageWithTab(Page.Symptoms, 'Reports')} />
                  <QuickActionButton icon={<StethoscopeIcon />} label="Consultations" bgColor="bg-primary-lighter" iconColor="text-accent" onClick={() => setActivePage(Page.MyConsultations)} />
                  <QuickActionButton icon={<PrescriptionIcon />} label="Prescription" bgColor="bg-primary-lighter" iconColor="text-accent" onClick={() => setActivePage(Page.Prescriptions)}/>
                  <QuickActionButton icon={<CalendarIcon />} label="Care Plan" bgColor="bg-primary-lighter" iconColor="text-accent" onClick={() => setActivePage(Page.Journey)} />
                  <QuickActionButton icon={<TrackVitalsIcon />} label="Track Vitals" bgColor="bg-primary-lighter" iconColor="text-accent" onClick={() => setActivePageWithTab(Page.Tracker, 'Vitals')} />
                  <QuickActionButton icon={<DietChartIcon />} label="Diet Chart" bgColor="bg-primary-lighter" iconColor="text-accent" onClick={() => setActivePageWithTab(Page.Tracker, 'Diet')} />
                  <QuickActionButton icon={<ExerciseIcon />} label="Exercise" bgColor="bg-primary-lighter" iconColor="text-accent" onClick={() => setActivePageWithTab(Page.Tracker, 'Fitness')} />
              </div>
          </section>
        </div>
      </div>
      <div className="p-4 space-y-6">
          {/* Reminders */}
          <section>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-text-primary">For You Today</h2>
                <button onClick={() => alert('This would show all upcoming reminders.')} className="text-sm font-medium text-primary hover:underline">See All</button>
              </div>
              {homeCards.length > 0 ? (
                <div className="space-y-3">
                    {homeCards.map(card => (
                        <ReminderCard key={card.reminder_id} card={card} onCtaClick={handleDeeplink} />
                    ))}
                </div>
              ) : (
                 <div className="bg-white p-4 rounded-lg shadow-sm text-center">
                    <p className="text-sm text-text-secondary">No reminders for you right now. Great job staying on top of things!</p>
                </div>
              )}
          </section>
          
          {/* Trends */}
          <section>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-text-primary">Trends</h2>
                 <button onClick={() => setShowAllTrendsModal(true)} className="text-sm font-medium text-primary hover:underline">See All</button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <TrendCard title="Weight" value={latestWeight ? `${latestWeight.weight.toFixed(1)} kg` : '--'} change={getWeightChange()} chartData={weightChartData} chartColor="bg-primary" />
                <TrendCard title="BP" value={latestBp ? `${latestBp.systolic}/${latestBp.diastolic}` : '--'} change={getBpChange()} chartData={bpChartData} chartColor="bg-accent" />
                <TrendCard title="Glucose" value={latestGlucose ? `${latestGlucose.level} mg/dL` : '--'} change={getGlucoseChange()} chartData={glucoseChartData} chartColor="bg-primary-light" />
              </div>
          </section>

          {/* Action Cards */}
          <section className="space-y-4">
              <ActionCard icon={<UsersIcon />} title="Community Support" description="Connect with fellow CKD warriors" buttonText="Join Community" onClick={() => setActivePage(Page.Community)} />
              <ActionCard icon={<AssessmentIcon className="w-8 h-8"/>} title="My Assessments" description="Complete your health assessments" buttonText="Start Now" onClick={() => setActivePage(Page.Assessment)} />
              <ActionCard icon={<StethoscopeIcon />} title="Book Doctor Consultation" description="Connect with kidney specialists and doctors" buttonText="Book Now" onClick={() => setActivePage(Page.ConsultationHub)} />
          </section>
      </div>
      <AboutProgramModal 
        isOpen={showAboutModal}
        onClose={() => setShowAboutModal(false)}
      />
      <AllTrendsModal
        isOpen={showAllTrendsModal}
        onClose={() => setShowAllTrendsModal(false)}
      />
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        setActivePage={setActivePage}
        setActivePageWithTab={setActivePageWithTab}
      />
    </>
  );
};

export default HomeScreen;
