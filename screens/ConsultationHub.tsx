
import React, { useState, useEffect } from 'react';
import { Page, Doctor } from '../types';
import * as db from '../services/dbService';
import { ChevronLeftIcon, StethoscopeIcon } from '../components/icons';

interface ConsultationHubProps {
  setActivePage: (page: Page) => void;
  goToDoctorSlots: (doctorId: string) => void;
}

const DoctorCard: React.FC<{ doctor: Doctor; onSelect: () => void; isAssigned?: boolean }> = ({ doctor, onSelect, isAssigned }) => (
    <div className={`p-4 rounded-lg shadow-sm flex items-center space-x-4 ${isAssigned ? 'bg-primary-lighter border border-primary' : 'bg-white'}`}>
        <img src={doctor.photoUrl} alt={doctor.fullName} className="w-20 h-20 rounded-full object-cover" />
        <div className="flex-1">
            <h3 className="font-bold text-text-primary flex items-center">
                {doctor.fullName}
                {isAssigned && <span className="ml-2 text-xs bg-primary text-white px-2 py-0.5 rounded-full">Assigned</span>}
            </h3>
            <p className="text-sm font-medium text-primary">{doctor.specialty}</p>
            <p className="text-xs text-text-secondary mt-1">{doctor.experienceYears} years experience</p>
            <p className="text-xs text-text-secondary">{doctor.languages.join(', ')}</p>
        </div>
        <button onClick={onSelect} className="self-end bg-primary text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-primary-dark transition-colors">
            View Slots
        </button>
    </div>
);


const ConsultationHub: React.FC<ConsultationHubProps> = ({ setActivePage, goToDoctorSlots }) => {
    // Initialize from cache for instant load
    const [assignedDoctor, setAssignedDoctor] = useState<Doctor | null>(() => db.getCachedAssignedDoctor());
    // Only show loading if we don't have cached data
    const [isLoading, setIsLoading] = useState(!db.getCachedAssignedDoctor());

    useEffect(() => {
        const fetchDoctors = async () => {
            // Fetch fresh data in background
            const myDoctor = await db.getAssignedDoctor();
            setAssignedDoctor(myDoctor);
            setIsLoading(false);
        };
        fetchDoctors();
    }, []);


    return (
        <div className="bg-background min-h-screen">
            <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
                <button onClick={() => setActivePage(Page.Store)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                    <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                </button>
                <h1 className="text-2xl font-bold text-text-primary">Book Consultation</h1>
            </header>

            <main className="p-4 space-y-6">
                 <div className="bg-gradient-to-r from-primary to-blue-800 text-white p-6 rounded-lg shadow-lg flex items-center space-x-4">
                    <StethoscopeIcon className="w-12 h-12" />
                    <div>
                        <h2 className="font-bold text-xl">Consult a Nephrologist</h2>
                        <p className="text-sm opacity-90">Book a live video session with your assigned specialist.</p>
                    </div>
                </div>

                <div>
                    <h2 className="text-xl font-bold text-text-primary mb-4">Your Care Team</h2>
                    {isLoading ? (
                         <p className="text-center text-text-secondary">Loading doctors...</p>
                    ) : (
                        <div className="space-y-4">
                            {assignedDoctor ? (
                                <DoctorCard 
                                    key={assignedDoctor.id} 
                                    doctor={assignedDoctor} 
                                    onSelect={() => goToDoctorSlots(assignedDoctor.id)} 
                                    isAssigned
                                />
                            ) : (
                                <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                                    <p className="text-text-secondary mb-2">You haven't been assigned a doctor yet.</p>
                                    <p className="text-sm text-gray-500">Please contact your nurse or support team to get a specialist assigned to your care plan.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default ConsultationHub;
