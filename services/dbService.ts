
import { supabase } from '../lib/supabaseClient';
import {
    PersonalInfo, Vitals, SymptomLog, LabTestRow,
    DietaryAssessmentData, PhysicalActivenessAssessmentData, PhysiotherapyAssessmentData,
    Answer, CommunityPost, Comment, OcrResult, Appointment, Doctor, ConsultationSlot,
    DailyMetric, LearningProgress, PatientProfile, UserPrefs, Reminder, DoctorViewSlot,
    JourneyEventStatus, WeeklyPlan, DietChartMeta, EGFRLog, UACRLog, UrineProteinLog, UrineProteinValue,
    LearningModule, EducationContent, LabTests, LabReportEncounter, PatientWithTeam, Professional,
    JourneyEvent, Caps, Targets
} from '../types';
import { toLocalISOString } from '../utils/dateUtils';

// --- Global Error & Session Management ---

const CACHE_KEY_VITALS = 'cached_vitals';
const CACHE_KEY_PERSONAL_INFO = 'cached_personal_info';
const CACHE_KEY_SYMPTOMS = 'cached_symptom_logs';
const CACHE_KEY_LAB_HISTORY = 'cached_lab_history';
const CACHE_KEY_LAB_TRENDS = 'cached_lab_trends';
const CACHE_KEY_COMMUNITY_POSTS = 'cached_community_posts';
const CACHE_KEY_ALL_PATIENTS = 'cached_all_patients_nurse'; 
const CACHE_KEY_DOCTOR_PATIENTS = 'cached_doctor_patients'; 
const CACHE_KEY_PATIENTS_WITH_TEAM = 'cached_patients_with_team'; 
const CACHE_KEY_FITNESS = 'cached_fitness_metrics';
const CACHE_KEY_DIET_PLAN = 'cached_diet_plan';
const CACHE_KEY_JOURNEY_PROGRESS = 'cached_journey_progress';
const CACHE_KEY_MY_APPOINTMENTS = 'cached_my_appointments';
const CACHE_KEY_ASSIGNED_DOCTOR = 'cached_assigned_doctor';

let currentSessionUserId: string | null = null;
let userIdPromise: Promise<string | null> | null = null;

const handleSupabaseError = (error: any, context: string) => {
    // Log the full error for developers
    console.error(`DB Error [${context}]:`, error);
    
    // Extract a user-friendly string
    const msg = error?.message || error?.details || (typeof error === 'string' ? error : 'Network request failed');
    throw new Error(`${context}: ${msg}`);
};

export const setSessionUserId = (id: string | null) => {
    currentSessionUserId = id;
    userIdPromise = id ? Promise.resolve(id) : null;
};

const getUserId = async (): Promise<string> => {
    if (currentSessionUserId) return currentSessionUserId;
    if (userIdPromise) return (await userIdPromise) || '';

    userIdPromise = (async () => {
        try {
            const { data, error } = await supabase.auth.getSession();
            if (error) return null;
            const id = data.session?.user.id || null;
            currentSessionUserId = id;
            return id;
        } catch {
            return null;
        }
    })();

    return (await userIdPromise) || '';
};

export const clearAllData = () => {
    localStorage.clear();
    currentSessionUserId = null;
    userIdPromise = null;
};

// --- Caching Helpers ---

export const getCachedData = <T>(key: string): T | null => {
    try {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : null;
    } catch { return null; }
};

const setCachedData = (key: string, data: any) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) { console.warn("Cache write failed", e); }
};

