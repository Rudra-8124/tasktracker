import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

const DeleteModal = ({ isOpen, onClose, onConfirm }) => {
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
            initial={{ scale: 0.96, y: 10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 10, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 250 }}
            className="bg-dark-900 border border-white/[0.06] w-full max-w-md rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-10 p-6 relative"
          >
            {/* Warning Icon Banner */}
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 flex-shrink-0 flex items-center justify-center border border-rose-500/20 shadow-glow-rose">
                <AlertTriangle size={20} className="stroke-[2.2]" />
              </div>

              <div className="text-left">
                <h3 className="text-sm font-bold text-slate-100 tracking-tight">
                  Delete task
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Are you sure you want to permanently delete this task? This action cannot be undone.
                </p>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="mt-6 flex justify-end gap-3 border-t border-white/[0.05] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4.5 py-2 text-xs font-semibold rounded-xl border border-white/[0.05] text-slate-400 hover:bg-white/[0.03] hover:text-white active:scale-[0.98] transition-all focus:outline-none"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className="px-4.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl active:scale-[0.98] transition-all shadow-lg shadow-rose-600/20 focus:outline-none"
              >
                Delete Task
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DeleteModal;
