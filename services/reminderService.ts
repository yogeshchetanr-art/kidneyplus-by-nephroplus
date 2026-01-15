
import { HomeCard, Reminder, UserPrefs, Page } from '../types';
import * as db from './dbService';
import { HEALTH_SCORE_QUESTIONS } from '../data/healthScoreQuestions';
import { toLocalISOString } from '../utils/dateUtils';
import { generateJourneyPlan } from './journeyService';

export async function generateReminders(): Promise<{ reminders: Reminder[], home_cards: HomeCard[] }> {
    const deviceTime = new Date();
    const userPrefs = db.getUserPrefs();
    
    // Safely execute all generators
    const safeExec = async (fn: () => Promise<Reminder[]>) => {
        try { return await fn(); } catch (e) { console.warn("Reminder generator failed:", e); return []; }
    };

    const [
        customReminders,
        healthScoreReminders,
        carePlanReminders,
        exerciseReminders,
        consultReminders,
        prescriptionReminders,
        dietReminders
    ] = await Promise.all([
        safeExec(() => generateCustomReminders(deviceTime, userPrefs)),
        safeExec(() => generateHealthScoreReminders(deviceTime, userPrefs)),
        safeExec(() => generateCarePlanReminders(deviceTime, userPrefs)),
        safeExec(() => generateExerciseReminders(deviceTime, userPrefs)),
        safeExec(() => generateConsultationReminders(deviceTime, userPrefs)),
        safeExec(() => generatePrescriptionReminders(deviceTime, userPrefs)),
        safeExec(() => generateDietChartReminders(deviceTime, userPrefs))
    ]);

    const potentialReminders: Reminder[] = [
        ...customReminders,
        ...healthScoreReminders,
        ...consultReminders,
        ...prescriptionReminders,
        ...carePlanReminders,
        ...dietReminders,
        ...exerciseReminders
    ];

    const finalReminders = potentialReminders
        .sort((a, b) => {
            if (a.priority !== b.priority) return a.priority - b.priority;
            return new Date(a.schedule_time_iso).getTime() - new Date(b.schedule_time_iso).getTime();
        })
        .slice(0, 4);

    const homeCards = finalReminders
        .filter(r => {
            if (r.priority <= 0) return true;
            const scheduleTime = new Date(r.schedule_time_iso);
            const threeHoursFromNow = new Date(deviceTime.getTime() + 3 * 60 * 60 * 1000);
            return r.is_due_now || (scheduleTime > deviceTime && scheduleTime <= threeHoursFromNow);
        })
        .slice(0, 3)
        .map(formatReminderAsHomeCard);

    return { reminders: finalReminders, home_cards: homeCards };
}

function parseTime(timeStr: string) {
    if (!timeStr) return { hours: 9, minutes: 0 };
    const [h, m] = timeStr.split(':').map(Number);
    return { hours: h, minutes: m };
}

function getNextPreferredWindow(now: Date, prefs: UserPrefs): Date {
    const windows = (prefs?.preferred_windows?.length > 0) ? prefs.preferred_windows : ["09:00-11:00"];
    const todayStr = now.toISOString().split('T')[0];
    for (const window of windows) {
        const [start] = window.split('-');
        const windowStart = new Date(`${todayStr}T${start}:00`);
        if (windowStart > now) return windowStart;
    }
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    return new Date(`${tomorrow.toISOString().split('T')[0]}T${windows[0].split('-')[0]}:00`);
}

function applyDnd(preferredTime: Date, prefs: UserPrefs): Date {
    if (!prefs?.do_not_disturb?.start || !prefs?.do_not_disturb?.end) return preferredTime;
    const { hours: sH, minutes: sM } = parseTime(prefs.do_not_disturb.start);
    const { hours: eH, minutes: eM } = parseTime(prefs.do_not_disturb.end);
    const start = new Date(preferredTime); start.setHours(sH, sM, 0, 0);
    const end = new Date(preferredTime); end.setHours(eH, eM, 0, 0);
    if (start > end) { if (preferredTime > start || preferredTime < end) return getNextPreferredWindow(preferredTime, prefs); }
    else { if (preferredTime > start && preferredTime < end) return getNextPreferredWindow(preferredTime, prefs); }
    return preferredTime;
}

async function generateCustomReminders(now: Date, prefs: UserPrefs): Promise<Reminder[]> {
    const dbReminders = await db.getReminders();
    return (dbReminders || []).map(r => ({
        id: `custom-${r.id}`, type: 'custom' as any, title: r.title, body: r.body,
        schedule_time_iso: r.due_at, priority: -3, deeplink: `app://home`,
        cancel_if: `false`, expires_at_iso: new Date(new Date(r.due_at).getTime() + 48*3600000).toISOString(),
        is_due_now: new Date(r.due_at) <= now,
    })).filter(r => new Date(r.expires_at_iso) > now);
}