export const getCachedAssignedDoctor = () => getCachedData<Doctor>(CACHE_KEY_ASSIGNED_DOCTOR);
export const getCachedPersonalInfo = () => getCachedData<PersonalInfo>(CACHE_KEY_PERSONAL_INFO);
export const getCachedVitals = () => getCachedData<Vitals>(CACHE_KEY_VITALS);
export const getCachedSymptomLogs = () => getCachedData<SymptomLog[]>(CACHE_KEY_SYMPTOMS);
export const getCachedLabHistory = () => getCachedData<LabTestRow[]>(CACHE_KEY_LAB_HISTORY);
export const getCachedLabTrends = () => getCachedData<LabTests>(CACHE_KEY_LAB_TRENDS);
export const getCachedCommunityPosts = () => getCachedData<CommunityPost[]>(CACHE_KEY_COMMUNITY_POSTS);
export const getCachedAllPatients = () => getCachedData<PatientProfile[]>(CACHE_KEY_ALL_PATIENTS);
export const getCachedDoctorPatients = () => getCachedData<PatientProfile[]>(CACHE_KEY_DOCTOR_PATIENTS);
export const getCachedPatientsWithTeam = () => getCachedData<PatientWithTeam[]>(CACHE_KEY_PATIENTS_WITH_TEAM);
export const getCachedDietPlan = () => getCachedData<any>(CACHE_KEY_DIET_PLAN);
export const getCachedJourneyProgress = () => getCachedData<Record<string, JourneyEventStatus>>(CACHE_KEY_JOURNEY_PROGRESS);
export const getCachedMyAppointments = () => getCachedData<Appointment[]>(CACHE_KEY_MY_APPOINTMENTS);

// --- Vitals ---

const fetchVitalsFromDB = async (userId: string): Promise<Vitals> => {
    try {
        const { data: bp, error: bpError } = await supabase.from('vitals_bp').select('*').eq('user_id', userId).order('timestamp', { ascending: false });
        const { data: weight, error: wError } = await supabase.from('vitals_weight').select('*').eq('user_id', userId).order('timestamp', { ascending: false });
        const { data: glucose, error: gError } = await supabase.from('vitals_glucose').select('*').eq('user_id', userId).order('timestamp', { ascending: false });

        return {
            bp: bp || [],
            weight: weight || [],
            glucose: glucose || []
        };
    } catch (e) {
        return { bp: [], weight: [], glucose: [] };
    }
};

export const getVitals = async (): Promise<Vitals> => {
    const userId = await getUserId();
    if (!userId) return { bp: [], weight: [], glucose: [] };

    const cached = getCachedVitals();
    fetchVitalsFromDB(userId).then(freshData => setCachedData(CACHE_KEY_VITALS, freshData)).catch(() => {});

    return cached || await fetchVitalsFromDB(userId);
};

export const addVitalLog = async (type: 'bp' | 'weight' | 'glucose', log: any) => {
    const userId = await getUserId();
    if (!userId) return;
    const table = `vitals_${type}`;
    const entry = { ...log, user_id: userId };
    const { error } = await supabase.from(table).insert(entry);
    if (error) handleSupabaseError(error, `addVitalLog-${type}`);
};

export const deleteVitalLog = async (type: 'bp' | 'weight' | 'glucose', timestamp: string) => {
    const userId = await getUserId();
    if (!userId) return;
    const { error } = await supabase.from(`vitals_${type}`).delete().eq('user_id', userId).eq('timestamp', timestamp);
    if (error) handleSupabaseError(error, `deleteVitalLog-${type}`);
};

// --- Assessments ---

const getUserAssessment = async (type: string): Promise<any> => {
    try {
        const userId = await getUserId();
        if (!userId) return {};
        const { data, error } = await supabase.from('user_assessments').select('data').eq('user_id', userId).eq('type', type).maybeSingle();
        if (error) throw error;
        return data?.data || {};
    } catch (e) {
        console.warn(`Assessment ${type} fetch failed:`, e);
        return {};
    }
};

export const saveAssessment = async (type: string, data: any) => {
    const userId = await getUserId();
    if (!userId) return;
    const { error } = await supabase.from('user_assessments').upsert({
        user_id: userId,
        type: type,
        data: data,
        updated_at: new Date().toISOString()
    }, { onConflict: 'user_id, type' });
    if (error) handleSupabaseError(error, `saveAssessment-${type}`);
};

export const getDietaryAssessment = () => getUserAssessment('dietary');
export const getPhysicalActivenessAssessment = () => getUserAssessment('physical');
export const getPhysiotherapyAssessment = () => getUserAssessment('physio');

// --- Profile ---

