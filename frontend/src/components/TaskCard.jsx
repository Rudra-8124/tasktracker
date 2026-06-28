import { memo } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Edit3, 
  Trash2, 
  CheckCircle,
  Circle,
  Clock,
  Loader2
} from 'lucide-react';
import { formatDueDate, formatRelativeTime, priorityStyleMap, statusStyleMap } from '../utils/helpers.js';
import { useTasks } from '../context/TaskContext.jsx';

const TaskCard = ({ task, onEdit, onDelete }) => {
  const { updateTask, processingTasks } = useTasks();
  const priorityStyle = priorityStyleMap[task.priority] || priorityStyleMap.Medium;
  const statusStyle = statusStyleMap[task.status] || statusStyleMap.Pending;
  const isCompleted = task.status === 'Completed';
  const isInProgress = task.status === 'In Progress';

  const isProcessing = !!processingTasks[task._id];
  const isDeleting = processingTasks[task._id] === 'deleting';

  // Toggle completion status
  const handleToggleComplete = async () => {
    if (isProcessing) return;
    const nextStatus = isCompleted ? 'Pending' : 'Completed';
    await updateTask(task._id, { status: nextStatus });
  };

  // Determine progress metrics based on status
  const progressPercent = isCompleted ? 100 : isInProgress ? 50 : 0;
  const progressBarColor = isCompleted 
    ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' 
    : isInProgress 
      ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.3)]' 
      : 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.3)]';

  // Notion/Linear style left-border indicator strips based on priority
  const borderLeftColor = task.priority === 'High' 
    ? 'border-l-rose-500/80 shadow-[inset_4px_0_0_rgba(244,63,94,0.08)]' 
    : task.priority === 'Medium' 
      ? 'border-l-amber-500/80 shadow-[inset_4px_0_0_rgba(245,158,11,0.08)]' 
      : 'border-l-slate-650/40 shadow-[inset_4px_0_0_rgba(148,163,184,0.03)]';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={!isProcessing ? { y: -2, transition: { duration: 0.15 } } : {}}
      className={`bg-dark-805/45 backdrop-blur-xl border border-l-[3px] ${borderLeftColor} ${
        isCompleted 
          ? 'border-white/[0.02] opacity-55' 
          : 'border-white/[0.04] hover:border-white/[0.08] hover:bg-dark-850/50 shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] hover:shadow-brand-500/5'
      } rounded-xl p-4.5 transition-all duration-200 relative group flex flex-col justify-between min-h-[165px] ${
        isProcessing ? 'pointer-events-none opacity-45 select-none' : ''
      }`}
    >
      {/* Loading Overlay spinner */}
      {isProcessing && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-dark-900/10 backdrop-blur-[1px] rounded-xl">
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-450">
            <Loader2 className="animate-spin text-brand-500" size={13} />
            <span>{isDeleting ? 'Deleting...' : 'Saving...'}</span>
          </div>
        </div>
      )}

      {/* Main content body */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {/* Checkbox trigger button */}
            <button
              onClick={handleToggleComplete}
              disabled={isProcessing}
              className={`mt-0.5 flex-shrink-0 transition-all duration-150 focus:outline-none ${
                isCompleted 
                  ? 'text-emerald-500 hover:scale-105' 
                  : 'text-slate-500 hover:text-brand-400 hover:scale-105'
              }`}
            >
              {isCompleted ? (
                <CheckCircle size={17} className="fill-emerald-500/10" />
              ) : (
                <Circle size={17} className="stroke-[1.8]" />
              )}
            </button>
            
            <div className="min-w-0 flex-1">
              <h5 className={`font-semibold text-[13px] tracking-tight leading-snug break-words ${
                isCompleted 
                  ? 'line-through text-slate-500 font-medium' 
                  : 'text-slate-100 group-hover:text-white'
              }`}>
                {task.title}
              </h5>
              
              {/* Relative Time Timestamp label */}
              <div className="flex items-center gap-1 text-[9px] font-bold text-slate-550 mt-1 uppercase tracking-wide">
                <Clock size={10} />
                <span>
                  Updated {formatRelativeTime(task.updatedAt || task.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons (only visible on hover on desktop) */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex-shrink-0">
            <button
              onClick={() => onEdit(task)}
              disabled={isProcessing}
              className="p-1.5 rounded-lg text-slate-500 hover:text-brand-400 hover:bg-white/[0.04] active:scale-[0.97] transition-all focus:outline-none"
              title="Edit Task"
            >
              <Edit3 size={12} />
            </button>
            <button
              onClick={() => onDelete(task._id)}
              disabled={isProcessing}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 active:scale-[0.97] transition-all focus:outline-none"
              title="Delete Task"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>

        {/* Task description */}
        {task.description && (
          <p className={`text-[12px] text-slate-400 mt-2.5 line-clamp-2 leading-relaxed break-words pl-7.5 ${
            isCompleted ? 'text-slate-550' : ''
          }`}>
            {task.description}
          </p>
        )}
      </div>

      {/* Progress Telemetry Indicator */}
      <div className="mt-4 pl-7.5 flex items-center gap-3">
        <div className="flex-1 bg-white/[0.02] border border-white/[0.03] h-1.5 rounded-full overflow-hidden">
          <motion.div 
            className={`h-full rounded-full ${progressBarColor}`}
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest min-w-[28px] text-right">
          {progressPercent}%
        </span>
      </div>

      {/* Footer labels */}
      <div className="mt-4 pt-3 border-t border-white/[0.04] flex flex-wrap items-center justify-between gap-3 pl-7.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Priority tag */}
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold rounded-lg border ${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border}`}>
            <span className={`w-1 h-1 rounded-full ${priorityStyle.dot}`} />
            {task.priority}
          </span>

          {/* Status tag */}
          <span className={`inline-flex items-center px-2 py-0.5 text-[9px] font-bold rounded-lg border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
            {task.status}
          </span>
        </div>

        {/* Due Date Indicator */}
        <div className="flex items-center gap-1 text-[9px] font-semibold text-slate-500">
          <Calendar size={11} className="stroke-[1.8]" />
          <span>{formatDueDate(task.dueDate)}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default memo(TaskCard);