async function generateHealthScoreReminders(now: Date, prefs: UserPrefs): Promise<Reminder[]> {
    const answers = await db.getHealthScoreAnswers();
    if (answers.length < HEALTH_SCORE_QUESTIONS.length) {
        const st = getNextPreferredWindow(now, prefs);
        return [{ id: `hs-${toLocalISOString(now)}`, type: 'health_score', title: "Health Score", body: "Finish your assessment.", schedule_time_iso: st.toISOString(), priority: 1, deeplink: "app://healthscore", cancel_if: "done", expires_at_iso: new Date(now.getTime() + 48*3600000).toISOString(), is_due_now: st <= now }];
    }
    return [];
}

async function generateConsultationReminders(now: Date, prefs: UserPrefs): Promise<Reminder[]> {
    const appts = await db.getMyAppointments();
    const next = appts.find(a => a.status === 'booked' && new Date(a.startTime) > now);
    if (next) {
        const t24 = applyDnd(new Date(new Date(next.startTime).getTime() - 86400000), prefs);
        if (t24 > now) return [{ id: `c-${next.id}`, type: 'consultation', title: "Consultation tomorrow", body: "Review your notes.", schedule_time_iso: t24.toISOString(), priority: 2, deeplink: "app://consultation", cancel_if: "none", expires_at_iso: next.startTime, is_due_now: t24 <= now }];
    }
    return [];
}

async function generatePrescriptionReminders(now: Date, prefs: UserPrefs): Promise<Reminder[]> {
    const pres = await db.getOcrPrescriptions();
    const future = pres.flatMap(p => p.json.encounters.map(e => ({ id: p.id, date: e.encounter_date }))).filter(x => x.date && new Date(x.date) > now).sort((a,b) => new Date(a.date!).getTime() - new Date(b.date!).getTime());
    if (future[0]) {
        const t24 = applyDnd(new Date(new Date(future[0].date!).getTime() - 86400000), prefs);
        if (t24 > now) return [{ id: `p-${future[0].id}`, type: 'prescription', title: "Meds starting tomorrow", body: "Review directions.", schedule_time_iso: t24.toISOString(), priority: 3, deeplink: "app://prescriptions", cancel_if: "none", expires_at_iso: future[0].date!, is_due_now: t24 <= now }];
    }
    return [];
}

async function generateCarePlanReminders(now: Date, prefs: UserPrefs): Promise<Reminder[]> {
    const info = await db.getPersonalInfo();
    if (!info?.ckdStage || !info?.programDuration || !info?.onboardingDate) return [];
    const plan = generateJourneyPlan(info.ckdStage, info.programDuration);
    const prog = await db.getJourneyProgress();
    const start = new Date(info.onboardingDate);
    return plan.filter(t => prog[t.id] !== 'Completed').map(t => {
        const due = new Date(start.getTime() + t.day * 86400000);
        const t24 = applyDnd(new Date(due.getTime() - 86400000), prefs);
        return { t, due, t24 };
    }).filter(x => x.t24 > now).slice(0, 1).map(x => ({ id: `cp-${x.t.id}`, type: 'care_plan', title: `Tomorrow: ${x.t.title}`, body: "Scheduled task.", schedule_time_iso: x.t24.toISOString(), priority: 4, deeplink: "app://journey", cancel_if: "none", expires_at_iso: x.due.toISOString(), is_due_now: x.t24 <= now }));
}

async function generateDietChartReminders(now: Date, prefs: UserPrefs): Promise<Reminder[]> {
    const meta = db.getDietChartMeta();
    if (meta.valid_until) {
        const v = new Date(meta.valid_until);
        const t24 = new Date(v.getTime() - 86400000);
        if (now >= t24 && now < v) {
            const st = getNextPreferredWindow(now, prefs);
            return [{ id: `diet-ref`, type: 'diet_chart', title: "Refresh diet plan", body: "Expiring soon.", schedule_time_iso: st.toISOString(), priority: 5, deeplink: "app://diet", cancel_if: "none", expires_at_iso: v.toISOString(), is_due_now: st <= now }];
        }
    }
    return [];
}

async function generateExerciseReminders(now: Date, prefs: UserPrefs): Promise<Reminder[]> {
    const today = toLocalISOString(now);
    const m = await db.getDailyMetrics(today, today);
    if ((m[0]?.active_minutes || 0) < 30) {
        const st = getNextPreferredWindow(now, prefs);
        return [{ id: `ex-${today}`, type: 'exercise', title: "Daily Exercise", body: "Aim for 30 mins.", schedule_time_iso: st.toISOString(), priority: 6, deeplink: "app://fitness", cancel_if: "done", expires_at_iso: new Date(st.getTime() + 7200000).toISOString(), is_due_now: st <= now }];
    }
    return [];
}

function formatReminderAsHomeCard(r: Reminder): HomeCard {
    return { type: 'reminder', title: r.title, subtitle: r.body, cta_label: "Open", deeplink: r.deeplink, reminder_id: r.id, iconType: r.type };
}