export const getPersonalInfo = async (): Promise<PersonalInfo | null> => {
    try {
        const userId = await getUserId();
        if (!userId) return null;
        const { data, error } = await supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle();
        if (error) throw error;
        if (data) {
            const info: PersonalInfo = {
                fullName: data.full_name,
                email: data.email || '',
                phone: data.phone || '',
                location: data.location,
                dob: data.dob,
                gender: data.gender,
                ckdStage: data.ckd_stage,
                onboardingDate: data.onboarding_date,
                programDuration: data.program_duration,
                avatarUrl: data.avatar_url
            };
            setCachedData(CACHE_KEY_PERSONAL_INFO, info);
            return info;
        }
        return null;
    } catch (e) {
        console.warn("getPersonalInfo fetch failed, using cache.");
        return getCachedPersonalInfo();
    }
};

export const savePersonalInfo = async (info: PersonalInfo) => {
    const userId = await getUserId();
    if (!userId) throw new Error("Not authenticated");
    const updates = {
        full_name: info.fullName,
        phone: info.phone,
        location: info.location,
        dob: info.dob,
        gender: info.gender,
        ckd_stage: info.ckdStage,
        onboarding_date: info.onboardingDate,
        program_duration: info.programDuration,
        avatar_url: info.avatarUrl,
        updated_at: new Date().toISOString(),
    };
    const { error } = await supabase.from('profiles').update(updates).eq('user_id', userId);
    if (error) handleSupabaseError(error, 'savePersonalInfo');
    setCachedData(CACHE_KEY_PERSONAL_INFO, info);
};

export const uploadProfilePicture = async (file: File): Promise<string | null> => {
    const userId = await getUserId();
    if (!userId) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file, { upsert: true });
    if (uploadError) handleSupabaseError(uploadError, 'uploadProfilePicture');
    const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
    return data.publicUrl;
};

export const getOnboardingDate = (): string | null => localStorage.getItem('onboarding_date') || new Date().toISOString();
export const getProgramDuration = (): 6 | 12 | null => {
    const stored = localStorage.getItem('program_duration');
    return stored ? parseInt(stored) as 6 | 12 : null;
};

// --- Journey ---

export const getJourneyProgress = async (): Promise<Record<string, JourneyEventStatus>> => {
    try {
        const userId = await getUserId();
        if (!userId) return {};
        const { data, error } = await supabase.from('journey_progress').select('event_id, status').eq('user_id', userId);
        if (error) throw error;
        const progress: Record<string, JourneyEventStatus> = {};
        data?.forEach((row: any) => { progress[row.event_id] = row.status; });
        setCachedData(CACHE_KEY_JOURNEY_PROGRESS, progress);
        return progress;
    } catch {
        return getCachedJourneyProgress() || {};
    }
};

export const getLogsForDateRange = async (userId: string, start: string, end: string) => {
    const { data: bp } = await supabase.from('vitals_bp').select('*').eq('user_id', userId).gte('timestamp', start).lte('timestamp', end);
    const { data: glucose } = await supabase.from('vitals_glucose').select('*').eq('user_id', userId).gte('timestamp', start).lte('timestamp', end);
    const { data: appointments } = await supabase.from('appointments').select('*').eq('patient_id', userId).gte('start_time', start).lte('start_time', end);
    return {
        bp: bp || [],
        glucose: glucose || [],
        appointments: (appointments || []).map((a: any) => ({ id: a.id, startTime: a.start_time, status: a.status }))
    };
};

// --- Diet ---

export const getLatestDietPlan = async (patientId?: string): Promise<{ plan_data: { plan: WeeklyPlan, caps: Caps, targets: Targets }, created_at: string } | null> => {
    try {
        const userId = patientId || await getUserId();
        if (!userId) return null;
        const { data, error } = await supabase.from('diet_plans').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle();
        if (error) throw error;
        if (data) {
            const plan = { plan_data: data.plan_data, created_at: data.created_at };
            if (!patientId) setCachedData(CACHE_KEY_DIET_PLAN, plan);
            return plan;
        }
        return null;
    } catch {
        return patientId ? null : getCachedDietPlan();
    }
};

export const saveDietPlan = async (planPayload: { plan: WeeklyPlan, caps: Caps, targets: Targets }) => {
    const userId = await getUserId();
    if (!userId) return;
    const { error } = await supabase.from('diet_plans').insert({ user_id: userId, plan_data: planPayload, created_at: new Date().toISOString() });
    if (error) handleSupabaseError(error, 'saveDietPlan');
};

