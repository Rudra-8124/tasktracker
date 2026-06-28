import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { taskService } from '../services/taskService.js';
import toast from 'react-hot-toast';

const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    inProgress: 0,
    highPriority: 0,
    completionRate: 0,
    today: 0,
    overdue: 0,
  });
  const [loading, setLoading] = useState(true);
  
  // Track specific operations for individual cards (e.g. { taskId: 'deleting' | 'updating' })
  const [processingTasks, setProcessingTasks] = useState({});
  
  // Cache active delete timeouts
  const deleteTimeoutsRef = useRef({});

  // Synchronize filters using URL Search Parameters
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => {
    return {
      status: searchParams.get('status') || '',
      priority: searchParams.get('priority') || '',
      search: searchParams.get('search') || '',
      sortBy: searchParams.get('sortBy') || 'latest',
      dueDate: searchParams.get('dueDate') || '',
      page: parseInt(searchParams.get('page') || '1', 10),
      limit: 10,
    };
  }, [searchParams]);

  const [pagination, setPagination] = useState({
    totalResults: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10,
  });

  const [activityLogs, setActivityLogs] = useState(() => {
    const saved = localStorage.getItem('task_tracker_activity');
    return saved ? JSON.parse(saved) : [];
  });

  const logActivity = useCallback((action, taskTitle) => {
    const newLog = {
      id: Date.now().toString(),
      action,
      taskTitle,
      timestamp: new Date().toISOString(),
    };
    setActivityLogs((prev) => {
      const updated = [newLog, ...prev].slice(0, 8);
      localStorage.setItem('task_tracker_activity', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearActivityLogs = useCallback(() => {
    setActivityLogs([]);
    localStorage.removeItem('task_tracker_activity');
    toast.success('Activity logs cleared');
  }, []);

  const setFilterValue = useCallback((key, value) => {
    setSearchParams((prev) => {
      const nextParams = new URLSearchParams(prev);
      if (value) {
        nextParams.set(key, value);
      } else {
        nextParams.delete(key);
      }
      
      // Reset page back to 1 on any filter changes
      if (key !== 'page') {
        nextParams.set('page', '1');
      }
      return nextParams;
    });
  }, [setSearchParams]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const response = await taskService.getTasks(filters);
      if (response && response.success) {
        setTasks(response.data.tasks);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to load tasks from server.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await taskService.getTasks({ limit: 1000 });
      if (response && response.success) {
        const allTasks = response.data.tasks;
        const todayStr = new Date().toISOString().split('T')[0];
        const now = new Date();

        const metrics = allTasks.reduce(
          (acc, task) => {
            acc.total++;
            if (task.status === 'Pending') acc.pending++;
            if (task.status === 'In Progress') acc.inProgress++;
            if (task.status === 'Completed') acc.completed++;
            if (task.priority === 'High') acc.highPriority++;

            if (task.dueDate) {
              const taskDateStr = new Date(task.dueDate).toISOString().split('T')[0];
              if (taskDateStr === todayStr) {
                acc.today++;
              }
              const targetDate = new Date(task.dueDate);
              if (targetDate < now && task.status !== 'Completed') {
                acc.overdue++;
              }
            }
            return acc;
          },
          { total: 0, pending: 0, inProgress: 0, completed: 0, highPriority: 0, today: 0, overdue: 0 }
        );

        metrics.completionRate = metrics.total ? Math.round((metrics.completed / metrics.total) * 100) : 0;
        setStats(metrics);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, [fetchTasks, fetchStats]);

  const completionPercentage = stats.completionRate;

  // Clean up deletion timers on component unmount
  useEffect(() => {
    return () => {
      Object.values(deleteTimeoutsRef.current).forEach(({ timeoutId }) => {
        clearTimeout(timeoutId);
      });
    };
  }, []);

  // CREATE task (with retry popup on failure)
  const createTask = async (taskData) => {
    try {
      const response = await taskService.createTask(taskData);
      if (response && response.success) {
        toast.success('Task created successfully');
        logActivity('created', response.data.title);
        fetchTasks();
        fetchStats();
        return true;
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to create task';
      toast.error((t) => (
        <div className="flex items-center gap-3">
          <span>{errorMsg}</span>
          <button
            onClick={() => {
              toast.dismiss(t.id);
              createTask(taskData);
            }}
            className="text-[10px] bg-white/[0.08] hover:bg-white/[0.15] px-2 py-0.5 rounded text-white font-bold transition-all focus:outline-none"
          >
            Retry
          </button>
        </div>
      ), { id: 'create-error' });
      return false;
    }
  };

  // UPDATE task (Optimistic update on status toggles, standard with retry triggers on edits)
  const updateTask = async (id, taskData) => {
    const isStatusToggle = Object.keys(taskData).length === 1 && 'status' in taskData;
    let previousTasks = [];
    let previousStats = {};
    const targetTask = tasks.find((t) => t._id === id);

    if (isStatusToggle) {
      previousTasks = [...tasks];
      previousStats = { ...stats };

      setTasks((prev) =>
        prev.map((t) => (t._id === id ? { ...t, ...taskData } : t))
      );

      if (targetTask) {
        setStats((prev) => {
          const nextStats = { ...prev };
          if (targetTask.status === 'Pending') nextStats.pending = Math.max(0, nextStats.pending - 1);
          if (targetTask.status === 'In Progress') nextStats.inProgress = Math.max(0, nextStats.inProgress - 1);
          if (targetTask.status === 'Completed') nextStats.completed = Math.max(0, nextStats.completed - 1);

          if (taskData.status === 'Pending') nextStats.pending++;
          if (taskData.status === 'In Progress') nextStats.inProgress++;
          if (taskData.status === 'Completed') nextStats.completed++;

          // Check overdue status adjustment
          if (targetTask.dueDate) {
            const targetDate = new Date(targetTask.dueDate);
            if (targetDate < new Date()) {
              if (targetTask.status !== 'Completed' && taskData.status === 'Completed') {
                nextStats.overdue = Math.max(0, nextStats.overdue - 1);
              } else if (targetTask.status === 'Completed' && taskData.status !== 'Completed') {
                nextStats.overdue++;
              }
            }
          }

          nextStats.completionRate = nextStats.total ? Math.round((nextStats.completed / nextStats.total) * 100) : 0;
          return nextStats;
        });
      }
    } else {
      // Mark specific task card as updating
      setProcessingTasks((prev) => ({ ...prev, [id]: 'updating' }));
    }

    try {
      const response = await taskService.updateTask(id, taskData);
      if (response && response.success) {
        if (!isStatusToggle) {
          toast.success('Task updated successfully');
          logActivity('updated', response.data.title);
        } else if (targetTask) {
          logActivity(`marked as ${taskData.status.toLowerCase()}`, targetTask.title);
        }
        fetchTasks();
        fetchStats();
        return true;
      }
    } catch (error) {
      if (isStatusToggle) {
        setTasks(previousTasks);
        setStats(previousStats);
      }
      const errorMsg = error.response?.data?.message || 'Failed to update task';
      toast.error((t) => (
        <div className="flex items-center gap-3">
          <span>{errorMsg}</span>
          <button
            onClick={() => {
              toast.dismiss(t.id);
              updateTask(id, taskData);
            }}
            className="text-[10px] bg-white/[0.08] hover:bg-white/[0.15] px-2 py-0.5 rounded text-white font-bold transition-all focus:outline-none"
          >
            Retry
          </button>
        </div>
      ), { id: `update-error-${id}` });
      return false;
    } finally {
      if (!isStatusToggle) {
        setProcessingTasks((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    }
  };

  // DELETE task (Optimistic delete, delayed execution with Undo action button)
  const deleteTask = async (id) => {
    const targetTask = tasks.find((t) => t._id === id);
    if (!targetTask) return;

    const previousTasks = [...tasks];
    const previousStats = { ...stats };

    // Apply optimistic updates immediately
    setTasks((prev) => prev.filter((t) => t._id !== id));
    setStats((prev) => {
      const nextStats = { ...prev };
      nextStats.total = Math.max(0, nextStats.total - 1);
      if (targetTask.status === 'Pending') nextStats.pending = Math.max(0, nextStats.pending - 1);
      if (targetTask.status === 'In Progress') nextStats.inProgress = Math.max(0, nextStats.inProgress - 1);
      if (targetTask.status === 'Completed') nextStats.completed = Math.max(0, nextStats.completed - 1);
      if (targetTask.priority === 'High') nextStats.highPriority = Math.max(0, nextStats.highPriority - 1);
      
      const todayStr = new Date().toISOString().split('T')[0];
      if (targetTask.dueDate) {
        const taskDateStr = new Date(targetTask.dueDate).toISOString().split('T')[0];
        if (taskDateStr === todayStr) {
          nextStats.today = Math.max(0, nextStats.today - 1);
        }
        const targetDate = new Date(targetTask.dueDate);
        if (targetDate < new Date() && targetTask.status !== 'Completed') {
          nextStats.overdue = Math.max(0, nextStats.overdue - 1);
        }
      }
      nextStats.completionRate = nextStats.total ? Math.round((nextStats.completed / nextStats.total) * 100) : 0;
      return nextStats;
    });

    // Mark task state as pending database deletion
    setProcessingTasks((prev) => ({ ...prev, [id]: 'deleting' }));

    const executeBackendDelete = async () => {
      try {
        const response = await taskService.deleteTask(id);
        if (response && response.success) {
          logActivity('deleted', targetTask.title);
          fetchTasks();
          fetchStats();
        }
      } catch (error) {
        // Revert on database failure
        setTasks(previousTasks);
        setStats(previousStats);
        const errorMsg = error.response?.data?.message || 'Failed to delete task';
        toast.error((t) => (
          <div className="flex items-center gap-3">
            <span>{errorMsg}</span>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                deleteTask(id);
              }}
              className="text-[10px] bg-white/[0.08] hover:bg-white/[0.15] px-2 py-0.5 rounded text-white font-bold transition-all focus:outline-none"
            >
              Retry
            </button>
          </div>
        ), { id: `delete-error-${id}` });
      } finally {
        setProcessingTasks((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
        delete deleteTimeoutsRef.current[id];
      }
    };

    // Delay actual API query for 5 seconds to support the undo toggle
    const timeoutId = setTimeout(() => {
      executeBackendDelete();
    }, 5000);

    deleteTimeoutsRef.current[id] = {
      timeoutId,
      task: targetTask,
      previousTasks,
      previousStats,
    };

    // Show popup with custom Undo button
    toast((t) => (
      <div className="flex items-center justify-between gap-4 w-full">
        <span className="text-xs font-semibold text-slate-200">Task deleted.</span>
        <button
          onClick={() => {
            // Cancel the backend execution
            clearTimeout(timeoutId);
            delete deleteTimeoutsRef.current[id];
            
            // Revert local state back
            setTasks(previousTasks);
            setStats(previousStats);
            setProcessingTasks((prev) => {
              const next = { ...prev };
              delete next[id];
              return next;
            });
            
            toast.dismiss(t.id);
            toast.success('Deletion cancelled', { id: 'undo-success' });
          }}
          className="text-xs text-brand-400 hover:text-brand-300 font-bold hover:underline transition-all bg-transparent border-none p-0 cursor-pointer focus:outline-none"
        >
          Undo
        </button>
      </div>
    ), {
      duration: 5000,
      id: `delete-${id}`,
      style: {
        background: '#141416',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        padding: '10px 14px',
      }
    });
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        stats,
        loading,
        filters,
        pagination,
        activityLogs,
        completionPercentage,
        processingTasks,
        setFilterValue,
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
        clearActivityLogs,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
