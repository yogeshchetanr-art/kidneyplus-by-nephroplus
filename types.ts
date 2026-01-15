
// types.ts
import React from 'react';

export enum Page {
    Home = 'Home',
    Journey = 'Journey',
    Tracker = 'Tracker',
    Education = 'Education',
    Store = 'Store',
    Symptoms = 'My Health',
    Profile = 'Profile',
    HealthScore = 'Health Score',
    Assessment = 'Assessments',
    DietaryAssessment = 'Dietary Assessment',
    PhysicalActivenessAssessment = 'Physical Activeness Assessment',
    PhysiotherapyAssessment = 'Physiotherapy Assessment',
    Prescriptions = 'Prescriptions',
    Community = 'Community',
    ConsultationHub = 'Consultation Hub',
    DoctorSlots = 'Doctor Slots',
    MyConsultations = 'My Consultations',
    ExerciseVideos = 'Exercise Videos',
    WellnessLearnings = 'Wellness Learnings',
    CKDLearnings = 'CKD Learnings',
    DietLearnings = 'Diet Learnings',
    // Nurse specific pages
    NurseDashboard = 'Nurse Dashboard',
    PatientDetail = 'Patient Detail',
    // Doctor specific pages
    DoctorDashboard = 'Doctor Dashboard',
}

export type HealthTab = 'Symptoms' | 'Labs' | 'Reports';
export type TrackerTab = 'Vitals' | 'Diet' | 'Fitness';
export type StoreTab = 'Medicines' | 'Lab Tests' | 'Products' | 'Services';

export interface PersonalInfo {
    fullName: string | null;
    email: string;
    phone: string;
    location: string | null;
    dob: string | null; // YYYY-MM-DD
    gender: 'Male' | 'Female' | 'Other' | null; // Added gender
    ckdStage: '1' | '2' | '3' | '4' | null;
    onboardingDate?: string | null; // ISO String
    programDuration?: 6 | 12 | null;
    avatarUrl?: string | null;
}

// New type for the Nurse Dashboard list
export interface PatientProfile {
    user_id: string;
    full_name: string;
    dob: string;
    ckd_stage: string;
    location: string;
    avatar_url?: string | null;
    assigned_nurse_id?: string;
    assigned_doctor_id?: string;
    assigned_physio_id?: string;
    assigned_psych_id?: string;
    assigned_dietitian_id?: string;
}

export interface Professional {
    user_id: string;
    full_name: string;
    role: string;
}

export interface PatientWithTeam extends PatientProfile {
    assignments: Record<string, Professional | null>; // key is role ('doctor', 'dietitian', etc.)
}


// Vitals
export interface BloodPressureLog {
    systolic: number;
    diastolic: number;
    timestamp: string; // ISO 8601
}

export interface WeightLog {
    weight: number; // in kg
    timestamp: string; // ISO 8601
}

export interface GlucoseLog {
    level: number; // in mg/dL
    type: 'Fasting' | 'Pre-meal' | 'Post-Meal' | 'Random';
    timestamp: string; // ISO 8601
}

export interface Vitals {
    bp: BloodPressureLog[];
    weight: WeightLog[];
    glucose: GlucoseLog[];
}

// Lab Tests
export type UrineProteinValue = 'Negative' | 'Trace' | '+' | '++' | '+++' | '++++';

export interface EGFRLog {
    value: number;
    timestamp: string;
}
export interface UACRLog {
    value: number;
    timestamp: string;
}
export interface UrineProteinLog {
    value: UrineProteinValue;
    timestamp: string;
}

export interface LabTests {
    egfr: EGFRLog[];
    uacr: UACRLog[];
    urineProtein: UrineProteinLog[];
}

export type LabTestType = 'eGFR' | 'uACR' | 'Urine Protein';


// Symptoms
export enum Severity {
    None = 0,
    Mild = 1,
    Moderate = 2,
    Severe = 3,
}

// Updated to match the new DB schema
export interface SymptomLog {
    id: string;
    user_id: string;
    date: string; // YYYY-MM-DD
    swelling: Severity;
    fatigue: Severity;
    shortnessOfBreath: Severity;
    nausea: Severity;
    lossOfAppetite: Severity;
    created_at?: string;
}