export const deleteDietPlan = async () => {
    const userId = await getUserId();
    if (!userId) return;
    await supabase.from('diet_plans').delete().eq('user_id', userId);
    localStorage.removeItem(CACHE_KEY_DIET_PLAN);
};

export const saveDietChartMeta = (meta: DietChartMeta) => localStorage.setItem('diet_chart_meta', JSON.stringify(meta));
export const getDietChartMeta = (): DietChartMeta => {
    try { return JSON.parse(localStorage.getItem('diet_chart_meta') || '{}'); } catch { return { generated_at: null, valid_until: null }; }
};

// --- Fitness ---

export const getDailyMetrics = async (start: string, end: string, patientId?: string): Promise<DailyMetric[]> => {
    try {
        const userId = patientId || await getUserId();
        if (!userId) return [];
        const { data, error } = await supabase.from('metrics_daily').select('*').eq('user_id', userId).gte('date', start).lte('date', end);
        if (error) throw error;
        if (!patientId) setCachedData(CACHE_KEY_FITNESS, data || []);
        return data || [];
    } catch (e) {
        console.warn("getDailyMetrics fetch failed:", e);
        return patientId ? [] : (getCachedData<DailyMetric[]>(CACHE_KEY_FITNESS) || []);
    }
};

export const addFitnessLog = async (field: string, value: number, date: string) => {
    const userId = await getUserId();
    if (!userId) return;
    const { data: existing } = await supabase.from('metrics_daily').select('id').eq('user_id', userId).eq('date', date).maybeSingle();
    const { error } = existing 
        ? await supabase.from('metrics_daily').update({ [field]: value }).eq('id', existing.id)
        : await supabase.from('metrics_daily').insert({ user_id: userId, date, [field]: value });
    if (error) handleSupabaseError(error, 'addFitnessLog');
};

export const logMeditation = async (date: string, seconds: number) => {
    const userId = await getUserId();
    if (!userId) return;
    const { data: existing } = await supabase.from('metrics_daily').select('id, relax_seconds, relax_minutes').eq('user_id', userId).eq('date', date).maybeSingle();
    const newSeconds = (existing?.relax_seconds || 0) + seconds;
    const newMinutes = (existing?.relax_minutes || 0) + Math.ceil(seconds / 60);
    const { error } = existing
        ? await supabase.from('metrics_daily').update({ relax_seconds: newSeconds, relax_minutes: newMinutes }).eq('id', existing.id)
        : await supabase.from('metrics_daily').insert({ user_id: userId, date, relax_seconds: newSeconds, relax_minutes: newMinutes });
    if (error) handleSupabaseError(error, 'logMeditation');
};

// --- Education ---

export const getLearningProgress = async (): Promise<LearningProgress> => {
    try {
        const userId = await getUserId();
        if (!userId) throw new Error("No user");
        const { data, error } = await supabase.from('learning_progress').select('*').eq('user_id', userId).maybeSingle();
        if (error) throw error;
        if (data) return data;
        const init = { user_id: userId, progress_date: toLocalISOString(), daily_reels_watched: 0, streak_count: 0, last_completed_date: null, unlocked_milestones: [] };
        await supabase.from('learning_progress').insert(init);
        return init;
    } catch {
        return { user_id: '', progress_date: '', daily_reels_watched: 0, streak_count: 0, last_completed_date: null, unlocked_milestones: [] };
    }
};

export const incrementReelCount = async (): Promise<{ progress: LearningProgress, milestoneHit: number }> => {
    const userId = await getUserId();
    if (!userId) throw new Error("No user");
    let progress = await getLearningProgress();
    const today = toLocalISOString();
    if (progress.progress_date !== today) {
        progress.daily_reels_watched = 0;
        progress.progress_date = today;
    }
    progress.daily_reels_watched += 1;
    let milestoneHit = 0;
    if (progress.daily_reels_watched === 3) {
        progress.streak_count += 1;
        progress.last_completed_date = today;
        if (progress.streak_count % 7 === 0) milestoneHit = progress.streak_count;
    }
    await supabase.from('learning_progress').upsert(progress);
    return { progress, milestoneHit };
};

