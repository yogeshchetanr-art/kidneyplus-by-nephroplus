
import { JourneyEvent, JourneyEventType, PersonalInfo } from '../types';
import { journeyRules } from '../data/journeyRules';

// --- Helper Functions ---

// FIX: Changed ID generation to be deterministic based on stage, program, day, and type.
// This ensures that when we save "Event X is completed" to the DB, it matches next time the app loads.
const createEvent = (
    stageKey: string,
    programKey: string,
    day: number, 
    type: JourneyEventType, 
    title: string, 
    description: string
): JourneyEvent => ({
    id: `${stageKey}_${programKey}_day${day}_${type.toLowerCase().replace(/\s/g, '')}`,
    day,
    type,
    title,
    description,
    status: 'Pending',
});

/**
 * Main function to generate the entire journey plan based on the rules defined in journeyRules.ts.
 */
export const generateJourneyPlan = (ckdStage: NonNullable<PersonalInfo['ckdStage']>, programDuration: 6 | 12): JourneyEvent[] => {
    // 1. Determine the correct keys for looking up rules in the JSON object.
    // Robustly handle string or number input for ckdStage
    const stageStr = String(ckdStage);
    const stageKeyMap: Record<string, keyof typeof journeyRules.stages> = {
        '1': 'stage_1_2',
        '2': 'stage_1_2',
        '3': 'stage_3',
        '4': 'stage_4_plus',
    };
    const stageKey = stageKeyMap[stageStr];
    
    // Fallback if stage is invalid
    if (!stageKey) {
        console.warn(`Invalid CKD Stage for journey generation: ${ckdStage}`);
        return [];
    }

    const programKey = `program_${programDuration}m` as 'program_6m' | 'program_12m';

    // 2. Retrieve the specific set of rules for the user's configuration.
    const rules = journeyRules.stages[stageKey]?.[programKey];

    if (!rules) {
        console.error(`No journey rules found for stage ${stageKey} and program ${programKey}`);
        return [];
    }

    const allEvents: JourneyEvent[] = [];
    const programDays = programDuration * 30;

    // 3. Generate events for each intervention type based on the retrieved rules.

    // Nurse Interventions (Mapped to Dietitian for UI compatibility)
    if (rules.nurse_intervention_days) {
        rules.nurse_intervention_days.forEach(day => {
            allEvents.push(createEvent(stageKey, programKey, day, 'Dietitian', 'Nurse Check-in', 'Scheduled check-in with your care nurse.'));
        });
    }

    // Glucose Monitoring (Assuming 'controlled' path as default)
    if (rules.glucose_monitoring_days) {
        const glucoseDays = [
            ...(rules.glucose_monitoring_days.first_month_days || []),
            ...(rules.glucose_monitoring_days.controlled_followup_days || [])
        ];
        glucoseDays.forEach(day => {
            allEvents.push(createEvent(stageKey, programKey, day, 'Vitals', 'Log Glucose', 'Log your glucose reading as scheduled.'));
        });
    }

    // BP Monitoring
    if (rules.bp_monitoring_days) {
        const bpDays = [
            ...(rules.bp_monitoring_days.first_month_bp_days || []),
            ...(rules.bp_monitoring_days.controlled_followup_bp_days || [])
        ];
        bpDays.forEach(day => {
            allEvents.push(createEvent(stageKey, programKey, day, 'Vitals', 'Log Blood Pressure', 'Log your BP reading as scheduled.'));
        });
    }


    // Doctor Consultations
    if (rules.doctor_consultations) {
        rules.doctor_consultations.forEach(consult => {
            const [startDay, endDay] = consult.days;
            // Handle optional Day 0 onboarding consult
            const isDayZeroOnboarding = startDay === 0 && endDay === 0 && consult.consult === 1;
            const title = isDayZeroOnboarding ? 'Program Onboarding Consult' : `Doctor Consultation #${consult.consult}`;
            const description = (startDay === endDay) ? 'Book your consultation for today.' : `Actionable between Day ${startDay}–${endDay}.`;
            allEvents.push(createEvent(stageKey, programKey, startDay, 'Doctor', title, description));
        });
    }

    // Lab Tests
    if (rules.lab_tests) {
        rules.lab_tests.forEach(test => {
            const [startDay, endDay] = test.days;
            const isDayZeroOnboarding = startDay === 0 && endDay === 0 && test.test === 1;
            const title = isDayZeroOnboarding ? 'Pre-Onboarding Lab Tests' : `Scheduled Lab Tests #${test.test}`;
            const description = (startDay === endDay) ? 'Upload your lab reports today.' : `Get your lab tests done between Day ${startDay}–${endDay}.`;
            allEvents.push(createEvent(stageKey, programKey, startDay, 'Lab Test', title, description));
        });
    }

    // 4. Filter out events that are beyond the program's duration.
    const filteredEvents = allEvents.filter(event => event.day <= programDays);

    // 5. Sort all events chronologically.
    return filteredEvents.sort((a, b) => a.day - b.day);
};
