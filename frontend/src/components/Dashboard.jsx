import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { useTasks } from '../context/TaskContext.jsx';
import StatsCards from './StatsCards.jsx';
import TaskCard from './TaskCard.jsx';
import TaskSkeleton from './TaskSkeleton.jsx';
import EmptyState from './EmptyState.jsx';

const TaskModal = lazy(() => import('./TaskModal.jsx'));
const DeleteModal = lazy(() => import('./DeleteModal.jsx'));
import { 
  Plus, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  SlidersHorizontal,
  X,
  History,
  Trash,
  Keyboard,
  CheckCircle2,
  Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = ({ onMenuClick }) => {
  const {
    tasks,
    loading,
    filters,
    pagination,
    stats,
    activityLogs,
    completionPercentage,
    setFilterValue,
    createTask,
    updateTask,
    deleteTask,
    clearActivityLogs,
  } = useTasks();

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [searchInput, setSearchInput] = useState(filters.search);
  const searchInputRef = useRef(null);
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);

  const handleAddTaskClick = useCallback(() => {
    setActiveTask(null);
    setIsTaskModalOpen(true);
  }, []);

  const handleEditTaskClick = useCallback((task) => {
    setActiveTask(task);
    setIsTaskModalOpen(true);
  }, []);

  const handleDeleteTaskClick = useCallback((taskId) => {
    setDeleteTargetId(taskId);
    setIsDeleteModalOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (deleteTargetId) {
      await deleteTask(deleteTargetId);
      setDeleteTargetId(null);
    }
  }, [deleteTargetId, deleteTask]);

  const handleFormSubmit = useCallback(async (payload) => {
    if (activeTask) {
      return await updateTask(activeTask._id, payload);
    } else {
      return await createTask(payload);
    }
  }, [activeTask, createTask, updateTask]);

  // Monitor Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement.tagName;
      const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || document.activeElement.isContentEditable;

      if (e.key === 'Escape') {
        setIsTaskModalOpen(false);
        setIsDeleteModalOpen(false);
        setIsShortcutsHelpOpen(false);
        setActiveTask(null);
      }

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        if (searchInputRef.current) {
          searchInputRef.current.focus();
        }
      }

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        handleAddTaskClick();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleAddTaskClick]);

  const handleSearchSubmit = useCallback((e) => {
    e.preventDefault();
    setFilterValue('search', searchInput);
  }, [searchInput, setFilterValue]);

  const handleClearSearch = useCallback(() => {
    setSearchInput('');
    setFilterValue('search', '');
  }, [setFilterValue]);

  const handleCloseTaskModal = useCallback(() => {
    setIsTaskModalOpen(false);
    setActiveTask(null);
  }, []);

  const handleCloseDeleteModal = useCallback(() => {
    setIsDeleteModalOpen(false);
    setDeleteTargetId(null);
  }, []);

  const totalStatsCount = stats.pending + stats.inProgress + stats.completed;
  const chartData = [
    { 
      label: 'Pending', 
      value: stats.pending, 
      percent: totalStatsCount ? (stats.pending / totalStatsCount) * 100 : 0,
      color: 'bg-indigo-500 shadow-glow-blue' 
    },
    { 
      label: 'In Progress', 
      value: stats.inProgress, 
      percent: totalStatsCount ? (stats.inProgress / totalStatsCount) * 100 : 0,
      color: 'bg-blue-500 shadow-glow-blue' 
    },
    { 
      label: 'Completed', 
      value: stats.completed, 
      percent: totalStatsCount ? (stats.completed / totalStatsCount) * 100 : 0,
      color: 'bg-emerald-500 shadow-glow-emerald' 
    },
  ];

  return (
    <div className="min-h-screen bg-transparent text-slate-200 lg:pl-64 flex flex-col w-full">
      
      {/* Header */}
      <header className="h-14 px-6 md:px-8 border-b border-white/[0.05] bg-dark-950/40 backdrop-blur-md flex items-center justify-between sticky top-0 z-20 transition-all">
        <div className="flex items-center gap-3">
          {/* Hamburger menu for smaller screens */}
          <button
            onClick={onMenuClick}
            className="lg:hidden p-1.5 rounded-xl border border-white/[0.05] bg-white/[0.02] text-slate-400 hover:text-white transition-all focus:outline-none"
          >
            <Menu size={16} />
          </button>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-450">
            <span className="text-slate-500 font-medium">Workspace</span>
            <span className="text-slate-600 font-light">/</span>
            <span className="text-slate-200">Tasks</span>
            <button 
              onClick={() => setIsShortcutsHelpOpen(true)}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/[0.04] transition-all ml-1.5 focus:outline-none"
              title="Show Keyboard Shortcuts"
            >
              <Keyboard size={13} />
            </button>
          </div>
        </div>

        <button
          onClick={handleAddTaskClick}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-brand-500 hover:bg-brand-650 active:scale-[0.98] text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-brand-500/20 focus:outline-none"
        >
          <Plus size={14} className="stroke-[2.5]" />
          <span>New Task</span>
        </button>
      </header>

      {/* Main Layout Split */}
      <div className="flex-1 flex flex-col xl:flex-row p-6 md:p-8 max-w-[1400px] w-full mx-auto gap-8">
        
        {/* Left Side: Main Board */}
        <div className="flex-1 space-y-8 min-w-0">
          
          <StatsCards />

          {/* Filters Row */}
          <div className="bg-dark-805/45 backdrop-blur-xl border border-white/[0.04] rounded-2xl p-4.5 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* Search */}
              <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md w-full">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search tasks..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full text-xs pl-10 pr-10 py-2.5 rounded-xl border border-white/[0.06] bg-dark-950/20 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all"
                />
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
                  <Search size={14} />
                </div>
                {searchInput && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
                  >
                    <X size={14} />
                  </button>
                )}
              </form>

              {/* Filters list dropdowns */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  <SlidersHorizontal size={12} />
                  <span>Filters</span>
                </div>

                <select
                  value={filters.status}
                  onChange={(e) => setFilterValue('status', e.target.value)}
                  className="text-[11px] font-semibold px-2.5 py-1.5 rounded-xl border border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] text-slate-300 focus:outline-none focus:border-brand-500 cursor-pointer"
                >
                  <option value="" className="bg-dark-900">All Statuses</option>
                  <option value="Pending" className="bg-dark-900">Pending</option>
                  <option value="In Progress" className="bg-dark-900">In Progress</option>
                  <option value="Completed" className="bg-dark-900">Completed</option>
                </select>

                <select
                  value={filters.priority}
                  onChange={(e) => setFilterValue('priority', e.target.value)}
                  className="text-[11px] font-semibold px-2.5 py-1.5 rounded-xl border border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] text-slate-300 focus:outline-none focus:border-brand-500 cursor-pointer"
                >
                  <option value="" className="bg-dark-900">All Priorities</option>
                  <option value="Low" className="bg-dark-900">Low</option>
                  <option value="Medium" className="bg-dark-900">Medium</option>
                  <option value="High" className="bg-dark-900">High</option>
                </select>

                <select
                  value={filters.dueDate}
                  onChange={(e) => setFilterValue('dueDate', e.target.value)}
                  className="text-[11px] font-semibold px-2.5 py-1.5 rounded-xl border border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] text-slate-300 focus:outline-none focus:border-brand-500 cursor-pointer"
                >
                  <option value="" className="bg-dark-900">All Due Dates</option>
                  <option value="today" className="bg-dark-900">Due Today</option>
                  <option value="week" className="bg-dark-900">Due This Week</option>
                  <option value="overdue" className="bg-dark-900">Overdue</option>
                </select>

                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilterValue('sortBy', e.target.value)}
                  className="text-[11px] font-semibold px-2.5 py-1.5 rounded-xl border border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] text-slate-300 focus:outline-none focus:border-brand-500 cursor-pointer"
                >
                  <option value="latest" className="bg-dark-900">Newest First</option>
                  <option value="oldest" className="bg-dark-900">Oldest First</option>
                  <option value="priority" className="bg-dark-900">Priority</option>
                  <option value="dueDate" className="bg-dark-900">Due Date</option>
                  <option value="alphabetical" className="bg-dark-900">Alphabetical</option>
                </select>
              </div>
            </div>
          </div>

          {/* Cards List Grid */}
          <div>
            {loading ? (
              <TaskSkeleton />
            ) : tasks.length === 0 ? (
              <EmptyState onAddTask={handleAddTaskClick} />
            ) : (
              <div className="space-y-6">
                <motion.div 
                  layout
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <AnimatePresence mode="popLayout">
                    {tasks.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        onEdit={handleEditTaskClick}
                        onDelete={handleDeleteTaskClick}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>

                {/* Pagination Controls */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between border-t border-white/[0.04] pt-6">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Showing {(pagination.currentPage - 1) * pagination.limit + 1} - {Math.min(pagination.currentPage * pagination.limit, pagination.totalResults)} of {pagination.totalResults} tasks
                    </p>
                    
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setFilterValue('page', pagination.currentPage - 1)}
                        disabled={pagination.currentPage === 1}
                        className="p-2 rounded-xl border border-white/[0.05] text-slate-400 hover:bg-white/[0.03] disabled:opacity-30 disabled:hover:bg-transparent active:scale-[0.97] transition-all focus:outline-none"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      
                      <span className="text-[11px] font-bold text-slate-300 px-3">
                        Page {pagination.currentPage} of {pagination.totalPages}
                      </span>

                      <button
                        onClick={() => setFilterValue('page', pagination.currentPage + 1)}
                        disabled={pagination.currentPage === pagination.totalPages}
                        className="p-2 rounded-xl border border-white/[0.05] text-slate-400 hover:bg-white/[0.03] disabled:opacity-30 disabled:hover:bg-transparent active:scale-[0.97] transition-all focus:outline-none"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Insights Analytics Sidebar */}
        <div className="w-full xl:w-[320px] space-y-6 flex-shrink-0">
          
          {/* Progress Card */}
          <div className="bg-dark-805/45 backdrop-blur-xl border border-white/[0.04] rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h4 className="text-xs font-bold text-slate-200 tracking-tight flex items-center gap-2 uppercase">
                <CheckCircle2 size={14} className="text-emerald-400" />
                <span>Task Progress</span>
              </h4>
              <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Overall task completion percentage.</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>Completed Tasks</span>
                <span className="text-slate-200">{completionPercentage}%</span>
              </div>
              <div className="w-full bg-white/[0.02] border border-white/[0.03] h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="bg-emerald-500 h-full rounded-full shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPercentage}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>

          {/* SVG Animated Chart Card */}
          <div className="bg-dark-805/45 backdrop-blur-xl border border-white/[0.04] rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h4 className="text-xs font-bold text-slate-200 tracking-tight uppercase">
                Performance Insights
              </h4>
              <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Tasks density by tracking status.</p>
            </div>

            <div className="flex items-end justify-around h-32 bg-white/[0.01] p-4 rounded-xl border border-white/[0.03]">
              {chartData.map((bar, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="text-[9px] font-bold text-slate-500">
                    {bar.value}
                  </div>
                  <div className="w-8 bg-white/[0.02] rounded-t-md relative h-20 overflow-hidden border border-white/[0.02]">
                    <motion.div
                      className={`absolute bottom-0 w-full rounded-t-md ${bar.color}`}
                      initial={{ height: 0 }}
                      animate={{ height: `${bar.percent}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                  </div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity Feed Card */}
          <div className="bg-dark-805/45 backdrop-blur-xl border border-white/[0.04] rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-200 tracking-tight flex items-center gap-2 uppercase">
                  <History size={14} className="text-brand-400" />
                  <span>Recent Activity</span>
                </h4>
                <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Log of active updates.</p>
              </div>

              {activityLogs.length > 0 && (
                <button
                  onClick={clearActivityLogs}
                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all focus:outline-none"
                  title="Clear activity log"
                >
                  <Trash size={13} />
                </button>
              )}
            </div>

            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {activityLogs.length === 0 ? (
                <p className="text-[10px] text-slate-500 italic text-center py-4 font-semibold">
                  No activity recorded yet
                </p>
              ) : (
                <AnimatePresence initial={false}>
                  {activityLogs.map((log) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, x: 5 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-[11px] p-2.5 rounded-xl bg-white/[0.01] hover:bg-white/[0.02] border border-white/[0.03] leading-snug text-slate-400"
                    >
                      <p className="text-slate-350">
                        You <span className="font-semibold text-slate-200">{log.action}</span> "{log.taskTitle}"
                      </p>
                      <span className="text-[9px] text-slate-600 font-bold block mt-1">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating action button */}
      <button
        onClick={handleAddTaskClick}
        className="fixed bottom-6 right-6 z-40 p-4 bg-brand-500 hover:bg-brand-600 text-white rounded-full shadow-lg shadow-brand-500/25 active:scale-95 transition-all hover:rotate-90 duration-200 border border-brand-400/20 focus:outline-none"
        title="Add new task (N)"
      >
        <Plus size={22} className="stroke-[2.5]" />
      </button>

      {/* Keyboard Shortcuts Dialog */}
      <AnimatePresence>
        {isShortcutsHelpOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsShortcutsHelpOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="bg-dark-900 border border-white/[0.06] max-w-sm w-full rounded-2xl p-6 shadow-2xl z-10 relative"
            >
              <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2 mb-4 border-b pb-2 border-white/[0.05] uppercase tracking-wider">
                <Keyboard size={16} className="text-brand-400" />
                <span>Keyboard Shortcuts</span>
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500 uppercase tracking-wider text-[10px]">Create New Task</span>
                  <kbd className="px-2 py-0.5 rounded bg-white/[0.04] text-slate-300 border border-white/[0.05] font-sans text-[10px] font-bold">N</kbd>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500 uppercase tracking-wider text-[10px]">Focus Search Bar</span>
                  <kbd className="px-2 py-0.5 rounded bg-white/[0.04] text-slate-300 border border-white/[0.05] font-sans text-[10px] font-bold">/</kbd>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500 uppercase tracking-wider text-[10px]">Close Open Modal</span>
                  <kbd className="px-2 py-0.5 rounded bg-white/[0.04] text-slate-300 border border-white/[0.05] font-sans text-[10px] font-bold">Esc</kbd>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setIsShortcutsHelpOpen(false)}
                  className="px-4 py-1.5 bg-white/[0.03] hover:bg-white/[0.06] text-slate-300 hover:text-white text-xs font-bold rounded-xl active:scale-[0.98] transition-all focus:outline-none"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Suspense fallback={null}>
        <TaskModal
          isOpen={isTaskModalOpen}
          onClose={handleCloseTaskModal}
          onSubmit={handleFormSubmit}
          task={activeTask}
        />

        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={handleCloseDeleteModal}
          onConfirm={handleConfirmDelete}
        />
      </Suspense>
    </div>
  );
};

export default Dashboard;