export const getEducationContent = async (category: string): Promise<EducationContent[]> => {
    const { data } = await supabase.from('education_content').select('*').eq('bucket', category);
    return data || [];
};

// --- Symptoms ---

export const getSymptomLogs = async (patientId?: string): Promise<SymptomLog[]> => {
    try {
        const userId = patientId || await getUserId();
        if (!userId) return [];
        const { data, error } = await supabase.from('symptoms_daily').select('*').eq('user_id', userId).order('date', { ascending: false });
        if (error) throw error;
        const result = (data || []).map((row: any) => ({
            id: row.id, user_id: row.user_id, date: row.date,
            swelling: row.swelling || 0, fatigue: row.fatigue || 0,
            shortnessOfBreath: row.shortness_of_breath || 0,
            nausea: row.nausea || 0, lossOfAppetite: row.loss_of_appetite || 0
        }));
        if (!patientId) setCachedData(CACHE_KEY_SYMPTOMS, result);
        return result;
    } catch {
        return patientId ? [] : (getCachedSymptomLogs() || []);
    }
};

export const saveSymptomLog = async (log: Partial<SymptomLog>) => {
    const userId = await getUserId();
    if (!userId) return;
    const { error } = await supabase.from('symptoms_daily').upsert({
        user_id: userId, date: log.date, swelling: log.swelling, fatigue: log.fatigue,
        shortness_of_breath: log.shortnessOfBreath, nausea: log.nausea, loss_of_appetite: log.lossOfAppetite
    }, { onConflict: 'user_id, date' });
    if (error) handleSupabaseError(error, 'saveSymptomLog');
};

// --- Lab Reports ---

export const getLabHistory = async (patientId?: string): Promise<LabTestRow[]> => {
    try {
        const userId = patientId || await getUserId();
        if (!userId) return [];
        const { data, error } = await supabase.from('lab_reports').select('*').eq('user_id', userId).order('test_date', { ascending: false });
        if (error) throw error;
        const result = (data || []).map((d: any) => ({
            id: d.id, date: d.test_date, testName: d.test_name, value: String(d.test_value ?? ''),
            unit: d.unit, range: d.reference_range, flag: d.flag, remarks: d.remarks,
            source: d.source, fileName: d.file_name, reportId: d.id
        }));
        if (!patientId) setCachedData(CACHE_KEY_LAB_HISTORY, result);
        return result;
    } catch {
        return patientId ? [] : (getCachedLabHistory() || []);
    }
};

export const getLabReportFile = async (id: string) => {
    const { data } = await supabase.from('lab_reports').select('file_url').eq('id', id).single();
    return data?.file_url;
};

export const getLabTrends = async (patientId?: string): Promise<LabTests> => {
    const history = await getLabHistory(patientId);
    const egfr = history.filter(h => h.testName.includes('eGFR')).map(h => ({ value: parseFloat(h.value), timestamp: h.date })).filter(i => !isNaN(i.value));
    const uacr = history.filter(h => h.testName.toLowerCase().includes('uacr')).map(h => ({ value: parseFloat(h.value), timestamp: h.date })).filter(i => !isNaN(i.value));
    const urineProtein = history.filter(h => h.testName.toLowerCase().includes('urine protein')).map(h => ({ value: h.value as UrineProteinValue, timestamp: h.date }));
    return { egfr, uacr, urineProtein };
};

export const saveLabReportData = async (encounter: any) => {
    const userId = await getUserId();
    if (!userId) return;
    const rows = (encounter.panels || []).flatMap((p: any) => (p.tests || []).map((t: any) => ({
        user_id: userId, lab_name: encounter.lab_name, encounter_date: encounter.encounter_date,
        test_date: encounter.encounter_date, file_name: encounter.fileName, file_url: encounter.fileUrl,
        file_type: encounter.fileType, source: 'Upload', test_name: t.test_name,
        test_value: t.raw_value, unit: t.raw_unit, reference_range: t.reference_range, flag: t.flag
    })));
    if (rows.length) await supabase.from('lab_reports').insert(rows);
};

