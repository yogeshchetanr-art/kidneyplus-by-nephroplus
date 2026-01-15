// utils/dateUtils.ts

/**
 * A timezone-safe function to get the date in YYYY-MM-DD format based on the user's local timezone.
 * This prevents off-by-one day errors that occur with `toISOString()`.
 * @param date The date to format. Defaults to now.
 * @returns The date string in 'YYYY-MM-DD' format.
 */
export const toLocalISOString = (date: Date = new Date()): string => {
    const off = date.getTimezoneOffset() * 60000;
    const adjustedDate = new Date(date.getTime() - off);
    return adjustedDate.toISOString().split('T')[0];
};
