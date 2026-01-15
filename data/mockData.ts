
import { 
    BloodPressureLog, WeightLog, GlucoseLog, 
    Prescription, CommunityPost, Comment, CommunityUser,
    Medicine, LabTest, HealthProduct, HealthcareService, SymptomLog, Severity, Testimonial, Bundle, SymptomInfo
} from '../types';

// --- Vitals Data ---
// Removed mock data to allow users to input their own from a clean slate.
export const MOCK_BP_LOGS: BloodPressureLog[] = [];

export const MOCK_WEIGHT_LOGS: WeightLog[] = [];

export const MOCK_GLUCOSE_LOGS: GlucoseLog[] = [];

// FIX: Added 'user_id' to satisfy the SymptomLog type and updated date format.
export const MOCK_SYMPTOM_LOGS: SymptomLog[] = [
    { id: 's1', user_id: 'user1', date: '2024-07-28', swelling: Severity.Mild, fatigue: Severity.Moderate, shortnessOfBreath: Severity.None, nausea: Severity.None, lossOfAppetite: Severity.Mild },
    { id: 's2', user_id: 'user1', date: '2024-07-27', swelling: Severity.Mild, fatigue: Severity.Mild, shortnessOfBreath: Severity.None, nausea: Severity.None, lossOfAppetite: Severity.None },
];