export const deleteLabReport = async (id: string) => await supabase.from('lab_reports').delete().eq('id', id);
export const addManualLabLog = async (test: string, val: any, ts: string) => {
    const userId = await getUserId();
    if (userId) await supabase.from('lab_reports').insert({ user_id: userId, test_name: test, test_value: String(val), source: 'Manual', test_date: ts, encounter_date: ts });
};

// --- Health Score ---

export const getHealthScoreAnswers = async (): Promise<Answer[]> => {
    try {
        const userId = await getUserId();
        if (!userId) return [];
        const { data } = await supabase.from('health_score_answers').select('question_id, value').eq('user_id', userId);
        return (data || []).map((row: any) => ({ questionId: row.question_id, value: row.value }));
    } catch { return []; }
};

export const saveHealthScoreAnswers = async (answers: Answer[]) => {
    const userId = await getUserId();
    if (!userId) return;
    const rows = answers.map(a => ({ user_id: userId, question_id: a.questionId, value: a.value }));
    await supabase.from('health_score_answers').upsert(rows, { onConflict: 'user_id, question_id' });
};

export const saveHealthScore = async (score: number) => {
    const userId = await getUserId();
    if (userId) await supabase.from('profiles').update({ health_score: score }).eq('user_id', userId);
};

// --- Prescriptions ---

export const getPrescriptionHistory = async (patientId?: string): Promise<OcrResult[]> => {
    try {
        const userId = patientId || await getUserId();
        if (!userId) return [];
        const { data, error } = await supabase.from('prescriptions').select('*').eq('user_id', userId).order('encounter_date', { ascending: false });
        if (error) throw error;
        return (data || []).map((row: any) => ({
            id: row.id, fileName: row.file_name, fileUrl: '', table: '',
            json: row.data || { encounters: [] }, createdAt: row.created_at
        }));
    } catch { return []; }
};

export const getPrescriptionFile = async (id: string) => {
    const { data } = await supabase.from('prescriptions').select('file_url').eq('id', id).single();
    return data?.file_url;
};

export const savePrescriptionData = async (data: OcrResult) => {
    const userId = await getUserId();
    if (!userId) return;
    const enc = data.json?.encounters?.[0];
    await supabase.from('prescriptions').insert({
        user_id: userId, file_name: data.fileName, file_url: data.fileUrl, data: data.json,
        encounter_date: enc?.encounter_date, doctor_name: enc?.doctor_name, hospital_name: enc?.facility_name
    });
};

export const deletePrescription = async (id: string) => await supabase.from('prescriptions').delete().eq('id', id);

// --- Community ---

export const getCommunityPosts = async (): Promise<CommunityPost[]> => {
    try {
        const { data, error } = await supabase.from('community_posts_view').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        const result = (data || []).map((row: any) => ({
            id: row.id, author: { id: row.user_id, name: row.author_name || 'User', avatarUrl: row.author_avatar_url || '', isVerified: ['doctor', 'nurse'].includes(row.author_role), badges: [row.author_role || 'Member'] },
            category: row.category, isPinned: row.is_pinned, timestamp: new Date(row.created_at).toLocaleDateString(),
            content: row.content, attachment: row.attachment_url ? { type: row.attachment_type, url: row.attachment_url } : undefined,
            likes: row.likes_count || 0, commentsCount: row.comments_count || 0, comments: [], shares: 0
        }));
        setCachedData(CACHE_KEY_COMMUNITY_POSTS, result);
        return result;
    } catch { return getCachedCommunityPosts() || []; }
};

export const getPostComments = async (postId: string): Promise<Comment[]> => {
    const { data } = await supabase.from('community_comments').select('*, profiles(full_name, avatar_url)').eq('post_id', postId).order('created_at');
    return (data || []).map((row: any) => ({
        id: row.id, author: { id: row.user_id, name: row.profiles?.full_name, avatarUrl: row.profiles?.avatar_url, isVerified: false, badges: [] },
        text: row.content, timestamp: new Date(row.created_at).toLocaleDateString(), content: row.content
    }));
};

export const addComment = async (postId: string, text: string) => {
    const userId = await getUserId();
    if (userId) await supabase.from('community_comments').insert({ post_id: postId, user_id: userId, content: text });
};

