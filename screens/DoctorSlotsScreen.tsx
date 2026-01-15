
import React, { useState, useEffect, useMemo } from 'react';
import { Page, Doctor, ConsultationSlot, PersonalInfo, Appointment } from '../types';
import * as db from '../services/dbService';
import { ChevronLeftIcon, CheckCircleIcon, XIcon, ClockIcon } from '../components/icons';
import { motion, AnimatePresence } from 'framer-motion';

interface DoctorSlotsScreenProps {
  setActivePage: (page: Page) => void;
  doctorId: string;
  personalInfo: PersonalInfo;
}

const modalBackdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const modalContentVariants = {
  hidden: { scale: 0.9, y: 20 },
  visible: { scale: 1, y: 0 },
};

const DoctorSlotsScreen: React.FC<DoctorSlotsScreenProps> = ({ setActivePage, doctorId, personalInfo }) => {
    // Initialize doctor from cache if ID matches
    const [doctor, setDoctor] = useState<Doctor | null>(() => {
        const cached = db.getCachedAssignedDoctor();
        return (cached && cached.id === doctorId) ? cached : null;
    });
    
    const [slots, setSlots] = useState<ConsultationSlot[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [selectedSlot, setSelectedSlot] = useState<ConsultationSlot | null>(null);
    const [bookingState, setBookingState] = useState<'idle' | 'confirming' | 'booking' | 'success' | 'error'>('idle');
    const [bookedAppointment, setBookedAppointment] = useState<Appointment | null>(null);
    const [errorMessage, setErrorMessage] = useState('');
    // Only show loading if we don't have the doctor object yet
    const [isLoading, setIsLoading] = useState(!doctor);

    useEffect(() => {
        const loadData = async () => {
            // Re-fetch assigned doctor to ensure freshness
            const assignedDoc = await db.getAssignedDoctor();
            
            if (assignedDoc && assignedDoc.id === doctorId) {
                setDoctor(assignedDoc);
                try {
                    const fetchedSlots = await db.getDoctorSlots(doctorId);
                    setSlots(fetchedSlots || []);
                } catch (e) {
                    console.error("Failed to load slots", e);
                    setSlots([]);
                }
            } else {
                console.warn("Doctor ID mismatch or not assigned.");
            }
            setIsLoading(false);
        };
        loadData();
    }, [doctorId]);
    
    const dates = useMemo(() => {
        const dateArray: Date[] = [];
        for (let i = 0; i < 14; i++) {
            const date = new Date();
            date.setDate(date.getDate() + i);
            dateArray.push(date);
        }
        return dateArray;
    }, []);

    const slotsForSelectedDate = useMemo(() => {
        return slots
            .filter(slot => {
                const slotDate = new Date(slot.startTime);
                return slotDate.toDateString() === selectedDate.toDateString();
            })
            .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    }, [slots, selectedDate]);

    const handleBookSlot = async () => {
        if (!selectedSlot) return;
        setBookingState('booking');
        try {
            const appointment = await db.bookAppointment(selectedSlot.id, doctorId);
            setBookedAppointment(appointment);
            setBookingState('success');
        } catch (error: any) {
            setErrorMessage(error.message || 'An unknown error occurred.');
            setBookingState('error');
        }
    };
    
    const closeModals = () => {
        setBookingState('idle');
        setSelectedSlot(null);
        setErrorMessage('');
    };

    if (isLoading) {
        return <div className="p-4 text-center">Loading available slots...</div>;
    }

    if (!doctor) {
        return <div className="p-4 text-center text-red-500">Doctor details could not be loaded.</div>;
    }

    return (
        <div className="bg-background min-h-screen">
            <header className="sticky top-0 bg-white shadow-sm z-10 p-4 flex items-center">
                <button onClick={() => setActivePage(Page.ConsultationHub)} className="p-2 rounded-full hover:bg-gray-200 mr-2">
                    <ChevronLeftIcon className="w-6 h-6 text-text-primary" />
                </button>
                <div>
                    <h1 className="text-xl font-bold text-text-primary">{doctor.fullName}</h1>
                    <p className="text-sm text-text-secondary">{doctor.specialty}</p>
                </div>
            </header>

            <main className="p-4 space-y-6">
                <div>
                    <h2 className="font-bold text-text-primary mb-3">Select a Date</h2>
                    <div className="flex space-x-3 overflow-x-auto pb-3 -mx-4 px-4">
                        {dates.map(date => (
                            <button key={date.toISOString()} onClick={() => setSelectedDate(date)} className={`flex-shrink-0 flex flex-col items-center p-3 w-16 rounded-lg border-2 ${selectedDate.toDateString() === date.toDateString() ? 'border-primary bg-primary-lighter' : 'bg-white border-gray-200'}`}>
                                <span className="text-xs font-semibold uppercase">{date.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                                <span className="text-lg font-bold">{date.getDate()}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-3">
                        <h2 className="font-bold text-text-primary">Select a Time Slot</h2>
                        <span className="text-xs font-semibold bg-gray-200 text-text-secondary px-2 py-1 rounded-full">IST</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        {slotsForSelectedDate.map(slot => (
                            <button 
                                key={slot.id}
                                disabled={slot.isBooked}
                                onClick={() => { setSelectedSlot(slot); setBookingState('confirming'); }}
                                className="p-3 text-sm font-semibold rounded-lg border-2 transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed enabled:hover:border-primary enabled:hover:bg-primary-lighter"
                            >
                                {new Date(slot.startTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata', hour12: true })}
                            </button>
                        ))}
                    </div>
                    {slotsForSelectedDate.length === 0 && (
                        <p className="text-center text-text-secondary py-6 bg-white rounded-lg shadow-sm">
                            No slots available for this date.
                        </p>
                    )}
                </div>
            </main>

            <AnimatePresence>
                {(bookingState === 'confirming' || bookingState === 'booking' || bookingState === 'success' || bookingState === 'error') && (
                     <motion.div 
                        {...{
                            variants: modalBackdropVariants,
                            initial: "hidden",
                            animate: "visible",
                            exit: "hidden",
                            className: "fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4",
                            onClick: closeModals
                        } as any}
                     >
                         <motion.div 
                            {...{
                                variants: modalContentVariants,
                                initial: "hidden",
                                animate: "visible",
                                exit: "hidden",
                                className: "bg-white rounded-lg shadow-xl w-full max-w-sm",
                                onClick: (e: React.MouseEvent) => e.stopPropagation()
                            } as any}
                         >
                            {bookingState === 'confirming' && (
                                <>
                                    <header className="flex justify-between items-center p-4 border-b">
                                        <h2 className="font-bold text-text-primary">Confirm Booking</h2>
                                        <button onClick={closeModals} className="p-1 rounded-full hover:bg-gray-100"><XIcon className="w-5 h-5"/></button>
                                    </header>
                                    <main className="p-4 text-sm space-y-3">
                                        <p>You are booking a consultation with <strong className="text-text-primary">{doctor.fullName}</strong>.</p>
                                        <div className="p-3 bg-gray-100 rounded-md">
                                            <p><strong>Date:</strong> {selectedDate.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Kolkata' })}</p>
                                            <p><strong>Time:</strong> {selectedSlot && new Date(selectedSlot.startTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata', hour12: true })} (IST)</p>
                                        </div>
                                        <p>An invite will be sent to <strong>{personalInfo.email}</strong>.</p>
                                    </main>
                                    <footer className="p-4 bg-gray-50 border-t">
                                        <button onClick={handleBookSlot} className="w-full bg-primary text-white font-bold py-2.5 px-4 rounded-lg hover:bg-primary-dark">Confirm Booking</button>
                                    </footer>
                                </>
                            )}
                            {bookingState === 'booking' && (
                                <div className="p-8 text-center">
                                    <ClockIcon className="w-12 h-12 text-primary mx-auto animate-spin mb-4" />
                                    <h2 className="text-lg font-bold text-text-primary">Booking your slot...</h2>
                                </div>
                            )}
                             {bookingState === 'success' && bookedAppointment && (
                                <div className="p-6 text-center">
                                    <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
                                    <h2 className="text-xl font-bold text-text-primary">Confirmed!</h2>
                                    <div className="my-4 p-3 bg-green-50 rounded-md text-sm">
                                        <p><strong>Date:</strong> {new Date(bookedAppointment.startTime).toLocaleDateString('en-IN', { dateStyle: 'full', timeZone: 'Asia/Kolkata' })}</p>
                                        <p><strong>Time:</strong> {new Date(bookedAppointment.startTime).toLocaleTimeString('en-IN', { timeStyle: 'short', timeZone: 'Asia/Kolkata' })}</p>
                                    </div>
                                    <a href={bookedAppointment.meetLink} target="_blank" rel="noopener noreferrer" className="mt-4 block w-full bg-blue-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600">Join Meeting Link</a>
                                    <button onClick={() => setActivePage(Page.MyConsultations)} className="mt-2 block w-full bg-primary-lighter text-primary font-bold py-2 px-4 rounded-lg hover:bg-primary-light">View My Appointments</button>
                                </div>
                            )}
                            {bookingState === 'error' && (
                                <div className="p-6 text-center">
                                    <XIcon className="w-16 h-16 text-accent mx-auto mb-4" />
                                    <h2 className="text-xl font-bold text-text-primary">Booking Failed</h2>
                                    <p className="text-text-secondary mt-2">{errorMessage}</p>
                                    <button onClick={closeModals} className="mt-6 w-full bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-dark">Back</button>
                                </div>
                            )}
                         </motion.div>
                     </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default DoctorSlotsScreen;
