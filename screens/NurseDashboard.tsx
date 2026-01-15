
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import * as db from '../services/dbService';
import { Page, PatientProfile, DoctorViewSlot, PatientWithTeam, Professional } from '../types';
import { UsersIcon, ChevronRightIcon, SearchIcon, ClockIcon, CalendarIcon, VideoIcon, TrashIcon, ChevronDownIcon, XIcon, CheckCircleIcon } from '../components/icons';
import CommunityScreen from './CommunityScreen';

interface NurseDashboardProps {
  setNursePage: (page: Page) => void;
  setSelectedPatientId: (id: string) => void;
}

type NurseTab = 'My Patients' | 'Assign Care Team' | 'My Availability' | 'Consultations' | 'Community Feed';

const NurseDashboard: React.FC<NurseDashboardProps> = ({ setNursePage, setSelectedPatientId }) => {
  const [activeTab, setActiveTab] = useState<NurseTab>('My Patients');
  
  // Data States - Init from cache for instant load
  const [patients, setPatients] = useState<PatientProfile[]>(() => db.getCachedAllPatients() || []);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [slots, setSlots] = useState<DoctorViewSlot[]>([]);
  
  // Only show loading if we don't have cached patients
  const [isLoading, setIsLoading] = useState(!db.getCachedAllPatients());
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [myRole, setMyRole] = useState<string>('');
  const [myName, setMyName] = useState<string>('');
  const [currentUserId, setCurrentUserId] = useState<string>('');

  // Cache to store tab data so we don't refetch on every tab switch
  const dataCache = useRef<{
      patients: PatientProfile[] | null;
      appointments: any[] | null;
      slots: DoctorViewSlot[] | null;
  }>({
      patients: db.getCachedAllPatients(),
      appointments: null,
      slots: null
  });

  // Slot Creation State
  const [newSlotDate, setNewSlotDate] = useState('');
  const [newSlotStartTime, setNewSlotStartTime] = useState('');
  const [newSlotEndTime, setNewSlotEndTime] = useState('');
  const [slotDuration, setSlotDuration] = useState<number>(30);

  // Initial Load & Tab Switching Logic
  useEffect(() => {
    let mounted = true;

    const loadTabData = async () => {
      // 1. Always ensure profile is loaded first to get currentUserId
      let userIdForFetch = currentUserId;

      if (!userIdForFetch) {
          try {
              const { data: { user } } = await supabase.auth.getSession();
              if (user) {
                  userIdForFetch = user.id;
                  if(mounted) setCurrentUserId(user.id);
                  
                  if (!myName) {
                      const { data: profile } = await supabase.from('profiles').select('role, full_name').eq('user_id', user.id).maybeSingle();
                      if (mounted && profile) {
                          setMyRole(profile.role || 'Professional');
                          setMyName(profile.full_name || '');
                      }
                  }
              }
          } catch (e) {
              console.error("Auth check failed", e);
          }
      }

      // If no user found after check, stop loading
      if (!userIdForFetch) {
          if (mounted) setIsLoading(false);
          return;
      }

      if(mounted) setError(null);

      try {
        if (activeTab === 'My Patients') {
            // Force fetching fresh list if cached list is empty to fix "No Patients" on first load
            if (patients.length === 0) setIsLoading(true);
            
            const data = await db.getAllPatients();
            if (mounted) {
                // Ensure data is an array before setting
                const safeData = data || [];
                setPatients(safeData);
                dataCache.current.patients = safeData;
            }
        } 
        else if (activeTab === 'My Availability') {
            if (dataCache.current.slots) {
                 if(mounted) {
                     setSlots(dataCache.current.slots);
                 }
            }
            try {
                 const mySlots = await db.getMySlots();
                 if (mounted) {
                    setSlots(mySlots);
                    dataCache.current.slots = mySlots;
                 }
            } catch (err) {
                console.error("Failed to refresh slots", err);
            }
        }
        else if (activeTab === 'Consultations') {
            if (dataCache.current.appointments) {
                if(mounted) {
                    setAppointments(dataCache.current.appointments);
                }
            } else {
                const data = await db.getAllPatientAppointments();
                if (mounted) {
                    setAppointments(data);
                    dataCache.current.appointments = data;
                }
            }
        }
      } catch (err: any) {
        console.error("Error loading dashboard data:", err);
        if (mounted) setError("Could not load data. Please check your connection.");
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    if (activeTab !== 'Community Feed' && activeTab !== 'Assign Care Team') {
        // Set loading true if cache is empty for this specific tab to show spinner
        if (activeTab === 'My Patients' && (!dataCache.current.patients || dataCache.current.patients.length === 0)) setIsLoading(true);
        else if (activeTab === 'My Availability' && !dataCache.current.slots) setIsLoading(true);
        else if (activeTab === 'Consultations' && !dataCache.current.appointments) setIsLoading(true);
        
        loadTabData();
    } else {
        setIsLoading(false);
    }
    
    return () => { mounted = false; };
  }, [activeTab, myName, currentUserId]);

  const handleManualRefresh = async () => {
      setIsLoading(true);
      try {
          const data = await db.getAllPatients();
          setPatients(data || []);
          dataCache.current.patients = data || [];
      } catch (e) {
          console.error(e);
          setError("Refresh failed.");
      } finally {
          setIsLoading(false);
      }
  };

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    setNursePage(Page.PatientDetail);
  };
  
  const handleSignOut = async () => {
    if (window.confirm("Are you sure you want to sign out?")) {
        const { error } = await supabase.auth.signOut();
        if (error) {
            alert(`Error signing out: ${error.message}`);
        } else {
            db.clearAllData(); // Clear local storage on logout
            window.location.href = "https://kidneyplusbynephroplus-231544693385.us-west1.run.app";
        }
    }
  };
  
  const calculateAge = (dob: string) => {
      if (!dob) return 'N/A';
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
      }
      return age;
  };

  // --- Slot Management Functions ---
  const handleGenerateSlots = async () => {
      if (!newSlotDate || !newSlotStartTime || !newSlotEndTime) {
          alert("Please select date, start time, and end time.");
          return;
      }

      const start = new Date(`${newSlotDate}T${newSlotStartTime}`);
      const end = new Date(`${newSlotDate}T${newSlotEndTime}`);
      
      if (start >= end) {
          alert("End time must be after start time.");
          return;
      }

      const promises = [];
      let current = new Date(start);

      while (current < end) {
          const slotEnd = new Date(current.getTime() + slotDuration * 60000);
          if (slotEnd > end) break; 
          promises.push(db.addDoctorSlot(current.toISOString(), slotEnd.toISOString()));
          current = slotEnd;
      }

      if (promises.length === 0) {
          alert("Time range is too short.");
          return;
      }

      try {
          await Promise.all(promises);
          const updatedSlots = await db.getMySlots();
          setSlots(updatedSlots);
          // Update cache
          dataCache.current.slots = updatedSlots;
          alert(`${promises.length} slots added successfully!`);
      } catch (e: any) {
          alert("Failed to add slots: " + e.message);
      }
  };

  const handleDeleteSlot = async (slotId: string) => {
      if (window.confirm("Delete this slot?")) {
          try {
              await db.deleteDoctorSlot(slotId);
              const newSlots = slots.filter(s => s.id !== slotId);
              setSlots(newSlots);
              dataCache.current.slots = newSlots;
          } catch (e) {
              alert("Failed to delete slot.");
          }
      }
  };

  const filteredPatients = useMemo(() => {
    if (!searchTerm) return patients;
    // Handle cases where full_name might be null/undefined safely
    return patients.filter(p => (p.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()));
  }, [patients, searchTerm]);

  const getRoleDisplayName = () => {
      const r = myRole ? myRole.toLowerCase().trim() : 'nurse'; // Default to nurse for this dashboard
      if (r === 'nurse' || r === 'admin') return 'Nurse';
      if (r === 'doctor') return 'Doctor';
      if (r === 'physiotherapist' || r === 'physio') return 'Physio';
      if (r === 'dietitian') return 'Dietitian';
      return 'Care Team';
  };

  // --- Renderers ---

  const renderMyPatients = () => (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-text-primary">All Patients ({filteredPatients.length})</h2>
            <div className="flex items-center space-x-2 w-full max-w-md">
                <div className="relative flex-1">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                        type="text"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Search patients..."
                        className="w-full pl-10 pr-4 py-2 border rounded-full text-gray-900"
                    />
                </div>
                <button onClick={handleManualRefresh} className="p-2 rounded-full hover:bg-gray-100 text-primary" title="Refresh List">
                    <CheckCircleIcon className="w-6 h-6" />
                </button>
            </div>
        </div>

        {/* Removed redundant loading check here to allow cached content to show immediately, relied on main loading state if needed */}
        {isLoading && filteredPatients.length === 0 && <p className="text-center text-text-secondary py-10">Loading patients...</p>}
        {error && <p className="text-center text-accent bg-red-50 p-4 rounded-lg">{error}</p>}
        
        {!error && (
            <div className="space-y-3">
                {filteredPatients.length > 0 ? (
                    filteredPatients.map(patient => (
                        <button
                            key={patient.user_id}
                            onClick={() => handleSelectPatient(patient.user_id)}
                            className="w-full text-left bg-white p-4 rounded-lg shadow-sm hover:bg-gray-50 flex items-center space-x-4 transition-colors"
                        >
                            <div className="w-12 h-12 bg-primary-lighter rounded-full flex items-center justify-center text-primary font-bold text-lg">
                                {patient.full_name ? patient.full_name.charAt(0) : 'P'}
                            </div>
                            <div className="flex-1 grid grid-cols-3 gap-4">
                               <div>
                                    <h3 className="font-bold text-text-primary">{patient.full_name || 'N/A'}</h3>
                                    <p className="text-sm text-text-secondary">{patient.location || 'No location'}</p>
                               </div>
                               <div>
                                   <p className="text-sm text-text-secondary">Age</p>
                                   <p className="font-semibold text-text-primary">{calculateAge(patient.dob)}</p>
                               </div>
                               <div>
                                   <p className="text-sm text-text-secondary">CKD Stage</p>
                                   <p className="font-semibold text-text-primary">{patient.ckd_stage ? `Stage ${patient.ckd_stage}` : 'N/A'}</p>
                               </div>
                            </div>
                            <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                        </button>
                    ))
                ) : !isLoading ? (
                    <div className="text-center py-10 px-4 bg-white rounded-lg shadow-sm mt-6">
                        <UsersIcon className="w-12 h-12 text-gray-300 mx-auto" />
                        <h3 className="mt-2 text-lg font-medium text-text-primary">No Patients Found</h3>
                        <p className="mt-1 text-sm text-text-secondary">
                            {searchTerm ? "No patients match your search." : "No patients registered yet."}
                        </p>
                        <button onClick={handleManualRefresh} className="mt-4 text-sm font-bold text-primary hover:underline">
                            Try Refreshing
                        </button>
                    </div>
                ) : null}
            </div>
        )}
      </div>
  );

  const renderAvailability = () => (
        <div className="space-y-6">
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <h3 className="font-bold text-text-primary mb-4 flex items-center"><CalendarIcon className="w-5 h-5 mr-2"/> Generate Slots</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div>
                        <label className="text-xs font-medium text-text-secondary">Date</label>
                        <input type="date" value={newSlotDate} onChange={e => setNewSlotDate(e.target.value)} className="w-full p-2 border rounded-md mt-1 text-gray-900" min={new Date().toISOString().split('T')[0]} />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-text-secondary">Time Range</label>
                        <div className="flex space-x-2">
                            <input type="time" value={newSlotStartTime} onChange={e => setNewSlotStartTime(e.target.value)} className="w-full p-2 border rounded-md mt-1 text-gray-900" />
                            <span className="self-center text-gray-400">to</span>
                            <input type="time" value={newSlotEndTime} onChange={e => setNewSlotEndTime(e.target.value)} className="w-full p-2 border rounded-md mt-1 text-gray-900" />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-text-secondary">Duration</label>
                        <select value={slotDuration} onChange={e => setSlotDuration(parseInt(e.target.value))} className="w-full p-2 border rounded-md mt-1 bg-white text-gray-900">
                            <option value={15}>15 mins</option>
                            <option value={30}>30 mins</option>
                            <option value={45}>45 mins</option>
                            <option value={60}>60 mins</option>
                        </select>
                    </div>
                    <button onClick={handleGenerateSlots} className="w-full bg-primary text-white font-bold py-2 rounded-lg hover:bg-primary-dark">Generate</button>
                </div>
            </div>

            <div className="space-y-3">
                <h3 className="font-bold text-text-primary">My Available Slots</h3>
                {isLoading && !dataCache.current.slots && <p className="text-center text-gray-500">Loading slots...</p>}
                {!isLoading && slots.length === 0 && <p className="text-center text-gray-500 py-4">No active slots. Generate some above.</p>}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {slots.filter(s => !s.isBooked).map(slot => (
                        <div key={slot.id} className="bg-white border border-gray-200 p-3 rounded-lg flex justify-between items-center">
                            <div className="flex items-center space-x-3">
                                <ClockIcon className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="font-medium text-sm">{new Date(slot.startTime).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
                                    <p className="text-xs text-text-secondary">
                                        {new Date(slot.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(slot.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">Available</span>
                                <button onClick={() => handleDeleteSlot(slot.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-full"><TrashIcon className="w-4 h-4" /></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
  );

  const renderConsultations = () => (
      <div className="space-y-4">
          <h2 className="text-xl font-bold text-text-primary">Consultation Monitoring</h2>
          <p className="text-sm text-text-secondary">View all upcoming and past sessions for your assigned patients.</p>
          {isLoading && !dataCache.current.appointments ? (
              <p className="text-center text-gray-500 py-10">Loading schedule...</p>
          ) : appointments.length === 0 ? (
              <div className="bg-white p-8 rounded-lg shadow-sm text-center">
                  <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-3"/>
                  <p className="text-gray-500">No consultations found.</p>
              </div>
          ) : (
              <div className="overflow-x-auto w-full rounded-lg border border-gray-200">
                  <table className="min-w-full text-sm text-left text-gray-500">
                      <thead className="text-xs text-gray-700 uppercase bg-gray-50 whitespace-nowrap">
                          <tr>
                              <th className="px-4 py-3 min-w-[150px]">Date & Time</th>
                              <th className="px-4 py-3 min-w-[120px]">Patient</th>
                              <th className="px-4 py-3 min-w-[120px]">Doctor</th>
                              <th className="px-4 py-3 min-w-[100px]">Status</th>
                              <th className="px-4 py-3 min-w-[100px] text-right">Action</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                          {appointments.map((appt) => {
                              const isPast = new Date(appt.startTime) < new Date() && appt.status !== 'completed';
                              const statusColor = 
                                  appt.status === 'completed' ? 'bg-green-100 text-green-800' :
                                  appt.status === 'canceled' ? 'bg-red-100 text-red-800' :
                                  isPast ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800';
                              
                              const statusLabel = isPast && appt.status === 'booked' ? 'Past (No Show)' : appt.status;

                              return (
                                  <tr key={appt.id} className="hover:bg-gray-50">
                                      <td className="px-4 py-3 whitespace-nowrap">
                                          <div className="font-medium text-text-primary">{new Date(appt.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                          <div className="text-xs text-text-secondary flex items-center mt-0.5">
                                              <ClockIcon className="w-3 h-3 mr-1"/>
                                              {new Date(appt.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                          </div>
                                      </td>
                                      <td className="px-4 py-3 font-medium text-primary whitespace-nowrap">{appt.patientName}</td>
                                      <td className="px-4 py-3 whitespace-nowrap">{appt.doctorName}</td>
                                      <td className="px-4 py-3 whitespace-nowrap">
                                          <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${statusColor}`}>
                                              {statusLabel}
                                          </span>
                                      </td>
                                      <td className="px-4 py-3 text-right whitespace-nowrap">
                                          {appt.status === 'booked' && !isPast && (
                                              <a href={appt.meetLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 text-xs font-bold flex items-center justify-end">
                                                  <VideoIcon className="w-4 h-4 mr-1"/>
                                                  Join
                                              </a>
                                          )}
                                      </td>
                                  </tr>
                              );
                          })}
                      </tbody>
                  </table>
              </div>
          )}
      </div>
  );

  return (
    <div className="bg-background min-h-screen">
      <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
            <UsersIcon className="w-8 h-8 text-primary" />
            <div>
                <h1 className="text-xl font-bold text-text-primary">{getRoleDisplayName()} Dashboard</h1>
                {myName && <p className="text-xs text-text-secondary">Welcome, {myName}</p>}
            </div>
        </div>
        <div className="flex items-center space-x-4">
            <button
                onClick={handleSignOut}
                className="text-sm font-medium text-accent hover:underline"
            >
                Sign Out
            </button>
        </div>
      </header>

      <main className="p-4 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex space-x-2 border-b overflow-x-auto mb-4">
            {(['My Patients', 'Assign Care Team', 'My Availability', 'Consultations', 'Community Feed'] as NurseTab[]).map(tab => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-text-secondary'}`}
                >
                    {tab}
                </button>
            ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'My Patients' && renderMyPatients()}
        {activeTab === 'Assign Care Team' && <AssignCareTeamSection />}
        {activeTab === 'My Availability' && renderAvailability()}
        {activeTab === 'Consultations' && renderConsultations()}
        {activeTab === 'Community Feed' && <CommunityScreen setActivePage={() => {}} userId={currentUserId} />}
      </main>
    </div>
  );
};

// --- New Component: Assign Care Team Section ---

const AssignCareTeamSection: React.FC = () => {
    // Init from cache
    const [patientsWithTeam, setPatientsWithTeam] = useState<PatientWithTeam[]>(() => db.getCachedPatientsWithTeam() || []);
    const [loading, setLoading] = useState(!db.getCachedPatientsWithTeam());

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        // Optimistic check: only show loading if we had no cached data
        if(!patientsWithTeam.length) setLoading(true); 
        
        try {
            const data = await db.getAllPatientsWithTeam();
            setPatientsWithTeam(data);
        } catch (e) {
            console.error("Failed to fetch care team data", e);
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async (patientId: string, professionalId: string, role: string) => {
        try {
            await db.assignProfessional(patientId, professionalId, role);
            // Re-fetch to update UI
            await fetchData();
        } catch (e) {
            console.error(e);
            alert("Assignment failed. Please try again.");
        }
    };

    if (loading) return <p className="text-center py-8 text-gray-500">Loading assignments...</p>;

    return (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-lg text-text-primary">Assign Care Team Roles</h3>
                <button onClick={fetchData} className="text-sm text-primary font-bold hover:underline flex items-center">
                    <CheckCircleIcon className="w-4 h-4 mr-1"/> Refresh
                </button>
            </div>
            
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left">
                    <thead className="bg-gray-100 text-xs text-text-secondary uppercase whitespace-nowrap font-bold">
                        <tr>
                            <th className="px-4 py-4 min-w-[180px]">Patient Name</th>
                            <th className="px-4 py-4 min-w-[220px]">Assigned Doctor</th>
                            <th className="px-4 py-4 min-w-[220px]">Assigned Dietitian</th>
                            <th className="px-4 py-4 min-w-[220px]">Assigned Psychologist</th>
                            <th className="px-4 py-4 min-w-[220px]">Assigned Physiotherapist</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {patientsWithTeam.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-gray-500">No patients found.</td>
                            </tr>
                        ) : (
                            patientsWithTeam.map(patient => (
                                <tr key={patient.user_id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-4">
                                        <div className="font-bold text-text-primary">{patient.full_name}</div>
                                        <div className="text-xs text-text-secondary mt-0.5">{patient.ckd_stage ? `Stage ${patient.ckd_stage}` : 'No Stage'} • {patient.location || 'No Loc'}</div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <ProfessionalSelect 
                                            patientId={patient.user_id}
                                            role="doctor"
                                            currentProfessional={patient.assignments['doctor']}
                                            onAssign={handleAssign}
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <ProfessionalSelect 
                                            patientId={patient.user_id}
                                            role="dietitian"
                                            currentProfessional={patient.assignments['dietitian']}
                                            onAssign={handleAssign}
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <ProfessionalSelect 
                                            patientId={patient.user_id}
                                            role="psychologist"
                                            currentProfessional={patient.assignments['psychologist']}
                                            onAssign={handleAssign}
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <ProfessionalSelect 
                                            patientId={patient.user_id}
                                            role="physiotherapist"
                                            currentProfessional={patient.assignments['physiotherapist']}
                                            onAssign={handleAssign}
                                        />
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const ProfessionalSelect: React.FC<{
    patientId: string;
    role: string;
    currentProfessional: Professional | null | undefined;
    onAssign: (pid: string, profId: string, r: string) => Promise<void>;
}> = ({ patientId, role, currentProfessional, onAssign }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [options, setOptions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Debounced search effect
    useEffect(() => {
        if (!isOpen) return;
        
        const fetchData = async () => {
            setLoading(true);
            try {
                // Pass empty string if search is empty to get default list (if API supports it)
                // or just wait for user input
                const results = await db.searchProfessionals(role, search);
                setOptions(results || []);
            } catch (e) {
                console.error("Search failed", e);
            } finally {
                setLoading(false);
            }
        };

        // Fetch immediately if search is empty (initial open), otherwise debounce
        if (search.trim() === '') {
            fetchData();
        } else {
            const delayDebounceFn = setTimeout(fetchData, 300);
            return () => clearTimeout(delayDebounceFn);
        }
    }, [search, isOpen, role]);

    const handleSelect = async (prof: any) => {
        setIsOpen(false);
        // If selecting the same person, do nothing
        if (currentProfessional?.user_id === prof.user_id) return;
        await onAssign(patientId, prof.user_id, role);
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full text-left px-3 py-2 rounded-md border text-sm flex justify-between items-center transition-all ${currentProfessional ? 'bg-white border-gray-300 text-text-primary' : 'bg-gray-50 border-dashed border-gray-300 text-gray-500'}`}
            >
                <span className="truncate font-medium">{currentProfessional ? currentProfessional.full_name : `Assign ${role}`}</span>
                <ChevronDownIcon className="w-4 h-4 text-gray-400 ml-2 flex-shrink-0" />
            </button>

            {isOpen && (
                <div className="absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-xl max-h-60 overflow-hidden flex flex-col min-w-[240px]">
                    <div className="p-2 border-b bg-gray-50 sticky top-0">
                        <div className="relative">
                            <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
                            <input
                                type="text"
                                autoFocus
                                placeholder={`Search ${role}...`}
                                className="w-full pl-7 pr-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="overflow-y-auto flex-1 p-1">
                        {loading ? (
                            <p className="p-3 text-xs text-gray-400 text-center">Searching...</p>
                        ) : options.length === 0 ? (
                            <p className="p-3 text-xs text-gray-400 text-center">No professionals found.</p>
                        ) : (
                            options.map(opt => (
                                <button
                                    key={opt.user_id}
                                    onClick={() => handleSelect(opt)}
                                    className={`w-full text-left px-3 py-2 text-sm rounded hover:bg-primary-lighter hover:text-primary transition-colors flex justify-between items-center ${currentProfessional?.user_id === opt.user_id ? 'bg-blue-50 font-bold text-primary' : 'text-text-primary'}`}
                                >
                                    <span>{opt.full_name}</span>
                                    {currentProfessional?.user_id === opt.user_id && <CheckCircleIcon className="w-4 h-4 text-primary" />}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NurseDashboard;
