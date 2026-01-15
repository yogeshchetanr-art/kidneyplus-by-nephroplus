import * as healthKitService from './healthKitService';
import * as googleFitService from './googleFitService';
import { supabase } from '../lib/supabaseClient';
import { DailyMetric, HealthKitDailySummary } from '../types';
import { toLocalISOString } from '../utils/dateUtils';
import { getPlatform } from '../utils/platform';

const toISO = (d: Date) => d.toISOString();

async function ensureSession() {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError) {
    console.error("Error getting session:", sessionError);
    throw new Error(`Could not check authentication status: ${sessionError.message}`);
  }

  if (!session) {
    throw new Error("No authenticated session found. Please sign in.");
  }
}

export async function connectAndBackfill() {
  await ensureSession();
  const platform = getPlatform();

  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 30); // Backfill last 30 days

  let metricsToUpsert: Partial<DailyMetric>[] = [];
  
  if (platform === 'ios') {
    const { granted } = await healthKitService.requestPermissions();
    if (!granted) throw new Error('Apple Health permissions were denied.');
    console.log('Permissions granted. Backfilling last 30 days from HealthKit...');
    
    // Fetch detailed data from HealthKit service
    const healthKitDays: Partial<HealthKitDailySummary>[] = await healthKitService.getDailySummary({ startISO: toISO(start), endISO: toISO(end) });
    
    // Map to the generic DailyMetric format as per user's logic
    metricsToUpsert = healthKitDays.map(day => ({
        date: day.date,
        steps: day.steps,
        distance_m: day.distance_m,
        active_kcal: day.active_kcal,
        // Logic from user prompt: Use minutes_walked if available, otherwise fallback to exercise_minutes
        active_minutes: day.minutes_walked ?? day.exercise_minutes ?? undefined, 
    }));

    await healthKitService.startBackgroundDelivery();

  } else if (platform === 'android') {
    const { granted } = await googleFitService.requestPermissions();
    if (!granted) throw new Error('Google Fit permissions were denied.');
    console.log('Permissions granted. Backfilling last 30 days from Google Fit...');
    metricsToUpsert = await googleFitService.getDailySummary({ startISO: toISO(start), endISO: toISO(end) });
    await googleFitService.startBackgroundDelivery();

  } else {
    throw new Error('Health sync is not supported on this platform.');
  }
  
  if (metricsToUpsert.length > 0) {
    await upsertDays(metricsToUpsert);
  } else {
    console.warn("Health sync returned no days, nothing to upsert.");
  }
}

export async function upsertDays(days: Partial<DailyMetric>[]) {
  await ensureSession();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError) {
    console.error('Error fetching user for upsert:', userError);
    throw new Error(`Could not retrieve user details: ${userError.message}`);
  }
  
  if (!user) {
    throw new Error('No authenticated user found for upsert.');
  }

  const metricsToUpsert = days.map(d => ({
    user_id: user.id,
    date: d.date,
    steps: d.steps ?? 0,
    distance_m: Math.round(d.distance_m ?? 0),
    active_kcal: Math.round(d.active_kcal ?? 0),
    active_minutes: Math.round(d.active_minutes ?? 0),
    hydration_ml: d.hydration_ml,
    relax_minutes: d.relax_minutes,
  }));

  const { error } = await supabase.from('metrics_daily').upsert(metricsToUpsert, {
    onConflict: 'user_id,date',
  });

  if (error) {
    console.error('Supabase upsert error:', error);
    throw new Error(`Failed to save data to the cloud: ${error.message}`);
  }
  
  console.log(`✅ Synced ${days.length} days to Supabase`);
}

export async function fetchTodayRow(): Promise<DailyMetric | null> {
  await ensureSession();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    console.warn("Cannot fetch today's row without a user.", userError);
    return null;
  }
  const today = toLocalISOString();
  const { data, error } = await supabase
    .from('metrics_daily')
    .select('*')
    .eq('user_id', user.id)
    .eq('date', today)
    .maybeSingle();

  if (error) {
    console.error("Error fetching today's row:", error);
    return null;
  }
  return data;
}

// In a real app, you would wire this to a native event listener
export function wireBackgroundListener() {
    console.log("[Health Sync] Background listener wired (mock).");
}