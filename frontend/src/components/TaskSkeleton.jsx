const TaskSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[1, 2, 3, 4].map((idx) => (
        <div 
          key={idx} 
          className="bg-dark-805/45 backdrop-blur-xl border border-white/[0.04] rounded-2xl p-5 shadow-sm space-y-4 animate-pulse"
        >
          {/* Header row */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 w-3/4">
              <div className="w-4.5 h-4.5 rounded-full bg-white/[0.03] flex-shrink-0" />
              <div className="h-3.5 bg-white/[0.03] rounded-md w-full" />
            </div>
            <div className="w-10 h-5 bg-white/[0.02] rounded-md" />
          </div>

          {/* Description blocks */}
          <div className="space-y-2 pl-7.5">
            <div className="h-3 bg-white/[0.02] rounded-md w-full" />
            <div className="h-3 bg-white/[0.02] rounded-md w-5/6" />
          </div>

          {/* Divider */}
          <div className="border-t border-white/[0.04] pt-4 flex justify-between items-center pl-7.5">
            <div className="flex gap-2">
              <div className="w-14 h-4 rounded-full bg-white/[0.02]" />
              <div className="w-14 h-4 rounded-full bg-white/[0.02]" />
            </div>
            <div className="w-16 h-3 bg-white/[0.02] rounded" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskSkeleton;