// --- New Symptom Info Data ---
const symptomInfoData: SymptomInfo[] = [
  {
    symptom_key: "swelling",
    symptom_display_name: "Swelling (Edema)",
    severity: "None",
    what_this_means: "No symptom noticed today.",
    next_steps_numbered: "Step 1. No action required. Continue routine CKD plan, diet, fluids and medicines as prescribed.\nStep 2. Keep logging daily. If this symptom appears 2–3 days in a row, follow the 'Mild' steps for that symptom.",
    when_to_seek_help: "Routine follow‑up only.",
    self_care_basics: "Keep salt within your plan; monitor BP/weight as usual.",
    medication_cautions: "Do not start/stop medicines without clinical advice.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "swelling",
    symptom_display_name: "Swelling (Edema)",
    severity: "Mild",
    what_this_means: "Present but not limiting daily activities; new or occasional.",
    next_steps_numbered: "Step 1. Re-check weight today and compare with last 7 days.\nStep 2. Review salt intake in last 24 hours; avoid packaged/restaurant foods.\nStep 3. Sit and elevate legs for 20–30 min, 2–3 times today.\nStep 4. Follow fluid allowance; spread fluids across the day.\nStep 5. Take prescribed diuretic ONLY if it is part of your written action plan.\nStep 6. Log swelling location (ankles/face/abdomen) and pitting (press 3 sec: none/trace/indent).",
    when_to_seek_help: "Message care team if it persists >48–72 hours or happens most days this week.",
    self_care_basics: "Low‑salt meals, pace activity, spread fluids as per allowance.",
    medication_cautions: "Avoid NSAIDs (ibuprofen/diclofenac/ketorolac). Do not adjust BP/diuretics without plan.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "swelling",
    symptom_display_name: "Swelling (Edema)",
    severity: "Moderate",
    what_this_means: "Affects daily tasks/sleep; noticeable functional impact.",
    next_steps_numbered: "Step 1. Measure BP and record current weight; note change vs. yesterday.\nStep 2. Limit activity; keep legs elevated when resting.\nStep 3. Follow low‑salt meal plan strictly; avoid pickles, chips, soups, processed meats/cheese.\nStep 4. Check urine output over next 6–8 hours (note 'reduced' if clearly less).\nStep 5. Contact your nephrology/primary team today to review diuretic plan and labs.\nStep 6. Prepare medication list and last 7‑day logs for the call/visit.",
    when_to_seek_help: "Arrange clinician call/visit within 24 hours.",
    self_care_basics: "Strict sodium control; rest; elevate legs if swelling; small frequent meals if queasy.",
    medication_cautions: "No self‑medication; review med list with clinician.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "swelling",
    symptom_display_name: "Swelling (Edema)",
    severity: "Severe",
    what_this_means: "Distressing, rapidly worsening, or with red‑flag signs.",
    next_steps_numbered: "Step 1. Go to ER now, especially if swelling is generalized or with breathlessness, chest pain, or no urine.\nStep 2. Sit upright; avoid lying flat.\nStep 3. Do not self‑increase diuretics or drink excess fluids.\nStep 4. Bring meds and recent logs (weight, BP, urine output) to the hospital.",
    when_to_seek_help: "Go to Emergency/ER now. Inform your care team after stabilization.",
    self_care_basics: "Sit upright, avoid lying flat if breathless; do not drive; keep medication list handy.",
    medication_cautions: "Do not take extra doses or sedatives unless instructed.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "fatigue",
    symptom_display_name: "Fatigue / Tiredness",
    severity: "None",
    what_this_means: "No symptom noticed today.",
    next_steps_numbered: "Step 1. No action required. Continue routine CKD plan, diet, fluids and medicines as prescribed.\nStep 2. Keep logging daily. If this symptom appears 2–3 days in a row, follow the 'Mild' steps for that symptom.",
    when_to_seek_help: "Routine follow‑up only.",
    self_care_basics: "Keep salt within your plan; monitor BP/weight as usual.",
    medication_cautions: "Do not start/stop medicines without clinical advice.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "fatigue",
    symptom_display_name: "Fatigue / Tiredness",
    severity: "Mild",
    what_this_means: "Present but not limiting daily activities; new or occasional.",
    next_steps_numbered: "Step 1. Rate fatigue 1–10 and note time of day it peaks.\nStep 2. Prioritize sleep tonight (7–8 hours); limit screens before bed.\nStep 3. Eat regular, balanced meals/snacks; hit protein target per CKD plan.\nStep 4. Do light activity (10–15 min walk/stretch) unless dizzy.\nStep 5. Review last Hb/iron tests date and note if overdue.",
    when_to_seek_help: "Message care team if it persists >48–72 hours or happens most days this week.",
    self_care_basics: "Low‑salt meals, pace activity, spread fluids as per allowance.",
    medication_cautions: "Avoid NSAIDs (ibuprofen/diclofenac/ketorolac). Do not adjust BP/diuretics without plan.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "fatigue",
    symptom_display_name: "Fatigue / Tiredness",
    severity: "Moderate",
    what_this_means: "Affects daily tasks/sleep; noticeable functional impact.",
    next_steps_numbered: "Step 1. Check BP (seated & standing) and heart rate; rest if dizzy.\nStep 2. Ensure adequate calories and protein today; choose easy-to-digest options.\nStep 3. Schedule a clinician review within 24 hours to screen for anemia/thyroid/med effects.\nStep 4. Plan short activity bursts with rest periods; avoid driving if light‑headed.\nStep 5. Review medication list (sedatives/antihistamines) for possible contributors to discuss.",
    when_to_seek_help: "Arrange clinician call/visit within 24 hours.",
    self_care_basics: "Strict sodium control; rest; elevate legs if swelling; small frequent meals if queasy.",
    medication_cautions: "No self‑medication; review med list with clinician.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "fatigue",
    symptom_display_name: "Fatigue / Tiredness",
    severity: "Severe",
    what_this_means: "Distressing, rapidly worsening, or with red‑flag signs.",
    next_steps_numbered: "Step 1. If fatigue is sudden with confusion, chest pain, severe breathlessness, or fainting—go to ER now.\nStep 2. Avoid driving or operating machinery.\nStep 3. Do not take energy supplements/herbals. Bring medication list to hospital.",
    when_to_seek_help: "Go to Emergency/ER now. Inform your care team after stabilization.",
    self_care_basics: "Sit upright, avoid lying flat if breathless; do not drive; keep medication list handy.",
    medication_cautions: "Do not take extra doses or sedatives unless instructed.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "sob",
    symptom_display_name: "Shortness of Breath",
    severity: "None",
    what_this_means: "No symptom noticed today.",
    next_steps_numbered: "Step 1. No action required. Continue routine CKD plan, diet, fluids and medicines as prescribed.\nStep 2. Keep logging daily. If this symptom appears 2–3 days in a row, follow the 'Mild' steps for that symptom.",
    when_to_seek_help: "Routine follow‑up only.",
    self_care_basics: "Keep salt within your plan; monitor BP/weight as usual.",
    medication_cautions: "Do not start/stop medicines without clinical advice.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "sob",
    symptom_display_name: "Shortness of Breath",
    severity: "Mild",
    what_this_means: "Present but not limiting daily activities; new or occasional.",
    next_steps_numbered: "Step 1. Sit upright; practice paced breathing (in 4 sec, out 6 sec) for 5 minutes.\nStep 2. Check O₂ sat if available (goal ≥94%); re-check in 10 minutes.\nStep 3. Review salt and fluid intake today; avoid salty foods for the rest of the day.\nStep 4. Note associated signs: new cough, fever, ankle swelling, weight gain.\nStep 5. If persists beyond 48 hours or O₂ 90–93%, contact care team.",
    when_to_seek_help: "Message care team if it persists >48–72 hours or happens most days this week.",
    self_care_basics: "Low‑salt meals, pace activity, spread fluids as per allowance.",
    medication_cautions: "Avoid NSAIDs (ibuprofen/diclofenac/ketorolac). Do not adjust BP/diuretics without plan.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "sob",
    symptom_display_name: "Shortness of Breath",
    severity: "Moderate",
    what_this_means: "Affects daily tasks/sleep; noticeable functional impact.",
    next_steps_numbered: "Step 1. Sit propped up with pillows; avoid exertion.\nStep 2. Measure BP, weight; check O₂ saturation if available.\nStep 3. Track urine output for 6–8 hours; note any rapid weight gain in last week.\nStep 4. Call your clinician today to assess for fluid overload, infection, or heart causes; follow their lab/x‑ray advice.\nStep 5. Prepare to go in for evaluation if symptoms worsen while waiting.",
    when_to_seek_help: "Arrange clinician call/visit within 24 hours.",
    self_care_basics: "Strict sodium control; rest; elevate legs if swelling; small frequent meals if queasy.",
    medication_cautions: "No self‑medication; review med list with clinician.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "sob",
    symptom_display_name: "Shortness of Breath",
    severity: "Severe",
    what_this_means: "Distressing, rapidly worsening, or with red‑flag signs.",
    next_steps_numbered: "Step 1. Severe breathlessness at rest, bluish lips/fingers, or chest pain → ER now.\nStep 2. Sit upright; avoid lying flat. Do not drink large amounts while waiting.\nStep 3. Bring medication list and last 7‑day BP/weight logs.",
    when_to_seek_help: "Go to Emergency/ER now. Inform your care team after stabilization.",
    self_care_basics: "Sit upright, avoid lying flat if breathless; do not drive; keep medication list handy.",
    medication_cautions: "Do not take extra doses or sedatives unless instructed.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "nausea",
    symptom_display_name: "Nausea / Vomiting",
    severity: "None",
    what_this_means: "No symptom noticed today.",
    next_steps_numbered: "Step 1. No action required. Continue routine CKD plan, diet, fluids and medicines as prescribed.\nStep 2. Keep logging daily. If this symptom appears 2–3 days in a row, follow the 'Mild' steps for that symptom.",
    when_to_seek_help: "Routine follow‑up only.",
    self_care_basics: "Keep salt within your plan; monitor BP/weight as usual.",
    medication_cautions: "Do not start/stop medicines without clinical advice.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "nausea",
    symptom_display_name: "Nausea / Vomiting",
    severity: "Mild",
    what_this_means: "Present but not limiting daily activities; new or occasional.",
    next_steps_numbered: "Step 1. Take small, frequent sips of allowed fluids; try bland foods (toast, banana, rice) if hungry.\nStep 2. Avoid greasy/spicy foods and strong odors today.\nStep 3. If you have a prescribed anti‑nausea medicine, use as directed.\nStep 4. Review recent medication changes (iron, antibiotics, pain meds) and note for your clinician.\nStep 5. If persists >48–72 hours, message your care team.",
    when_to_seek_help: "Message care team if it persists >48–72 hours or happens most days this week.",
    self_care_basics: "Low‑salt meals, pace activity, spread fluids as per allowance.",
    medication_cautions: "Avoid NSAIDs (ibuprofen/diclofenac/ketorolac). Do not adjust BP/diuretics without plan.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "nausea",
    symptom_display_name: "Nausea / Vomiting",
    severity: "Moderate",
    what_this_means: "Affects daily tasks/sleep; noticeable functional impact.",
    next_steps_numbered: "Step 1. Limit activity; sit upright; attempt small sips every 10–15 minutes to prevent dehydration.\nStep 2. Check weight change vs. yesterday and urine output over next 6 hours.\nStep 3. Use prescribed anti‑nausea medicine if you have one; do not take OTC drugs without approval.\nStep 4. Call your clinician today to review medicines and consider labs (creatinine/eGFR, bicarbonate, potassium).\nStep 5. If unable to keep fluids down for 8–12 hours, prepare to visit urgent care.",
    when_to_seek_help: "Arrange clinician call/visit within 24 hours.",
    self_care_basics: "Strict sodium control; rest; elevate legs if swelling; small frequent meals if queasy.",
    medication_cautions: "No self‑medication; review med list with clinician.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "nausea",
    symptom_display_name: "Nausea / Vomiting",
    severity: "Severe",
    what_this_means: "Distressing, rapidly worsening, or with red‑flag signs.",
    next_steps_numbered: "Step 1. Continuous vomiting, blood in vomit, severe weakness, or no urine → ER now.\nStep 2. Do not eat/drink while traveling to ER if procedures may be needed.\nStep 3. Bring your medication list and recent logs.",
    when_to_seek_help: "Go to Emergency/ER now. Inform your care team after stabilization.",
    self_care_basics: "Sit upright, avoid lying flat if breathless; do not drive; keep medication list handy.",
    medication_cautions: "Do not take extra doses or sedatives unless instructed.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "loss_appetite",
    symptom_display_name: "Loss of Appetite",
    severity: "None",
    what_this_means: "No symptom noticed today.",
    next_steps_numbered: "Step 1. No action required. Continue routine CKD plan, diet, fluids and medicines as prescribed.\nStep 2. Keep logging daily. If this symptom appears 2–3 days in a row, follow the 'Mild' steps for that symptom.",
    when_to_seek_help: "Routine follow‑up only.",
    self_care_basics: "Keep salt within your plan; monitor BP/weight as usual.",
    medication_cautions: "Do not start/stop medicines without clinical advice.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "loss_appetite",
    symptom_display_name: "Loss of Appetite",
    severity: "Mild",
    what_this_means: "Present but not limiting daily activities; new or occasional.",
    next_steps_numbered: "Step 1. Switch to small, frequent meals; include a protein source each time per your CKD plan.\nStep 2. Rinse mouth before meals; try cold foods if smells bother you.\nStep 3. Track weight daily; note taste changes or metallic taste.\nStep 4. Avoid appetite suppressants; review any new meds that affect taste.\nStep 5. If persists >1 week, inform your dietitian/clinician.",
    when_to_seek_help: "Message care team if it persists >48–72 hours or happens most days this week.",
    self_care_basics: "Low‑salt meals, pace activity, spread fluids as per allowance.",
    medication_cautions: "Avoid NSAIDs (ibuprofen/diclofenac/ketorolac). Do not adjust BP/diuretics without plan.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "loss_appetite",
    symptom_display_name: "Loss of Appetite",
    severity: "Moderate",
    what_this_means: "Affects daily tasks/sleep; noticeable functional impact.",
    next_steps_numbered: "Step 1. Prioritize calories/protein via easy options (e.g., prescribed renal-friendly nutrition drinks).\nStep 2. Keep a 24‑hour food diary and weight log for your clinician/dietitian.\nStep 3. Check for associated nausea, vomiting, ulcers, or depression symptoms.\nStep 4. Arrange a clinician/dietitian review within 24 hours to prevent malnutrition and adjust plan.",
    when_to_seek_help: "Arrange clinician call/visit within 24 hours.",
    self_care_basics: "Strict sodium control; rest; elevate legs if swelling; small frequent meals if queasy.",
    medication_cautions: "No self‑medication; review med list with clinician.",
    last_updated: "2025-10-28"
  },
  {
    symptom_key: "loss_appetite",
    symptom_display_name: "Loss of Appetite",
    severity: "Severe",
    what_this_means: "Distressing, rapidly worsening, or with red‑flag signs.",
    next_steps_numbered: "Step 1. If you cannot keep food/fluids down, have rapid weight loss, or show dehydration/weakness → ER now.\nStep 2. Do not start OTC appetite pills or herbal products.\nStep 3. Bring medication list and last 7‑day intake/weight logs.",
    when_to_seek_help: "Go to Emergency/ER now. Inform your care team after stabilization.",
    self_care_basics: "Sit upright, avoid lying flat if breathless; do not drive; keep medication list handy.",
    medication_cautions: "Do not take extra doses or sedatives unless instructed.",
    last_updated: "2025-10-28"
  }
];