export interface SymptomInfo {
    symptom_key: string;
    symptom_display_name: string;
    severity: 'None' | 'Mild' | 'Moderate' | 'Severe';
    what_this_means: string;
    next_steps_numbered: string;
    when_to_seek_help: string;
    self_care_basics: string;
    medication_cautions: string;
    last_updated: string;
}

// Journey
export type JourneyEventType = 'Dietitian' | 'Physiotherapist' | 'Doctor' | 'Vitals' | 'Lab Test';
export type JourneyEventStatus = 'Pending' | 'Completed' | 'Missed';

export interface JourneyEvent {
    id: string;
    day: number;
    type: JourneyEventType;
    title: string;
    description: string;
    status: JourneyEventStatus;
}

// Prescriptions & OCR
export type PrescriptionStatus = 'active' | 'expired' | 'pending';
export interface Prescription {
    id: string;
    doctorName: string;
    hospitalName: string;
    date: string;
    expiryDate: string;
    medications: { name: string; dosage: string }[];
    status: PrescriptionStatus;
    uploadDate: string;
    fileName: string;
    fileSize: string;
    fileType: 'Image' | 'PDF';
    imageUrl: string | null;
    notes?: string;
}

export interface OcrMedication {
    drug_name: string;
    strength_value: number | null;
    strength_unit: string | null;
    dose?: string;
    frequency_canonical: string | null;
    frequency_raw: string | null;
    duration_value: number | null;
    duration_unit: string | null;
    instructions: string | null;
}
export interface OcrEncounter {
    encounter_date: string | null;
    facility_name: string | null;
    doctor_name: string | null;
    medications: OcrMedication[];
    advice: string[];
    follow_ups: string[];
    remarks?: string;
}

export interface OcrResult {
    id: string;
    fileName: string;
    fileUrl: string;
    table: string; // The markdown table
    json: { encounters: OcrEncounter[] };
    createdAt?: string; // Added for fallback date
}


export interface LabReportTest {
    test_name: string;
    raw_value: string | null;
    raw_unit: string | null;
    reference_range: string | null;
    flag: "H" | "L" | "N" | "CRITICAL" | null;
}

export interface LabReportPanel {
    panel_name: string | null;
    tests: LabReportTest[];
}

export interface LabReportEncounter {
    encounter_date: string | null;
    lab_name: string | null;
    panels: LabReportPanel[];
    overall_remarks: string | null;
    // File metadata for upload
    fileName?: string;
    fileUrl?: string;
    fileType?: string;
}

// Diet & Gemini
export interface FoodDataItem {
    foodCode: string;
    foodItem: string;
    quantityUnit: string;
    gramsPerUnit: number;
    proteinPerGram: number;
    phosphorusPerGram: number;
    potassiumPerGram: number;
    sodiumPerGram: number;
    energyPerGram: number;
    allowedSlots: ('Breakfast' | 'Lunch' | 'Dinner' | 'Snacks')[];
}

// This is the new, primary type for meal items used by the Adjuster.
export type MealItem = {
  slot: "breakfast" | "lunch" | "dinner" | "snack";
  food_item: string;
  portion_size_g: number;
  kcal: number;
  protein: number;
  potassium: number;
  sodium: number;
  phosphorus?: number;
  quantity_multiplier?: number; // UI-only field
};

export type Nutrients = {
  kcal: number;
  protein: number;
  potassium: number;
  sodium: number;
  phosphorus?: number;
};

export type DayPlan = { day: string; meals: MealItem[]; totals: Nutrients };
export type WeeklyPlan = { status: "success"; week: DayPlan[] };

