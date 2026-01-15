
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabaseClient';
import BottomNav from './components/BottomNav';
import Chatbot from './components/Chatbot';
// Screens
import HomeScreen from './screens/HomeScreen';
import JourneyScreen from './screens/JourneyScreen';
import TrackerScreen from './screens/TrackerScreen';
import EducationScreen from './screens/EducationScreen';
import StoreScreen from './screens/StoreScreen';
import SymptomsScreen from './screens/SymptomsScreen';
import ProfileScreen from './screens/ProfileScreen';
import HealthScoreScreen from './screens/HealthScoreScreen';
import PrescriptionsScreen from './screens/PrescriptionsScreen';
import CommunityScreen from './screens/CommunityScreen';
import AssessmentScreen from './screens/AssessmentScreen';
import DietaryAssessmentScreen from './screens/DietaryAssessmentScreen';
import PhysicalActivenessAssessmentScreen from './screens/PhysicalActivenessAssessmentScreen';
import PhysiotherapyAssessmentScreen from './screens/PhysiotherapyAssessmentScreen';
import ConsultationHub from './screens/ConsultationHub';
import DoctorSlotsScreen from './screens/DoctorSlotsScreen';
import MyConsultationsScreen from './screens/MyConsultationsScreen';
import ExerciseVideosScreen from './screens/ExerciseVideosScreen';
import WellnessLearningsScreen from './screens/WellnessLearningsScreen';
import CKDLearningsScreen from './screens/CKDLearningsScreen';
import DietLearningsScreen from './screens/DietLearningsScreen';
import NurseDashboard from './screens/NurseDashboard';
import DoctorDashboard from './screens/DoctorDashboard';
import PatientDetailScreen from './screens/PatientDetailScreen';
import AuthScreen from './screens/AuthScreen';

import * as db from './services/dbService';
import { Page, PersonalInfo, HealthTab, TrackerTab, DietaryAssessmentData, PhysicalActivenessAssessmentData, PhysiotherapyAssessmentData, Vitals } from './types';

// --------------------------------------------------------
// MAIN APP COMPONENT
// --------------------------------------------------------

interface MainAppProps {
  initialProfile: any;
  user: Session['user'];
  reminderVersion: number;
}

