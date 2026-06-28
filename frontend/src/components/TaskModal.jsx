import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, AlertCircle } from 'lucide-react';

const formSchema = z.object({
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(80, 'Title cannot exceed 80 characters')
    .transform((val) => val.trim()),
  description: z.string()
    .max(500, 'Description cannot exceed 500 characters')
    .transform((val) => val.trim())
    .optional()
    .or(z.literal('')),
  status: z.enum(['Pending', 'In Progress', 'Completed']),
  priority: z.enum(['Low', 'Medium', 'High']),
  dueDate: z.string()
    .optional()
    .or(z.literal(''))
    .refine((val) => {
      if (!val) return true;
      
      // Perform time-zone-independent comparison using UTC midnight boundaries
      const targetDate = new Date(val);
      targetDate.setUTCHours(0, 0, 0, 0);
      
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      
      return targetDate >= today;
    }, {
      message: 'Due date cannot be in the past',
    }),
});

const TaskModal = ({ isOpen, onClose, onSubmit, task }) => {
  const isEdit = !!task;
  const todayStr = new Date().toISOString().split('T')[0];
  
  const modalRef = useRef(null);
  const triggerElementRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(formSchema),
    mode: 'onChange', // Enable live validation on keystroke
    defaultValues: {
      title: '',
      description: '',
      status: 'Pending',
      priority: 'Medium',
      dueDate: '',
    },
  });

  // Watch field values for character counts
  const titleValue = watch('title') || '';
  const descriptionValue = watch('description') || '';

  useEffect(() => {
    if (task) {
      const formattedDate = task.dueDate 
        ? new Date(task.dueDate).toISOString().split('T')[0] 
        : '';
        
      reset({
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        dueDate: formattedDate,
      });
    } else {
      reset({
        title: '',
        description: '',
        status: 'Pending',
        priority: 'Medium',
        dueDate: '',
      });
    }
  }, [task, reset, isOpen]);

  // Keep track of the triggering button focus and restore it on close
  useEffect(() => {
    if (isOpen) {
      triggerElementRef.current = document.activeElement;
    } else {
      if (triggerElementRef.current) {
        triggerElementRef.current.focus();
      }
    }
  }, [isOpen]);

  // Keyboard shortcut listener: ESC closes modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Focus trap: keep keyboard tabs navigation inside modal container
  useEffect(() => {
    const handleFocusTrap = (e) => {
      if (e.key !== 'Tab' || !modalRef.current) return;

      const focusableElements = modalRef.current.querySelectorAll(
        'a[href], area[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex="0"]'
      );
      if (focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleFocusTrap);
    }
    return () => window.removeEventListener('keydown', handleFocusTrap);
  }, [isOpen]);

  const onFormSubmit = async (data) => {
    const payload = {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : null,
      description: data.description || null,
    };
    
    const success = await onSubmit(payload);
    if (success) {
      reset();
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            aria-describedby="modal-description"
            initial={{ scale: 0.96, y: 10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 10, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 250 }}
            className="bg-dark-900 border border-white/[0.06] w-full max-w-lg rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-10 overflow-hidden relative"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/[0.05]">
              <div>
                <h3 id="modal-title" className="text-sm font-bold text-slate-100 tracking-tight">
                  {isEdit ? 'Edit Task' : 'Create Task'}
                </h3>
                <p id="modal-description" className="text-[10px] text-slate-500 font-medium mt-0.5">
                  Press <kbd className="bg-white/[0.04] px-1 py-0.5 rounded border border-white/[0.05] font-sans">Esc</kbd> to close.
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close dialog"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-all focus:outline-none"
              >
                <X size={15} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onFormSubmit)} className="p-6 space-y-4 text-left">
              {/* Title input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Title
                  </label>
                  <span className={`text-[9px] font-bold ${titleValue.length > 80 ? 'text-rose-500' : 'text-slate-650'}`}>
                    {titleValue.length}/80
                  </span>
                </div>
                <input
                  type="text"
                  autoFocus // Autofocus first field
                  placeholder="Task title (e.g. Redesign Landing Page)"
                  {...register('title')}
                  className={`w-full text-xs px-4 py-2.5 rounded-xl border bg-dark-950/40 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all ${
                    errors.title ? 'border-rose-500/40 focus:ring-rose-500/5 focus:border-rose-500' : 'border-white/[0.06]'
                  }`}
                />
                {errors.title ? (
                  <p className="text-[10px] font-bold text-rose-500 mt-1 pl-1 flex items-center gap-1">
                    <AlertCircle size={10} />
                    <span>{errors.title.message}</span>
                  </p>
                ) : (
                  <p className="text-[9px] text-slate-550 pl-1 font-semibold">
                    Give your task a clear, descriptive title between 3 and 80 characters.
                  </p>
                )}
              </div>

              {/* Description textarea */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Description
                  </label>
                  <span className={`text-[9px] font-bold ${descriptionValue.length > 500 ? 'text-rose-500' : 'text-slate-650'}`}>
                    {descriptionValue.length}/500
                  </span>
                </div>
                <textarea
                  rows={3}
                  placeholder="Provide additional details..."
                  {...register('description')}
                  className={`w-full text-xs px-4 py-2.5 rounded-xl border bg-dark-950/40 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all resize-none ${
                    errors.description ? 'border-rose-500/40 focus:ring-rose-500/5 focus:border-rose-500' : 'border-white/[0.06]'
                  }`}
                />
                {errors.description ? (
                  <p className="text-[10px] font-bold text-rose-500 mt-1 pl-1 flex items-center gap-1">
                    <AlertCircle size={10} />
                    <span>{errors.description.message}</span>
                  </p>
                ) : (
                  <p className="text-[9px] text-slate-550 pl-1 font-semibold">
                    Optional description details up to 500 characters.
                  </p>
                )}
              </div>

              {/* Status and Priority options */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Status
                  </label>
                  <select
                    {...register('status')}
                    className="w-full text-xs px-4 py-2.5 rounded-xl border border-white/[0.06] bg-dark-900 text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all cursor-pointer"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Priority
                  </label>
                  <select
                    {...register('priority')}
                    className="w-full text-xs px-4 py-2.5 rounded-xl border border-white/[0.06] bg-dark-900 text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all cursor-pointer"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              {/* Due Date picker */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                  Due Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={todayStr} // Prevent choosing past dates in browser calendar selector
                    {...register('dueDate')}
                    className={`w-full text-xs pl-11 pr-4 py-2.5 rounded-xl border bg-dark-950/40 text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/10 focus:border-brand-500 transition-all cursor-pointer ${
                      errors.dueDate ? 'border-rose-500/40 focus:ring-rose-500/5 focus:border-rose-500' : 'border-white/[0.06]'
                    }`}
                  />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-550 pointer-events-none">
                    <Calendar size={14} />
                  </div>
                </div>
                {errors.dueDate ? (
                  <p className="text-[10px] font-bold text-rose-500 mt-1 pl-1 flex items-center gap-1">
                    <AlertCircle size={10} />
                    <span>{errors.dueDate.message}</span>
                  </p>
                ) : (
                  <p className="text-[9px] text-slate-550 pl-1 font-semibold">
                    Set a deadline. The date must be today or in the future.
                  </p>
                )}
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-white/[0.05] flex justify-end gap-3 items-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4.5 py-2 text-xs font-semibold rounded-xl border border-white/[0.05] text-slate-400 hover:bg-white/[0.03] hover:text-white active:scale-[0.98] transition-all focus:outline-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !isValid} // Disable submit button while form is invalid or saving
                  className="px-4.5 py-2 bg-brand-500 hover:bg-brand-650 disabled:bg-white/[0.02] disabled:border-white/[0.03] disabled:text-slate-500 disabled:shadow-none disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl active:scale-[0.98] transition-all shadow-lg shadow-brand-500/20 focus:outline-none"
                >
                  {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TaskModal;
