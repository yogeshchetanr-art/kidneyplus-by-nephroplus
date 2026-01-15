
import React, { useState, useEffect } from 'react';
import { Page, PatientProfile, DoctorViewSlot } from '../types';
import * as db from '../services/dbService';
import { StethoscopeIcon, UsersIcon, ChevronRightIcon, TrashIcon, CalendarIcon, ClockIcon, VideoIcon, ChevronDownIcon, ChevronUpIcon } from '../components/icons';
import { supabase } from '../lib/supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';
import CommunityScreen from './CommunityScreen';

interface DoctorDashboardProps {
  setNursePage: (page: Page) => void;
  setSelectedPatientId: (id: string) => void;
}

type DashboardTab = 'My Patients' | 'My Availability' | 'Consultations' | 'Community Feed';

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ setNursePage, setSelectedPatientId }) => {
    const [activeTab, setActiveTab] = useState<DashboardTab>('My Patients');
    const [myName, setMyName] = useState('');
    const [currentUserId, setCurrentUserId] = useState('');
    
    // Data States - Init from cache
    const [patients, setPatients] = useState<PatientProfile[]>(() => db.getCachedDoctorPatients() || []);
    const [slots, setSlots] = useState<DoctorViewSlot[]>([]);
    const [appointments, setAppointments] = useState<any[]>([]);
    
    // Only show loading if cache is empty
    const [isLoading, setIsLoading] = useState(!db.getCachedDoctorPatients());
    
    // Slot Creation State
    const [newSlotDate, setNewSlotDate] = useState('');
    const [newSlotStartTime, setNewSlotStartTime] = useState('');
    const [newSlotEndTime, setNewSlotEndTime] = useState('');
    const [slotDuration, setSlotDuration] = useState<number>(30);

    // Initial Load
    useEffect(() => {
        let mounted = true;
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                if(mounted) setCurrentUserId(user.id);
                const { data } = await supabase.from('profiles').select('full_name').eq('user_id', user.id).single();
                if(mounted) setMyName(data?.full_name || 'Doctor');
            } else {
                if(mounted) setIsLoading(false); // Stop loading if no user
            }
        };
        fetchProfile();
        return () => { mounted = false; };
    }, []);

    // Smart Data Fetching based on Active Tab
    useEffect(() => {
        let mounted = true;
        const loadTabData = async () => {
            // Wait for user ID to be available, but don't hang if it's not ready
            if (!currentUserId) {
                if (activeTab === 'Community Feed' && mounted) setIsLoading(false);
                return;
            }

            // Only set loading to true if we don't have cached data for the specific tab
            if (activeTab === 'My Patients' && patients.length === 0) {
                if(mounted) setIsLoading(true);
            } else if (activeTab !== 'My Patients') {
                if(mounted) setIsLoading(true);
            }

            try {
                if (activeTab === 'My Patients') {
                    // Filter specifically for patients assigned to this doctor
                    const data = await db.getDoctorPatients(currentUserId);
                    if(mounted) setPatients(data || []);
                } 
                else if (activeTab === 'My Availability') {
                    const mySlots = await db.getMySlots();
                    if(mounted) setSlots(mySlots);
                } 
                else if (activeTab === 'Consultations') {
                    const myAppts = await db.getDoctorAppointments();
                    if(mounted) setAppointments(myAppts);
                }
            } catch (e) {
                console.error("Error loading tab data:", e);
            } finally {
                if(mounted) setIsLoading(false);
            }
        };
        
        if (activeTab !== 'Community Feed') {
            loadTabData();
        } else {
            setIsLoading(false);
        }
        
        return () => { mounted = false; };
    }, [activeTab, currentUserId]);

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
            alert("Time range is too short for the selected duration.");
            return;
        }

        try {
            await Promise.all(promises);
            const updatedSlots = await db.getMySlots();
            setSlots(updatedSlots);
            alert(`${promises.length} slots added successfully!`);
        } catch (e: any) {
            alert("Failed to add slots: " + e.message);
        }
    };

    const handleDeleteSlot = async (slotId: string) => {
        if (window.confirm("Delete this slot?")) {
            try {
                await db.deleteDoctorSlot(slotId);
                setSlots(prev => prev.filter(s => s.id !== slotId));
            } catch (e) {
                alert("Failed to delete slot.");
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

    // --- Renderers ---

    const renderPatients = () => (
        <div className="space-y-3">
            <h2 className="text-lg font-bold text-text-primary">My Patients ({patients.length})</h2>
            {isLoading && patients.length === 0 && <p className="text-center text-gray-500 py-8">Loading patients...</p>}
            {!isLoading && patients.length === 0 && <p className="text-center text-gray-500 py-10">You have no patients assigned to you yet.</p>}
            
            {patients.map(patient => (
                <button
                    key={patient.user_id}
                    onClick={() => { setSelectedPatientId(patient.user_id); setNursePage(Page.PatientDetail); }}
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
            ))}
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
                <h3 className="font-bold text-text-primary">Available Slots</h3>
                {isLoading && <p className="text-center text-gray-500">Loading slots...</p>}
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
            <h2 className="text-lg font-bold text-text-primary">Consultation History</h2>
            {isLoading ? (
                <p className="text-center text-gray-500 py-10">Loading history...</p>
            ) : appointments.length === 0 ? (
                <div className="bg-white p-8 rounded-lg shadow-sm text-center">
                    <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-3"/>
                    <p className="text-gray-500">No booked consultations found.</p>
                </div>
            ) : (
                <div className="overflow-x-auto w-full rounded-lg border border-gray-200">
                    <table className="min-w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 whitespace-nowrap">
                            <tr>
                                <th className="px-4 py-3 min-w-[150px]">Date & Time</th>
                                <th className="px-4 py-3 min-w-[120px]">Patient</th>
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
                                const statusLabel = isPast && appt.status === 'booked' ? 'Past' : appt.status;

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
                    <StethoscopeIcon className="w-8 h-8 text-primary" />
                    <div>
                        <h1 className="text-xl font-bold text-text-primary">Doctor Dashboard</h1>
                        <p className="text-xs text-text-secondary">Welcome, {myName}</p>
                    </div>
                </div>
                <button onClick={handleSignOut} className="text-sm font-medium text-accent hover:underline">Sign Out</button>
            </header>

            <main className="p-4 space-y-6">
                <div className="flex space-x-2 border-b overflow-x-auto mb-4">
                    {(['My Patients', 'My Availability', 'Consultations', 'Community Feed'] as DashboardTab[]).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-text-secondary'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {activeTab === 'My Patients' && renderPatients()}
                {activeTab === 'My Availability' && renderAvailability()}
                {activeTab === 'Consultations' && renderConsultations()}
                {activeTab === 'Community Feed' && <CommunityScreen setActivePage={() => {}} userId={currentUserId} />}
            </main>
        </div>
    );
};

export default DoctorDashboard;