const MainApp: React.FC<MainAppProps> = ({ initialProfile, user, reminderVersion }) => {
  const [activePage, setActivePage] = useState<Page>(() => {
    // Determine initial page based on role, defaulting to Home
    if (initialProfile?.role === 'nurse') return Page.NurseDashboard;
    if (initialProfile?.role === 'doctor') return Page.DoctorDashboard;
    if (initialProfile?.role === 'admin') return Page.NurseDashboard;
    return Page.Home;
  });

  // Effect to redirect if profile loads late and user is on Home but shouldn't be
  useEffect(() => {
    if (!initialProfile) return;

    if ((initialProfile.role === 'nurse' || initialProfile.role === 'admin') && activePage === Page.Home) {
      setActivePage(Page.NurseDashboard);
    } else if (initialProfile.role === 'doctor' && activePage === Page.Home) {
      setActivePage(Page.DoctorDashboard);
    }
  }, [initialProfile, activePage]); 

  const [activeHealthTab, setActiveHealthTab] = useState<HealthTab>('Symptoms');
  const [activeTrackerTab, setActiveTrackerTab] = useState<TrackerTab>('Vitals');

  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');

  const [profilePicture, setProfilePicture] = useState<string | null>(initialProfile?.avatar_url || null);
  const [healthScore, setHealthScore] = useState<number | null>(initialProfile?.health_score || initialProfile?._score || null);

  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>(() => {
    if (initialProfile) {
      return {
        fullName: initialProfile.full_name || user.user_metadata?.full_name || 'User',
        email: user.email || '',
        phone: initialProfile.phone || user.phone || '',
        location: initialProfile.location || null,
        dob: initialProfile.dob || null,
        gender: initialProfile.gender || null,
        ckdStage: initialProfile.ckd_stage || null,
        onboardingDate: initialProfile.onboarding_date || null,
        programDuration: initialProfile.program_duration,
        avatarUrl: initialProfile.avatar_url || null
      };
    }
    return {
      fullName: user.user_metadata?.full_name || 'User',
      email: user.email || '',
      phone: user.phone || '',
      location: null,
      dob: null,
      gender: null,
      ckdStage: null,
      onboardingDate: null,
      programDuration: null,
      avatarUrl: null
    };
  });

  // Sync state when initialProfile updates (e.g. background refresh)
  useEffect(() => {
    if (initialProfile) {
        setPersonalInfo(prev => ({
            ...prev,
            fullName: initialProfile.full_name || prev.fullName,
            phone: initialProfile.phone || prev.phone,
            location: initialProfile.location || prev.location,
            dob: initialProfile.dob || prev.dob,
            gender: initialProfile.gender || prev.gender,
            ckdStage: initialProfile.ckd_stage || prev.ckdStage,
            onboardingDate: initialProfile.onboarding_date || prev.onboardingDate,
            programDuration: initialProfile.program_duration || prev.programDuration,
            avatarUrl: initialProfile.avatar_url || prev.avatarUrl
        }));
        setProfilePicture(initialProfile.avatar_url || null);
        setHealthScore(initialProfile.health_score || initialProfile._score || null);
    }
  }, [initialProfile]);

  // --- CACHED STATE INITIALIZATION ---
  // Initialize from localStorage to provide ZERO LATENCY on refresh
  const [dietaryAssessment, setDietaryAssessment] = useState<DietaryAssessmentData>(() => {
      try { return JSON.parse(localStorage.getItem('cached_dietary_assessment') || '{}'); } catch { return {} as DietaryAssessmentData; }
  });
  const [physicalAssessment, setPhysicalAssessment] = useState<PhysicalActivenessAssessmentData>(() => {
      try { return JSON.parse(localStorage.getItem('cached_physical_assessment') || '{}'); } catch { return {} as PhysicalActivenessAssessmentData; }
  });
  const [physiotherapyAssessment, setPhysiotherapyAssessment] = useState<PhysiotherapyAssessmentData>(() => {
      try { return JSON.parse(localStorage.getItem('cached_physio_assessment') || '{}'); } catch { return {} as PhysiotherapyAssessmentData; }
  });
  const [vitals, setVitals] = useState<Vitals>(() => {
      try { 
          const cached = localStorage.getItem('cached_vitals');
          return cached ? JSON.parse(cached) : { bp: [], weight: [], glucose: [] };
      } catch { return { bp: [], weight: [], glucose: [] }; }
  });

  useEffect(() => {
    const loadData = async () => {
      // Parallelize independent fetches
      db.getVitals().then(data => {
          setVitals(data);
          localStorage.setItem('cached_vitals', JSON.stringify(data));
      }).catch(e => console.warn("Vitals load failed", e));
      
      // Load assessments in background and update cache
      Promise.all([
          db.getDietaryAssessment(),
          db.getPhysicalActivenessAssessment(),
          db.getPhysiotherapyAssessment()
      ]).then(([dietary, physical, physio]) => {
          setDietaryAssessment(dietary);
          localStorage.setItem('cached_dietary_assessment', JSON.stringify(dietary));
          
          setPhysicalAssessment(physical);
          localStorage.setItem('cached_physical_assessment', JSON.stringify(physical));
          
          setPhysiotherapyAssessment(physio);
          localStorage.setItem('cached_physio_assessment', JSON.stringify(physio));
      }).catch(e => console.warn("Assessments load failed", e));
    };

    // Ensure data loads when user is present
    if (user && user.id) {
        loadData();
    }
  }, [user.id]); 

  const refreshVitals = async () => {
    try {
        const fetched = await db.getVitals();
        setVitals(fetched);
        localStorage.setItem('cached_vitals', JSON.stringify(fetched));
    } catch (e) {
        console.error("Failed to refresh vitals", e);
    }
  };

  const handleNavigate = (page: Page, tab?: HealthTab | TrackerTab) => {
    setActivePage(page);
    if (tab) {
      if (page === Page.Symptoms) setActiveHealthTab(tab as HealthTab);
      if (page === Page.Tracker) setActiveTrackerTab(tab as TrackerTab);
    }
  };

  const renderContent = () => {
    const userId = user.id;
    switch (activePage) {
      case Page.Home:
        return <HomeScreen setActivePage={setActivePage} setActivePageWithTab={handleNavigate} profilePicture={profilePicture} healthScore={healthScore} userName={personalInfo.fullName} reminderVersion={reminderVersion} vitals={vitals} />;
      case Page.Journey:
        return <JourneyScreen setActivePage={setActivePage} />;
      case Page.Tracker:
        return <TrackerScreen initialTab={activeTrackerTab} setActivePage={setActivePage} vitals={vitals} onRefreshVitals={refreshVitals} userId={userId} />;
      case Page.Education:
        return <EducationScreen setActivePage={setActivePage} />;
      case Page.Store:
        return <StoreScreen setActivePage={setActivePage} />;
      case Page.Symptoms:
        return <SymptomsScreen setActivePage={setActivePage} initialTab={activeHealthTab} userId={userId} />;
      case Page.Profile:
        return <ProfileScreen setActivePage={setActivePage} profilePicture={profilePicture} setProfilePicture={setProfilePicture} personalInfo={personalInfo} setPersonalInfo={setPersonalInfo} />;
      case Page.HealthScore:
        return <HealthScoreScreen setActivePage={setActivePage} setHealthScore={setHealthScore} currentSavedScore={healthScore} userId={userId} />;
      case Page.Prescriptions:
        return <PrescriptionsScreen setActivePage={setActivePage} userId={userId} />;
      case Page.Community:
        return <CommunityScreen setActivePage={setActivePage} userId={userId} />;
      case Page.Assessment:
        return <AssessmentScreen setActivePage={setActivePage} />;
      case Page.DietaryAssessment:
        return <DietaryAssessmentScreen setActivePage={setActivePage} assessmentData={dietaryAssessment} setAssessmentData={setDietaryAssessment} />;
      case Page.PhysicalActivenessAssessment:
        return <PhysicalActivenessAssessmentScreen setActivePage={setActivePage} assessmentData={physicalAssessment} setAssessmentData={setPhysicalAssessment} />;
      case Page.PhysiotherapyAssessment:
        return <PhysiotherapyAssessmentScreen setActivePage={setActivePage} assessmentData={physiotherapyAssessment} setAssessmentData={setPhysiotherapyAssessment} personalInfo={personalInfo} />;
      case Page.ConsultationHub:
        return <ConsultationHub setActivePage={setActivePage} goToDoctorSlots={(id) => { setSelectedDoctorId(id); setActivePage(Page.DoctorSlots); }} />;
      case Page.DoctorSlots:
        return <DoctorSlotsScreen setActivePage={setActivePage} doctorId={selectedDoctorId} personalInfo={personalInfo} />;
      case Page.MyConsultations:
        return <MyConsultationsScreen setActivePage={setActivePage} userId={userId} />;
      case Page.ExerciseVideos:
        return <ExerciseVideosScreen setActivePage={setActivePage} />;
      case Page.WellnessLearnings:
        return <WellnessLearningsScreen setActivePage={setActivePage} />;
      case Page.CKDLearnings:
        return <CKDLearningsScreen setActivePage={setActivePage} />;
      case Page.DietLearnings:
        return <DietLearningsScreen setActivePage={setActivePage} />;
      case Page.NurseDashboard:
        return <NurseDashboard setNursePage={setActivePage} setSelectedPatientId={setSelectedPatientId} />;
      case Page.DoctorDashboard:
        return <DoctorDashboard setNursePage={setActivePage} setSelectedPatientId={setSelectedPatientId} />;
      case Page.PatientDetail:
        return <PatientDetailScreen patientId={selectedPatientId} setNursePage={setActivePage} />;
      default:
        return <HomeScreen setActivePage={setActivePage} setActivePageWithTab={handleNavigate} profilePicture={profilePicture} healthScore={healthScore} userName={personalInfo.fullName} reminderVersion={reminderVersion} vitals={vitals} />;
    }
  };

  const isProfessional = initialProfile?.role === 'nurse' || initialProfile?.role === 'doctor' || initialProfile?.role === 'admin';
  const showBottomNav = !isProfessional && [
    Page.Home, Page.Journey, Page.Tracker, Page.Education, Page.Store,
    Page.Symptoms, Page.Profile, Page.Community, Page.Prescriptions, Page.HealthScore
  ].includes(activePage);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {renderContent()}
      {showBottomNav && <BottomNav activePage={activePage} setActivePage={setActivePage} />}
      <Chatbot onNavigate={handleNavigate} />
    </div>
  );
};