const SYMPTOM_INFO_MAP: Record<string, Record<string, SymptomInfo>> = {};
symptomInfoData.forEach(item => {
    if (!SYMPTOM_INFO_MAP[item.symptom_key]) {
        SYMPTOM_INFO_MAP[item.symptom_key] = {};
    }
    SYMPTOM_INFO_MAP[item.symptom_key][item.severity] = item;
});

export const findSymptomInfo = (symptomKey: string, severity: string): SymptomInfo | undefined => {
    return SYMPTOM_INFO_MAP[symptomKey]?.[severity];
};


// --- Prescriptions Data ---

export const MOCK_PRESCRIPTIONS: Prescription[] = [];

// --- Community Data ---

export const MOCK_USERS: Record<string, CommunityUser> = {
  'user1': {
    id: 'user1',
    name: 'Sarah M.',
    avatarUrl: 'https://picsum.photos/seed/user1/100/100',
    isVerified: false,
    badges: ['90 Day Streak', 'CKD Warrior'],
  },
  'user2': {
    id: 'user2',
    name: 'Dr. Priya K.',
    avatarUrl: 'https://picsum.photos/seed/user2/100/100',
    isVerified: true,
    badges: ['Nephrologist'],
  },
  'user3': {
    id: 'user3',
    name: 'James R.',
    avatarUrl: 'https://picsum.photos/seed/user3/100/100',
    isVerified: false,
    badges: ['CKD Warrior'],
  },
};