// Older types, kept for compatibility with the heuristic solver before transformation.
export interface OldMealItem {
    id?: string;
    food_item: string;
    grams: number;
    protein_g: number;
    sodium_mg: number;
    potassium_mg: number;
    kcal: number;
    phosphorus_mg?: number;
    household_quantity?: string;
}
export interface MealPlan {
    meal_name: 'Breakfast' | 'Lunch' | 'Snacks' | 'Dinner';
    items: OldMealItem[];
    llm_text?: string;
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface DayPlanWithTotals {
    day_of_week: DayOfWeek;
    day_plan: MealPlan[];
    totals_day: {
        protein_g: number;
        sodium_mg: number;
        potassium_mg: number;
        kcal: number;
        phosphorus_mg?: number;
    };
}
export type GeneratedWeeklyPlan = {
    weekly_plan: DayPlanWithTotals[];
} | {
    status: "No feasible plan";
    reason?: string;
};

// This is a temporary name for the diet plan structure before it's converted
// to the WeeklyPlan format for the adjuster UI.
export type GeneratedDietPlan = {
    weekly_plan: DayPlanWithTotals[];
};


// Chatbot & KB
export interface ChatbotResponse {
    text: string;
    citations: string[];
    suggested_followups: string[];
    ui_action: {
        type: 'none' | 'open_section';
        target: Page | null;
        tab?: HealthTab | TrackerTab;
        note: string | null;
    };
    tool_call: any | null; // Define more strictly if needed
    safety: {
        triage: 'none' | 'emergency';
        notes: string | null;
    };
}
export interface ChatMessage {
    id: string;
    type: 'user' | 'bot';
    text?: string;
    response?: ChatbotResponse;
}
export interface KBChunk {
    category: string;
    question: string;
    answer: string;
    source: string;
    intent: string;
    entities: string;
    tags: string;
    visibility: string;
    audience: string;
    tone: string;
    confidence: string;
    citations: string;
    doc_id: string;
    url: string;
    image: string;
    language: string;
    followups: string;
    action: string;
    api_params_schema: string;
    escalation_policy: string;
}

// Health Score
export interface Question {
    id: number;
    pillar: Pillar;
    text: string;
    weight: number;
    scale: 4 | 5;
    options: { text: string; value: number }[];
    isCrisisQuestion?: boolean;
}
export interface Answer {
    questionId: number;
    value: number;
}
export type Pillar = 'My Wellness Score' | 'My Lifestyle Score' | 'My Vital Health Score';
export type PillarScores = Record<Pillar, number>;

// Education
export type ReelCategory = 'Lifestyle Habits' | 'Diet & Nutrition' | 'Medical Awareness' | 'Stress & Mental Health' | 'General CKD Facts' | 'Physical Fitness';
export interface EducationReel {
    id: string;
    category: ReelCategory;
    type: 'Fact' | 'Fun Fact' | 'Myth-Busting' | 'Motivation';
    content: string;
}

// Learning Progress
export interface LearningProgress {
    user_id: string;
    progress_date: string; // YYYY-MM-DD - Renamed from current_date to avoid SQL keyword conflict
    daily_reels_watched: number;
    streak_count: number;
    last_completed_date: string | null; // YYYY-MM-DD
    unlocked_milestones: number[];
}

export interface LearningModule {
    id: string;
    title: string;
    description?: string;
    file_url: string;
    category: string;
    created_at?: string;
    content_type?: string; 
    thumbnail_url?: string;
    difficulty_level?: string;
    duration_min?: number;
}

// New Education Content Type based on user spec
export interface EducationContent {
    id: string;
    bucket: 'ckd' | 'wellness' | 'diet' | 'exercise';
    format: 'video' | 'pdf';
    title: string;
    serial_number: number;
    url: string;
    thumbnail_url?: string;
    description?: string;
    heading?: string; // New grouping field
    module_code?: number; // New grouping order
}

// Community
export type PostCategory = "Support" | "Tips" | "Milestones" | "Questions" | "Motivation";
export interface CommunityUser {
    id: string;
    name: string;
    avatarUrl: string;
    isVerified: boolean;
    badges: string[];
}
export interface Comment {
    id: string;
    author: CommunityUser;
    text: string;
    timestamp: string;
    content: string;
}
export interface CommunityPost {
    id: string;
    author: CommunityUser;
    category: PostCategory;
    isPinned: boolean;
    timestamp: string;
    content: string;
    attachment?: {
        type: 'image' | 'video';
        url: string;
        fileName?: string;
    };
    likes: number;
    comments: Comment[];
    commentsCount: number;
    shares: number;
}

// Store
export interface Medicine {
    id: string;
    name: string;
    strength: string;
    manufacturer: string;
    price: number;
    mrp: number;
    requiresPrescription: boolean;
    inStock: boolean;
    imageUrl: string;
}
export interface LabTest {
    id: string;
    name: string;
    includes: string[];
    price: number;
    mrp: number;
    requiresFasting: boolean;
    homeCollection: boolean;
    reportTime: string;
}
export interface HealthProduct {
    id: string;
    name: string;
    brand: string;
    price: number;
    mrp: number;
    rating: number;
    reviewCount: number;
    imageUrl: string;
    features: string[];
}
export interface HealthcareService {
    id: string;
    name: string;
    specialty: string;
    experience: number;
    rating: number;
    reviewCount: number;
    consultationFee: number;
    imageUrl: string;
    languages: string[];
}
export interface Testimonial {
    id: string;
    author: string;
    stage: string;
    rating: number;
    text: string;
}
export interface Bundle {
    id: string;
    title: string;
    includes: string[];
    price: number;
    imageUrl: string;
}

// Fitness & HealthKit
export interface DailyMetric {
    date: string; // YYYY-MM-DD
    user_id?: string;
    steps?: number;
    distance_m?: number;
    active_kcal?: number;
    active_minutes?: number;
    hydration_ml?: number;
    relax_minutes?: number;
    relax_seconds?: number; // Stores precise meditation time
}

export interface HealthKitDailySummary {
  date: string; // YYYY-MM-DD
  steps?: number;
  distance_m?: number;
  active_kcal?: number;
  minutes_walked?: number;
  exercise_minutes?: number;
}

// Exercise Videos
export interface ExerciseVideo {
  id: string;
  title: string;
  stage: 'Less Active' | 'Moderately Active' | 'Active';
  duration_sec: number;
  video_url: string;
  thumbnail_url: string;
  description: string;
  created_at: string;
}

export interface ExerciseAction {
  video_id: string;
  liked: boolean;
  bookmarked: boolean;
}


// Assessments
export interface DietaryAssessmentData {
    bloodPressureSystolic: string;
    bloodPressureDiastolic: string;
    muac: string;
    waistCircumference: string;
    urineDipstick: UrineProteinValue | null;
    acr: string;
    serumCreatinine: string;
    egfr: string;
    addExtraSalt: 'Never' | 'Sometimes' | 'Often' | null;
    saltySnacks: 'No' | 'Yes' | null;
    dailyWater: '<1 L' | '1–2 L' | '>2 L' | null;
    dailyProteinSource: Record<string, boolean>;
    fruitsAndVeg: '0–1' | '2–3' | '≥4' | null;
    sugaryDrinks: 'No' | 'Yes' | null;
    nsaidPainkillers: 'No' | 'Yes' | null;
    culturalFoodPreferences: Record<string, boolean>;
    culturalFoodPreferencesOther: string;
    foodAllergies: Record<string, boolean>;
    foodAllergiesOther: string;
    foodIntolerances: Record<string, boolean>;
    foodIntolerancesOther: string;
    dietaryIntake: 'Normal' | 'Slight' | 'Moderate' | 'Severe' | null;
    giSymptoms: 'None' | 'Mild' | 'Nausea/Early Satiety' | 'Persistent Severe' | null;
    functionalCapacity: 'Normal' | 'Mild' | 'Moderate' | 'Severe' | null;
    diseaseMetabolicStress: 'None/Mild' | 'Moderate' | 'Severe' | null;
    fatLoss: 'None' | 'Mild' | 'Severe' | null;
    muscleWasting: 'None' | 'Mild' | 'Severe' | null;
    edemaAscites: 'None' | 'Mild' | 'Severe' | null;
}

export interface PhysicalActivenessAssessmentData {
    stepsPerDay: '< 5000' | '5000–8000' | '≥ 8000' | null;
    inactiveTime: '> 8 hours' | '4–8 hours' | '< 4 hours' | null;
    moderateActivityDays: '0 days' | '1–2 days' | '3–5 days' | '≥ 6 days' | null;
    moderateActivityMinutes: '< 10 min' | '10–30 min' | '30–60 min' | '> 60 min' | null;
    walkDistance: '< 100 m' | '100–150 m' | '> 150 m' | null;
    fatigue: 'Frequently' | 'Sometimes' | 'Rarely / Never' | null;
    classification: 'Less Active (Sedentary)' | 'Moderately Active' | 'Active' | null;
}

export interface PhysiotherapyAssessmentData {
    age: '18–39' | '40–49' | '50–59' | '60–69' | '≥70' | null;
    sex: 'Male' | 'Female' | 'Other' | null;
    height: string;
    weight: string;
    bmi: string;
    occupation: string;
    handDominance: 'Right' | 'Left' | 'Both' | null;
    mainConcern: string;
    problemStart: '<1 month' | '1–3 months' | '3–6 months' | '>6 months' | null;
    natureOfOnset: 'Sudden' | 'Gradual' | null;
    painIntensity: number;
    painPattern: 'Constant' | 'Intermittent' | 'Night pain' | null;
    currentMobility: 'Independent' | 'Needs assistance' | 'Wheelchair' | 'Bedridden' | null;
    walking: 'No difficulty' | 'With aid' | 'Severe difficulty' | null;
    climbingStairs: 'Normal' | 'Slow' | 'Needs support' | 'Unable' | null;
    dressing: 'Independent' | 'Needs help' | null;
    bathing: 'Independent' | 'Needs help' | null;
    fallHistory: 'None' | '1' | '>1' | null;
    physicalActivity: 'Yes' | 'No' | null;
    exerciseType: string;
    sedentaryTime: '<4 hrs/day' | '4–8 hrs/day' | '>8 hrs/day' | null;
    sleep: 'Good' | 'Disturbed' | 'Insomnia' | null;
    muscleWeakness: 'None' | 'Mild' | 'Moderate' | 'Severe' | null;
    jointIssues: 'None' | 'Mild' | 'Moderate' | 'Severe' | null;
    balance: 'Good' | 'Occasional loss' | 'Frequent falls' | null;
    endurance: 'Normal' | 'Reduced with activity' | 'Very poor' | null;
    posture: 'Normal' | 'Forward head' | 'Rounded shoulders' | 'Scoliosis/other' | null;
    gait: 'Normal' | 'Antalgic' | 'Unsteady' | 'Other' | null;
    gaitOther: string;
    rangeOfMotion: 'Normal' | 'Restricted' | null;
    functionalTestsNotes: string;
    goals: Record<string, boolean>;
    goalsOther: string;
    initialConsultDate: string;
    exercisesPrescribed: 'Yes' | 'No' | null;
    nextReview: string;
}

// Consultations
export interface Doctor {
  id: string;
  fullName: string;
  specialty: string;
  email: string;
  experienceYears: number;
  languages: string[];
  photoUrl: string;
  timezone: string;
  isActive: boolean;
  nextAvailable?: string; // ISO string
}

export interface ConsultationSlot {
  id: string;
  doctorId: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  isBooked: boolean;
}

export interface Appointment {
    id: string;
    patientUserId: string;
    doctorId: string;
    slotId: string;
    startTime: string; // ISO string
    endTime: string; // ISO string
    status: 'booked' | 'completed' | 'canceled';
    meetLink: string;
    calendarEventId: string;
    createdAt: string; // ISO string
}

// Extended type for doctor view to include appointment details
export interface DoctorViewSlot extends ConsultationSlot {
    appointment?: {
        meetLink: string;
        patientName: string;
    }
}

// Reminders
export interface UserPrefs {
  do_not_disturb: { start: string; end: string }; // "HH:MM"
  preferred_windows: string[]; // "HH:MM-HH:MM"
}

export interface DietChartMeta {
  generated_at: string | null; // ISO
  valid_until: string | null; // ISO
}

export interface Reminder {
  id: string;
  type: 'health_score' | 'consultation' | 'prescription' | 'care_plan' | 'diet_chart' | 'exercise' | 'custom';
  title: string;
  body: string;
  schedule_time_iso: string;
  priority: number;
  deeplink: string;
  cancel_if: string;
  expires_at_iso: string;
  is_due_now: boolean;
}

export interface HomeCard {
  type: 'reminder';
  title: string;
  subtitle: string;
  cta_label: string;
  deeplink: string;
  reminder_id: string;
  iconType: string; // Changed from ReactElement to string for serializability
}

// Types for WeeklyAdjuster
export type Caps = {
  potassium_max: number;
  sodium_max: number;
  phosphorus_max?: number;
  protein_max?: number;
};

export type Targets = {
  kcal_target: number;
  kcal_tol: number;
  protein_target: number;
  protein_tol: number;
};

export interface LabTestRow {
    id?: string;
    date: string;
    testName: string;
    value: string;
    unit: string;
    range: string;
    flag: string;
    remarks: string;
    source: 'Upload' | 'Manual';
    fileName?: string;
    fileUrl?: string;
    reportId?: string;
}
