import { format, isToday, isTomorrow, isYesterday, formatDistanceToNow } from 'date-fns';

/**
 * Format date string into a user-friendly readable relative/absolute date
 */
export const formatDueDate = (dateString) => {
  if (!dateString) return 'No due date';
  
  const date = new Date(dateString);
  
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  if (isYesterday(date)) return 'Yesterday';
  
  return format(date, 'MMM d, yyyy');
};

/**
 * Format date string to show time elapsed or time remaining relative to now
 */
export const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  return formatDistanceToNow(new Date(dateString), { addSuffix: true });
};

/**
 * Style dictionary mapping priorities to glassmorphism styles (Linear inspired)
 */
export const priorityStyleMap = {
  High: {
    bg: 'bg-rose-500/[0.06]',
    text: 'text-rose-400',
    border: 'border-rose-500/15',
    dot: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]',
  },
  Medium: {
    bg: 'bg-amber-500/[0.06]',
    text: 'text-amber-400',
    border: 'border-amber-500/15',
    dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]',
  },
  Low: {
    bg: 'bg-slate-500/[0.06]',
    text: 'text-slate-400',
    border: 'border-slate-500/15',
    dot: 'bg-slate-400 shadow-[0_0_8px_rgba(148,163,184,0.4)]',
  },
};

/**
 * Style dictionary mapping statuses to glassmorphism styles (Linear inspired)
 */
export const statusStyleMap = {
  Pending: {
    bg: 'bg-indigo-500/[0.06]',
    text: 'text-indigo-400',
    border: 'border-indigo-500/15',
  },
  'In Progress': {
    bg: 'bg-blue-500/[0.06]',
    text: 'text-blue-400',
    border: 'border-blue-500/15',
  },
  Completed: {
    bg: 'bg-emerald-500/[0.06]',
    text: 'text-emerald-400',
    border: 'border-emerald-500/15',
  },
};