const MOCK_COMMENTS: Record<string, Comment[]> = {
    post1: [
        { 
            id: 'c1', 
            author: MOCK_USERS['user3'], 
            text: "Thanks for the reminder, Dr. Priya! I almost forgot about potatoes.", 
            timestamp: "1 day ago",
            content: "Thanks for the reminder, Dr. Priya! I almost forgot about potatoes."
        },
        { 
            id: 'c2', 
            author: MOCK_USERS['user1'], 
            text: "This is so helpful. I've been looking for a clear list like this.", 
            timestamp: "1 day ago",
            content: "This is so helpful. I've been looking for a clear list like this."
        },
    ],
};

export const MOCK_POSTS: CommunityPost[] = [
  {
    id: 'post1',
    author: MOCK_USERS['user2'],
    category: 'Tips',
    isPinned: true,
    timestamp: '2 days ago',
    content: 'A friendly reminder for everyone managing their diet: monitoring potassium is just as important as sodium! Foods like bananas, potatoes, and tomatoes can be high in potassium. Opt for apples, carrots, and white rice as lower-potassium alternatives. Stay strong!',
    likes: 125,
    comments: MOCK_COMMENTS['post1'] || [],
    commentsCount: (MOCK_COMMENTS['post1'] || []).length,
    shares: 18,
  },
  {
    id: 'post2',
    author: MOCK_USERS['user1'],
    category: 'Milestones',
    isPinned: false,
    timestamp: '8 hours ago',
    content: "Just hit my hydration goal for the 30th day in a row! It was tough at first, but now it's a habit. My last eGFR reading showed a slight improvement, and I feel so much less fatigued. Small steps make a big difference! 🎉",
    attachment: {
        type: 'image',
        url: 'https://picsum.photos/seed/milestone1/600/400',
    },
    likes: 98,
    comments: [],
    commentsCount: 0,
    shares: 7,
  },
];

