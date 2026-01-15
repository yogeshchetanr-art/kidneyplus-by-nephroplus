
import React, { useState, useEffect, useCallback } from 'react';
import { Page, Appointment, Doctor } from '../types';
import * as db from '../services/dbService';
import { cancelBooking } from '../services/consultationService';
import { ChevronLeftIcon, ClockIcon, CheckCircleIcon, XCircleIcon } from '../components/icons';

interface MyConsultationsScreenProps {
  setActivePage: (page: Page) => void;
  userId: string;
}

const AppointmentCard: React.FC<{
    appointment: Appointment;
    doctorName?: string;
    onCancel: (appointmentId: string) => void;
}> = ({ appointment, doctorName, onCancel }) => {
    const [isJoinEnabled, setIsJoinEnabled] = useState(false);

    useEffect(() => {
        const checkTime = () => {
            const now = new Date();
            const startTime = new Date(appointment.startTime);
            const tenMinsBefore = new Date(startTime.getTime() - 10 * 60 * 1000);
            setIsJoinEnabled(now >= tenMinsBefore && now < new Date(appointment.endTime));
        };

        checkTime();
        const interval = setInterval(checkTime, 60000);
        return () => clearInterval(interval);
    }, [appointment.startTime, appointment.endTime]);

    const statusInfo = {
        booked: { icon: <ClockIcon className="text-yellow-500"/>, text: 'Booked', color: 'text-yellow-600' },
        completed: { icon: <CheckCircleIcon className="text-green-500"/>, text: 'Completed', color: 'text-green-600' },
        canceled: { icon: <XCircleIcon className="text-red-500"/>, text: 'Canceled', color: 'text-red-600' },
        cancelled: { icon: <XCircleIcon className="text-red-500"/>, text: 'Canceled', color: 'text-red-600' }, // Handle generic status spelling
    };

    const isUpcoming = appointment.status === 'booked' && new Date(appointment.startTime) > new Date();
    const statusData = statusInfo[appointment.status as keyof typeof statusInfo] || statusInfo.booked;

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm space-y-3">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm text-text-secondary">With</p>
                    <h3 className="font-bold text-text-primary">{doctorName || 'Doctor'}</h3>
                </div>
                 <div className={`flex items-center space-x-1 text-xs font-semibold ${statusData.color}`}>
                    {statusData.icon}
                    <span>{statusData.text}</span>
                </div>
            </div>
            <div className="p-3 bg-gray-50 rounded-md text-sm">
                <p><strong>Date:</strong> {new Date(appointment.startTime).toLocaleDateString('en-IN', { dateStyle: 'full', timeZone: 'Asia/Kolkata' })}</p>
                <p><strong>Time:</strong> {new Date(appointment.startTime).toLocaleTimeString('en-IN', { timeStyle: 'short', timeZone: 'Asia/Kolkata' })}</p>
            </div>
            {isUpcoming && (
                 <div className="border-t pt-3 flex space-x-2">
                    <a 
                        href={isJoinEnabled ? appointment.meetLink : undefined} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={`flex-1 text-center font-bold py-2 px-4 rounded-lg transition-colors ${isJoinEnabled ? 'bg-primary text-white hover:bg-primary-dark' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                        aria-disabled={!isJoinEnabled}
                        onClick={(e) => !isJoinEnabled && e.preventDefault()}
                    >
                       Join Meet
                    </a>
                    <button onClick={() => onCancel(appointment.id)} className="flex-1 bg-accent-light text-accent font-bold py-2 px-4 rounded-lg hover:bg-red-200">
                        Cancel
                    </button>
                </div>
            )}
             {!isUpcoming && appointment.status === 'booked' && <p className="text-xs text-center text-text-secondary pt-2 border-t">This appointment has passed.</p>}
        </div>
    );
}

const MyConsultationsScreen: React.FC<MyConsultationsScreenProps> = ({ setActivePage, userId }) => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [doctorName, setDoctorName] = useState('Your Doctor');
    const [activeTab, setActiveTab] = useState<'Upcoming' | 'Past'>('Upcoming');
    const [now, setNow] = useState(new Date());
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const appts = await db.getMyAppointments();
            const assignedDoc = await db.getAssignedDoctor();
            
            if (assignedDoc) setDoctorName(assignedDoc.fullName);
            
            if (appts) {
                setAppointments(appts.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()));
            }
        } catch (e) {
            console.error("Failed to load appointments", e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        const interval = setInterval(() => setNow(new Date()), 60000);
        return () => clearInterval(interval);
    }, [fetchData, userId]); // Add userId dependency

    const handleCancel = async (appointmentId: string) => {
        if (window.confirm('Are you sure you want to cancel this appointment?')) {
            const success = await db.cancelBooking(appointmentId);
            if (success) {
                alert('Appointment canceled successfully.');
                fetchData(); // Re-fetch
            } else {
                alert('Failed to cancel appointment.');
            }
        }
    };
    
    const upcomingAppointments = appointments.filter(a => new Date(a.startTime) >= now && a.status === 'booked');
    const pastAppointments = appointments.filter(a => new Date(a.startTime) < now || a.status !== 'booked');

    const displayedAppointments = activeTab === 'Upcoming' ? upcomingAppointments : pastAppointments;
    
    return (
        <div className="bg-background min-h-screen">
             <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
                <button onClick={() => setActivePage(Page.Home)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                    <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                </button>
                <h1 className="text-2xl font-bold text-text-primary">My Consultations</h1>
            </header>

            <main className="p-4">
                 <div className="mb-4 border-b border-gray-200">
                    <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                        {(['Upcoming', 'Past'] as const).map((tab) => (
                            <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`${
                                activeTab === tab
                                ? 'border-primary text-primary'
                                : 'border-transparent text-gray-500 hover:text-primary hover:border-primary-light'
                            } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
                            >
                            {tab}
                            </button>
                        ))}
                    </nav>
                </div>
                
                {loading ? (
                    <p className="text-center text-gray-500 py-10">Loading appointments...</p>
                ) : (
                    <div className="space-y-4">
                        {displayedAppointments.length > 0 ? (
                            displayedAppointments.map(appt => (
                                <AppointmentCard 
                                    key={appt.id} 
                                    appointment={appt} 
                                    doctorName={doctorName} // Using assigned doc name for simplicity; real app would join doc details per appt
                                    onCancel={handleCancel} 
                                />
                            ))
                        ) : (
                            <p className="text-center text-text-secondary py-12">No {activeTab.toLowerCase()} appointments.</p>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default MyConsultationsScreen;
