
import { Doctor, ConsultationSlot } from '../types';

export const MOCK_DOCTORS: Doctor[] = [
  {
    id: 'doc1',
    fullName: 'Dr. Emily Carter',
    specialty: 'Nephrologist',
    email: 'emily.carter.doc@ckdapp.health',
    experienceYears: 15,
    languages: ['English', 'Hindi'],
    photoUrl: 'https://picsum.photos/seed/doc1/200/200',
    timezone: 'Asia/Kolkata',
    isActive: true,
  },
  {
    id: 'doc2',
    fullName: 'Dr. Raj Patel',
    specialty: 'Nephrologist',
    email: 'raj.patel.doc@ckdapp.health',
    experienceYears: 12,
    languages: ['English', 'Gujarati'],
    photoUrl: 'https://picsum.photos/seed/doc3/200/200',
    timezone: 'Asia/Kolkata',
    isActive: true,
  },
   {
    id: 'doc3',
    fullName: 'Dr. Priya Sharma',
    specialty: 'Nephrologist',
    email: 'priya.sharma.doc@ckdapp.health',
    experienceYears: 10,
    languages: ['English', 'Marathi'],
    photoUrl: 'https://picsum.photos/seed/doc_priya/200/200',
    timezone: 'Asia/Kolkata',
    isActive: true,
  },
];

// Dynamically generate slots for the next 14 days for all doctors
// FIX: Completed the function implementation to generate mock slots and added a return statement.
export const generateMockSlots = (): ConsultationSlot[] => {
    const slots: ConsultationSlot[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start from the beginning of today

    const timeSlots = [
        '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
        '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    ];

    for (let i = 0; i < 14; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);

        // Don't generate slots for weekends
        if (date.getDay() === 0 || date.getDay() === 6) {
            continue;
        }

        for (const doctor of MOCK_DOCTORS) {
            for (const time of timeSlots) {
                const [hour, minute] = time.split(':').map(Number);
                const startTime = new Date(date);
                startTime.setHours(hour, minute, 0, 0);

                const endTime = new Date(startTime);
                endTime.setMinutes(startTime.getMinutes() + 30);

                const slot: ConsultationSlot = {
                    id: `slot-${doctor.id}-${startTime.getTime()}`,
                    doctorId: doctor.id,
                    startTime: startTime.toISOString(),
                    endTime: endTime.toISOString(),
                    isBooked: Math.random() < 0.3, // Randomly book 30% of slots
                };
                slots.push(slot);
            }
        }
    }
    
    return slots;
};