export const createPost = async (content: string, category: string, file?: any) => {
    const userId = await getUserId();
    if (userId) await supabase.from('community_post').insert({ user_id: userId, content, category, attachment_url: file?.data, attachment_type: file?.type });
};

export const deletePost = async (postId: string) => await supabase.from('community_post').delete().eq('id', postId);
export const getUserLikes = async (): Promise<Set<string>> => {
    const userId = await getUserId();
    if (!userId) return new Set();
    const { data } = await supabase.from('community_likes').select('post_id').eq('user_id', userId);
    return new Set(data?.map((d: any) => d.post_id) || []);
};

export const toggleLike = async (postId: string) => {
    const userId = await getUserId();
    if (!userId) return;
    const { data } = await supabase.from('community_likes').select('*').eq('user_id', userId).eq('post_id', postId).maybeSingle();
    if (data) await supabase.from('community_likes').delete().eq('id', data.id);
    else await supabase.from('community_likes').insert({ user_id: userId, post_id: postId });
};

// --- Consultations ---

export const getAssignedDoctor = async (): Promise<Doctor | null> => {
    try {
        const userId = await getUserId();
        if (!userId) return null;
        const { data: assignment } = await supabase.from('patient_assignments').select('professional_id').eq('patient_id', userId).eq('role', 'doctor').maybeSingle();
        const doctorId = assignment?.professional_id;
        if (!doctorId) return null;
        const { data: prof, error } = await supabase.from('profiles').select('*').eq('user_id', doctorId).single();
        if (error) throw error;
        const doctor = { id: prof.user_id, fullName: prof.full_name, specialty: 'Nephrologist', experienceYears: 10, languages: ['English'], photoUrl: prof.avatar_url || '', timezone: 'UTC', isActive: true, email: prof.email || '' };
        setCachedData(CACHE_KEY_ASSIGNED_DOCTOR, doctor);
        return doctor;
    } catch { return getCachedAssignedDoctor(); }
};

export const getDoctorSlots = async (doctorId: string): Promise<ConsultationSlot[]> => {
    const { data } = await supabase.from('doctor_slots').select('*').eq('doctor_id', doctorId).gt('start_time', new Date().toISOString());
    return (data || []).map((s: any) => ({ id: s.id, doctorId: s.doctor_id, startTime: s.start_time, endTime: s.end_time, isBooked: s.is_booked }));
};

export const bookAppointment = async (slotId: string, doctorId: string): Promise<Appointment> => {
    const userId = await getUserId();
    if (!userId) throw new Error("Login required");
    await supabase.from('doctor_slots').update({ is_booked: true }).eq('id', slotId);
    const { data, error } = await supabase.from('appointments').insert({ patient_id: userId, doctor_id: doctorId, slot_id: slotId, start_time: new Date().toISOString(), status: 'booked' }).select().single();
    if (error) throw error;
    return { id: data.id, patientUserId: data.patient_id, doctorId: data.doctor_id, slotId: data.slot_id, startTime: data.start_time, endTime: data.end_time, status: data.status, meetLink: '', calendarEventId: '', createdAt: data.created_at };
};

export const getMyAppointments = async (): Promise<Appointment[]> => {
    try {
        const userId = await getUserId();
        if (!userId) return [];
        const { data, error } = await supabase.from('appointments').select('*').eq('patient_id', userId);
        if (error) throw error;
        const res = (data || []).map((a: any) => ({ id: a.id, patientUserId: a.patient_id, doctorId: a.doctor_id, slotId: a.slot_id, startTime: a.start_time, endTime: a.end_time, status: a.status, meetLink: a.meet_link, calendarEventId: '', createdAt: a.created_at }));
        setCachedData(CACHE_KEY_MY_APPOINTMENTS, res);
        return res;
    } catch { return getCachedMyAppointments() || []; }
};

export const cancelBooking = async (id: string) => {
    const { data } = await supabase.from('appointments').select('slot_id').eq('id', id).single();
    if (data) {
        await supabase.from('appointments').update({ status: 'canceled' }).eq('id', id);
        await supabase.from('doctor_slots').update({ is_booked: false }).eq('id', data.slot_id);
        return true;
    }
    return false;
};

// --- Reminders ---

