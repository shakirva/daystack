import { format, isToday, parseISO, differenceInDays, startOfWeek, eachDayOfInterval, endOfWeek } from 'date-fns';

export const todayStr = () => format(new Date(), 'yyyy-MM-dd');

export const formatDate = (date: Date | string) =>
  format(typeof date === 'string' ? parseISO(date) : date, 'MMM d, yyyy');

export const greetingByHour = (name: string): string => {
  const h = new Date().getHours();
  const part = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
  return `Good ${part}, ${name} 👋`;
};

export const dayLabel = () =>
  format(new Date(), 'EEEE, d MMMM yyyy');

export const daysUntil = (dateStr: string) =>
  differenceInDays(parseISO(dateStr), new Date());

export const weekDays = () => {
  const now = new Date();
  return eachDayOfInterval({ start: startOfWeek(now), end: endOfWeek(now) });
};

export { isToday, format, parseISO };