// --- Store Data ---
export const MOCK_MEDICINES: Medicine[] = [
  {
    id: 'med1',
    name: 'Lisinopril',
    strength: '10mg',
    manufacturer: 'AstraZeneca',
    price: 15.50,
    mrp: 18.00,
    requiresPrescription: true,
    inStock: true,
    imageUrl: 'https://picsum.photos/seed/med1/200/200'
  },
];

export const MOCK_LAB_TESTS: LabTest[] = [
  {
    id: 'test1',
    name: 'Complete Kidney Function Test (KFT)',
    includes: ['Creatinine', 'BUN', 'eGFR', 'Uric Acid'],
    price: 499,
    mrp: 1200,
    requiresFasting: true,
    homeCollection: true,
    reportTime: '24 hours'
  },
];

export const MOCK_PRODUCTS: HealthProduct[] = [
  {
    id: 'prod1',
    name: 'Digital BP Monitor',
    brand: 'Omron',
    price: 2400,
    mrp: 3000,
    rating: 4.5,
    reviewCount: 1250,
    imageUrl: 'https://picsum.photos/seed/bpmonitor/300/300',
    features: ['One-touch operation', 'Hypertension indicator', '30-memory storage']
  },
  {
    id: 'prod2',
    name: 'Accu-Chek Instant S',
    brand: 'Accu-Chek',
    price: 1200,
    mrp: 1500,
    rating: 4.7,
    reviewCount: 980,
    imageUrl: 'https://picsum.photos/seed/glucometer/300/300',
    features: ['Visual reassurance', 'Target range indicator', 'No set up required']
  },
  {
    id: 'prod3',
    name: 'Renal-Friendly Protein Powder',
    brand: 'Nepro',
    price: 900,
    mrp: 1100,
    rating: 4.3,
    reviewCount: 450,
    imageUrl: 'https://picsum.photos/seed/protein/300/300',
    features: ['Low in potassium & phosphorus', 'For dialysis patients', 'Vanilla flavor']
  },
  {
    id: 'prod4',
    name: 'Digital Weighing Scale',
    brand: 'HealthSense',
    price: 1800,
    mrp: 2200,
    rating: 4.6,
    reviewCount: 1500,
    imageUrl: 'https://picsum.photos/seed/scale/300/300',
    features: ['High precision sensor', 'Tempered glass', 'Large LCD display']
  }
];

