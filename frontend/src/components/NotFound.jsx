import { motion } from 'framer-motion';
import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center transition-colors duration-200">
      {/* Animated Icon */}
      <motion.div
        initial={{ rotate: -10, scale: 0.9, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', duration: 0.8 }}
        className="w-20 h-20 rounded-3xl bg-brand-50 dark:bg-brand-950/20 text-brand-500 dark:text-brand-405 flex items-center justify-center mb-6 border border-brand-100 dark:border-brand-900/30 shadow-lg shadow-brand-500/5"
      >
        <Compass size={38} className="stroke-[1.8] animate-pulse" />
      </motion.div>

      {/* Headings */}
      <motion.h1
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="text-6xl font-extrabold tracking-tight text-slate-800 dark:text-white"
      >
        404
      </motion.h1>
      <motion.h2
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-xl font-bold text-slate-700 dark:text-slate-200 mt-3"
      >
        Page Not Found
      </motion.h2>
      <motion.p
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-sm text-slate-400 dark:text-slate-500 max-w-sm mt-3 leading-relaxed"
      >
        The page you are looking for doesn't exist, has been moved, or resides in another workspace.
      </motion.p>

      {/* Action back home */}
      <motion.div
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-8"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 active:scale-[0.98] text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-brand-500/10 focus:outline-none"
        >
          <ArrowLeft size={16} className="stroke-[2.5]" />
          <span>Back to Dashboard</span>
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;