// --------------------------------------------------------
// ROOT APP COMPONENT (AUTH HANDLER)
// --------------------------------------------------------

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  // Initialize profile from cache for instant load
  const [profile, setProfile] = useState<any>(() => {
      try {
          const cached = localStorage.getItem('cached_profile');
          return cached ? JSON.parse(cached) : null;
      } catch { return null; }
  });
  
  // If we have a cached session or profile, start as not loading to show UI immediately
  const [initialLoading, setInitialLoading] = useState(!profile);
  const [reminderVersion, setReminderVersion] = useState(0);

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        // 1. Get Session
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
            console.error("Session fetch error:", error);
        } else if (data.session) {
            if (!mounted) return;
            setSession(data.session);
            db.setSessionUserId(data.session.user.id);

            // 2. Fetch Profile in background & Update Cache
            const { data: profileData, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('user_id', data.session.user.id)
                .single();
            
            if (profileData && mounted) {
                setProfile(profileData);
                localStorage.setItem('cached_profile', JSON.stringify(profileData));
            }
            if (profileError) {
                 console.warn("Profile fetch warning:", profileError);
            }
        }
      } catch (err) {
        console.error("Unexpected auth init error:", err);
      } finally {
        if (mounted) {
            setInitialLoading(false);
        }
      }
    };

    initAuth();

    // 4. Auth Listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
        if (!mounted) return;
        
        if (event === 'SIGNED_IN' && newSession) {
            setSession(newSession);
            db.setSessionUserId(newSession.user.id);
            
            // Optimistically fetch profile in background
            const { data } = await supabase.from('profiles').select('*').eq('user_id', newSession.user.id).single();
            if (data && mounted) {
                setProfile(data);
                localStorage.setItem('cached_profile', JSON.stringify(data));
            }
            
        } else if (event === 'SIGNED_OUT') {
            setSession(null);
            setProfile(null);
            db.setSessionUserId(null);
            db.clearAllData();
        } else if (event === 'TOKEN_REFRESHED' && newSession) {
            setSession(newSession);
        }
    });

    const reminderInterval = setInterval(() => setReminderVersion(v => v + 1), 60000);

    return () => {
        mounted = false;
        clearInterval(reminderInterval);
        subscription.unsubscribe();
    };
  }, []);

  // ---------------- RENDER LOGIC ----------------

  if (initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center animate-pulse">
           <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
           <p className="text-gray-500 font-medium">Loading Kidney+...</p>
        </div>
      </div>
    );
  }

  // If session exists, show MainApp. It handles missing profile gracefully.
  if (session) {
    return <MainApp initialProfile={profile} user={session.user} reminderVersion={reminderVersion} />;
  }

  // Otherwise, strictly show AuthScreen
  return <AuthScreen />;
}