export const getUserPrefs = (): UserPrefs => {
    const def = { do_not_disturb: { start: "22:00", end: "07:00" }, preferred_windows: ["09:00-11:00"] };
    try { return { ...def, ...JSON.parse(localStorage.getItem('user_prefs') || '{}') }; } catch { return def; }
};

export const getReminders = async () => {
    try {
        const userId = await getUserId();
        if (!userId) return [];
        const { data } = await supabase.from('reminders').select('*').eq('user_id', userId);
        return data || [];
    } catch { return []; }
};

export const sendReminder = async (uid: string, title: string, body: string, due: string, sev: string) => {
    const cid = await getUserId();
    await supabase.from('reminders').insert({ user_id: uid, created_by: cid, title, body, due_at: due, severity: sev });
};

// --- Doctor/Nurse ---

export const getMySlots = async () => {
    const uid = await getUserId();
    const { data } = await supabase.from('doctor_slots').select('*').eq('doctor_id', uid);
    return (data || []).map((s: any) => ({ id: s.id, doctorId: s.doctor_id, startTime: s.start_time, endTime: s.end_time, isBooked: s.is_booked }));
};

export const addDoctorSlot = async (s: string, e: string) => {
    const uid = await getUserId();
    await supabase.from('doctor_slots').insert({ doctor_id: uid, start_time: s, end_time: e });
};

export const deleteDoctorSlot = async (id: string) => await supabase.from('doctor_slots').delete().eq('id', id);
export const getAllPatients = async () => {
    try {
        const { data } = await supabase.from('profiles').select('*').eq('role', 'user');
        return (data || []) as PatientProfile[];
    } catch { return []; }
};
export const getDoctorPatients = async (id: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('assigned_doctor_id', id);
    return (data || []) as PatientProfile[];
};
export const getAllPatientsWithTeam = async (): Promise<PatientWithTeam[]> => {
    const patients = await getAllPatients();
    return patients.map(p => ({ ...p, assignments: {} }));
};
export const assignProfessional = async (pid: string, profId: string, role: string) => {
    await supabase.from('patient_assignments').upsert({ patient_id: pid, professional_id: profId, role });
};
export const searchProfessionals = async (role: string, q: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('role', role).ilike('full_name', `%${q}%`);
    return data || [];
};
export const getPatientProfile = async (id: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('user_id', id).single();
    return data;
};
export const getPatientVitals = fetchVitalsFromDB;
export const getPatientSymptoms = getSymptomLogs;
export const getCareTeamDetails = async (p: any) => {
    const { data } = await supabase.from('patient_assignments').select('role, profiles!professional_id(full_name)').eq('patient_id', p.user_id);
    return (data || []).map((r: any) => ({ role: r.role, full_name: r.profiles?.full_name }));
};
export const updateCareTeamMember = async (pid: string, profId: string | null, role: string) => {
    if (profId) await assignProfessional(pid, profId, role);
    else await supabase.from('patient_assignments').delete().eq('patient_id', pid).eq('role', role);
};
export const getPatientJourneyProgress = async (id: string) => {
    const { data } = await supabase.from('journey_progress').select('event_id, status').eq('user_id', id);
    const res: any = {};
    data?.forEach((r: any) => res[r.event_id] = r.status);
    return res;
};
export const updatePatientJourneyStatus = async (id: string, eid: string, s: any) => {
    await supabase.from('journey_progress').upsert({ user_id: id, event_id: eid, status: s });
};
export const getOcrPrescriptions = getPrescriptionHistory;
export const getAllPatientAppointments = async () => {
    const { data } = await supabase.from('appointments').select('*, profiles!patient_id(full_name), doctor:profiles!doctor_id(full_name)');
    return (data || []).map((a: any) => ({ id: a.id, startTime: a.start_time, patientName: a.profiles?.full_name, doctorName: a.doctor?.full_name, status: a.status }));
};
export const getDoctorAppointments = async () => {
    const uid = await getUserId();
    const { data } = await supabase.from('appointments').select('*, profiles!patient_id(full_name)').eq('doctor_id', uid);
    return (data || []).map((a: any) => ({ id: a.id, startTime: a.start_time, patientName: a.profiles?.full_name, status: a.status }));
};
