import { DailyMetric } from '../types';
import { toLocalISOString } from '../utils/dateUtils';

const GOOGLE_FIT_CONNECTED_KEY = 'googleFitConnected';

/**
 * Checks if the app is running on an Android device.
 */
export const isAndroid = (): boolean => {
    return /android/i.test(navigator.userAgent);
};

/**
 * Simulates requesting Google Fit permissions from the user.
 */
export const requestPermissions = async (): Promise<{ granted: boolean }> => {
  console.log('[Google Fit MOCK] Simulating permission request...');
  const granted = window.confirm(
    "Allow 'CKD Prevention App' to read your activity data from Google Fit? This includes steps, distance, and active minutes."
  );

  if (granted) {
    localStorage.setItem(GOOGLE_FIT_CONNECTED_KEY, 'true');
    console.log('[Google Fit MOCK] Permissions granted.');
  } else {
    console.log('[Google Fit MOCK] Permissions denied.');
    localStorage.removeItem(GOOGLE_FIT_CONNECTED_KEY);
  }
  return { granted };
};

/**
 * Checks if the user has previously granted Google Fit permissions.
 */
export const isConnected = (): boolean => {
  return localStorage.getItem(GOOGLE_FIT_CONNECTED_KEY) === 'true';
};

/**
 * Simulates disconnecting from Google Fit.
 */
export const disconnect = async (): Promise<void> => {
  console.log('[Google Fit MOCK] Disconnecting...');
  localStorage.removeItem(GOOGLE_FIT_CONNECTED_KEY);
};

/**
 * Simulates fetching aggregated daily activity data from Google Fit.
 */
export const getDailySummary = async ({ startISO, endISO }: { startISO: string, endISO: string }): Promise<Partial<DailyMetric>[]> => {
  console.log(`[Google Fit MOCK] Fetching daily summary from ${startISO} to ${endISO}`);
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate query delay

  if (!isConnected()) {
    console.log('[Google Fit MOCK] Not connected, returning empty array.');
    return [];
  }

  const startDate = new Date(startISO);
  const endDate = new Date(endISO);
  const results: Partial<DailyMetric>[] = [];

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

    // Generate consistent "random" data based on the date
    const steps = 3500 + Math.floor(Math.cos(daySeed / 4) * 3000) + (daySeed % 800);
    const distance_m = Math.round(steps * 0.762);
    const active_kcal = Math.round(steps / 25);
    const active_minutes = 15 + Math.floor((steps / 10000) * 50) + (daySeed % 20);
    
    const metric: Partial<DailyMetric> = {
      date: toLocalISOString(currentDate),
      steps: Math.max(1000, steps), // Ensure a minimum
      distance_m,
      active_kcal,
      active_minutes,
    };
    
    results.push(metric);
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  console.log(`[Google Fit MOCK] Generated and returning ${results.length} days of consistent mock data.`, results);
  return results;
};

/**
 * Simulates starting background data collection for Google Fit.
 */
export const startBackgroundDelivery = async (): Promise<void> => {
    if (!isConnected()) return;
    console.log('[Google Fit MOCK] Simulating start of background delivery.');
};
