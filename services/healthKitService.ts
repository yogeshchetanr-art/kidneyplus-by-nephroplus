import { HealthKitDailySummary } from '../types';
import { toLocalISOString } from '../utils/dateUtils';

const HEALTHKIT_CONNECTED_KEY = 'healthKitConnected';

// --- Public API ---

/**
 * Simulates requesting HealthKit permissions from the user.
 */
export const requestPermissions = async (): Promise<{ granted: boolean }> => {
  console.log('[HealthKit MOCK] Simulating permission request...');
  const granted = window.confirm(
    "Allow 'CKD Prevention App' to read your activity data from Apple Health? This includes steps, distance, and exercise time."
  );

  if (granted) {
    localStorage.setItem(HEALTHKIT_CONNECTED_KEY, 'true');
    console.log('[HealthKit MOCK] Permissions granted.');
  } else {
    console.log('[HealthKit MOCK] Permissions denied.');
    localStorage.removeItem(HEALTHKIT_CONNECTED_KEY);
  }
  return { granted };
};

/**
 * Checks if the user has previously granted HealthKit permissions.
 */
export const isConnected = (): boolean => {
  return localStorage.getItem(HEALTHKIT_CONNECTED_KEY) === 'true';
};

/**
 * Simulates disconnecting from HealthKit.
 */
export const disconnect = async (): Promise<void> => {
  console.log('[HealthKit MOCK] Disconnecting...');
  localStorage.removeItem(HEALTHKIT_CONNECTED_KEY);
};

/**
 * Simulates fetching aggregated daily activity data from HealthKit for a given date range.
 * This function now uses a deterministic algorithm to generate consistent mock data
 * with a more detailed structure as specified by the user.
 */
export const getDailySummary = async ({ startISO, endISO }: { startISO: string, endISO: string }): Promise<Partial<HealthKitDailySummary>[]> => {
  console.log(`[HealthKit MOCK] Fetching daily summary from ${startISO} to ${endISO}`);
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate query delay

  if (!isConnected()) {
    console.log('[HealthKit MOCK] Not connected, returning empty array.');
    return [];
  }

  const startDate = new Date(startISO);
  const endDate = new Date(endISO);
  const results: Partial<HealthKitDailySummary>[] = [];

  // Use a deterministic loop to generate consistent data
  let currentDate = new Date(startDate.toISOString().split('T')[0]);
  const finalDate = new Date(endDate.toISOString().split('T')[0]);
  
  // Helper to get day of the year for a consistent seed
  const getDayOfYear = (date: Date) => {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  };

  while (currentDate <= finalDate) {
    const daySeed = getDayOfYear(currentDate);
    
    // Generate consistent "random" data based on the date to simulate HealthKit data
    const steps = 4000 + Math.floor(Math.sin(daySeed / 3.5) * 3500) + (daySeed % 1000);
    const distance_m = Math.round(steps * 0.762);
    const active_kcal = Math.round(steps / 22);
    
    // As per user spec, simulate exercise_minutes and a component of it as minutes_walked
    const exercise_minutes = 20 + Math.floor((steps / 10000) * 60) + (daySeed % 15);
    const minutes_walked = Math.floor(exercise_minutes * (0.6 + (Math.sin(daySeed) * 0.2))); // walking is a variable portion of total exercise
    
    const metric: Partial<HealthKitDailySummary> = {
      date: toLocalISOString(currentDate),
      steps: Math.max(1500, steps), // Ensure a minimum
      distance_m,
      active_kcal,
      exercise_minutes,
      minutes_walked,
    };
    
    results.push(metric);
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  console.log(`[HealthKit MOCK] Generated and returning ${results.length} days of consistent mock data.`, results);
  return results;
};


/**
 * Simulates starting the background delivery observer.
 */
export const startBackgroundDelivery = async (): Promise<void> => {
    if (!isConnected()) return;
    console.log('[HealthKit MOCK] Simulating start of background delivery.');
};

/**
 * A utility to check if the app is running on an iOS device (for UI purposes).
 */
export const isIOS = (): boolean => {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
};