export const MOCK_SERVICES: HealthcareService[] = [
  {
    id: 'serv1',
    name: 'Dr. Emily Carter',
    specialty: 'Nephrologist',
    experience: 15,
    rating: 4.9,
    reviewCount: 320,
    consultationFee: 1500,
    imageUrl: 'https://picsum.photos/seed/doc1/200/200',
    languages: ['English', 'Hindi']
  },
  {
    id: 'serv2',
    name: 'Anjali Sharma',
    specialty: 'Dietitian',
    experience: 8,
    rating: 4.8,
    reviewCount: 190,
    consultationFee: 800,
    imageUrl: 'https://picsum.photos/seed/doc2/200/200',
    languages: ['English', 'Hindi', 'Marathi']
  },
  {
    id: 'serv3',
    name: 'Dr. Raj Patel',
    specialty: 'Physiotherapist',
    experience: 12,
    rating: 4.7,
    reviewCount: 250,
    consultationFee: 1000,
    imageUrl: 'https://picsum.photos/seed/doc3/200/200',
    languages: ['English', 'Gujarati']
  },
  {
    id: 'serv4',
    name: 'Dr. Aisha Khan',
    specialty: 'Psychologist',
    experience: 10,
    rating: 4.9,
    reviewCount: 155,
    consultationFee: 1200,
    imageUrl: 'https://picsum.photos/seed/doc4/200/200',
    languages: ['English', 'Urdu']
  },
];

export const MOCK_TESTIMONIALS: Testimonial[] = [
  { id: 't1', author: 'Arun K.', stage: 'CKD Stage 2', rating: 5, text: 'Lab reports were easy to access, and my doctor explained everything clearly.' },
  { id: 't2', author: 'Priya S.', stage: 'CKD Stage 3', rating: 4, text: 'The dietitian consultation was incredibly helpful. I finally have a meal plan I can stick to.' },
];

export const MOCK_BUNDLES: Bundle[] = [
  { id: 'b1', title: 'Kidney Check Basic', includes: ['Creatinine', 'eGFR', 'Urine Test'], price: 799, imageUrl: 'https://picsum.photos/seed/bundle1/200/200' },
  { id: 'b2', title: 'Home Care Kit', includes: ['BP Monitor', 'Protein Test Strips'], price: 3200, imageUrl: 'https://picsum.photos/seed/bundle2/200/200' },
  { id: 'b3', title: 'CKD Nutrition Box', includes: ['Low Sodium Snacks', 'Herbal Teas'], price: 1500, imageUrl: 'https://picsum.photos/seed/bundle3/200/200' },
];
