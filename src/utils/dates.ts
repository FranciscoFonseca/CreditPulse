/**
 * Returns an ISO date (YYYY-MM-DD) offset from today, so mock data
 * always looks current (e.g. "next payment in 12 days").
 */
export const daysFromNow = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};
