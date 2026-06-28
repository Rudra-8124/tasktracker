import { Inbox, Plus } from 'lucide-react';

const EmptyState = ({ onAddTask }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-12 bg-dark-805/30 backdrop-blur-xl border border-dashed border-white/[0.08] rounded-3xl min-h-[350px] shadow-sm">
      {/* Icon Wrapper */}
      <div className="w-14 h-14 rounded-2xl bg-white/[0.02] text-slate-500 flex items-center justify-center mb-5 border border-white/[0.04] shadow-[0_8px_30px_rgb(0,0,0,0.2)]">
        <Inbox size={24} className="stroke-[1.8]" />
      </div>

      {/* Headings */}
      <h3 className="text-sm font-bold text-slate-200 tracking-tight">
        No tasks found
      </h3>
      <p className="text-xs text-slate-500 max-w-sm mt-2 leading-relaxed font-medium">
        Get started by creating your first task, or adjust your current filter criteria to find existing tasks.
      </p>

      {/* Action CTA */}
      <button
        onClick={onAddTask}
        className="mt-6 inline-flex items-center gap-2 px-4.5 py-2.5 bg-brand-500 hover:bg-brand-600 active:scale-[0.98] text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-brand-500/20 focus:outline-none"
      >
        <Plus size={14} className="stroke-[2.5]" />
        <span>Create a task</span>
      </button>
    </div>
  );
};

export default EmptyState;
