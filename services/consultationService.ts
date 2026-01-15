
import * as db from './dbService';
import { Appointment, ConsultationSlot, PersonalInfo } from '../types';

/**
 * Lists available slots for a doctor by delegating to dbService.
 * @param doctorId The ID of the doctor.
 * @returns A promise that resolves to an array of available slots.
 */
export const listAvailableSlots = async (doctorId: string): Promise<ConsultationSlot[]> => {
    console.log(`Fetching slots for doctor: ${doctorId}`);
    return db.getDoctorSlots(doctorId);
};

/**
 * Creates a consultation booking by delegating to dbService.
 * @param slotId The ID of the selected slot.
 * @param doctorId The ID of the doctor.
 * @param personalInfo The patient's personal information (handled by auth context in dbService).
 * @returns A promise that resolves to the newly created appointment.
 */
export const createBooking = async (
    slotId: string, 
    doctorId: string, 
    personalInfo: PersonalInfo
): Promise<Appointment> => {
    console.log(`Creating booking for slot: ${slotId}`);
    return db.bookAppointment(slotId, doctorId);
};


/**
 * Cancels a consultation booking by delegating to dbService.
 * @param appointmentId The ID of the appointment to cancel.
 * @returns A promise that resolves to true if successful.
 */
export const cancelBooking = async (appointmentId: string): Promise<boolean> => {
    console.log(`Cancelling booking: ${appointmentId}`);
    return db.cancelBooking(appointmentId);
};
