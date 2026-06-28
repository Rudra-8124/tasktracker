import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTasks } from '../context/TaskContext.jsx';
import { 
  ClipboardList,
  CheckCircle2, 
  Clock, 
  Activity, 
  AlertTriangle,
  Percent,
  Calendar,
  AlertCircle
} from 'lucide-react';

/**
 * Bidirectional animated number counter component (animates from previous to new values)
 */
const AnimatedNumber = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const start = prevValueRef.current;
    const end = parseInt(value, 10) || 0;
    
    if (start === end) return;

    const duration = 250; // duration in ms
    const stepTime = 15;
    const steps = duration / stepTime;
    const increment = (end - start) / steps;
    
    let current = start;
    let count = 0;

    const timer = setInterval(() => {
      current += increment;
      count++;
      
      if (count >= steps) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.round(current));
      }
    }, stepTime);

    prevValueRef.current = end;
    return () => clearInterval(timer);
  }, [value]);

  return <span>{displayValue}</span>;
};

const StatsCards = () => {
  const { stats } = useTasks();

  const cardsData = [
    {
      title: 'Total Tasks',
      value: stats.total,
      icon: ClipboardList,
      colorClass: 'text-slate-400',
      bgClass: 'bg-white/[0.04] border border-white/[0.08]',
      borderColor: 'border-white/[0.04] hover:border-white/[0.08]',
      shadowColor: 'hover:shadow-white/5',
    },
    {
      title: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      colorClass: 'text-emerald-400',
      bgClass: 'bg-emerald-500/10 border border-emerald-500/20 shadow-glow-emerald',
      borderColor: 'border-white/[0.04] hover:border-white/[0.08]',
      shadowColor: 'hover:shadow-emerald-500/5',
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: Clock,
      colorClass: 'text-indigo-400',
      bgClass: 'bg-indigo-500/10 border border-indigo-500/20 shadow-glow-blue',
      borderColor: 'border-white/[0.04] hover:border-white/[0.08]',
      shadowColor: 'hover:shadow-indigo-500/5',
    },
    {
      title: 'In Progress',
      value: stats.inProgress,
      icon: Activity,
      colorClass: 'text-blue-400',
      bgClass: 'bg-blue-500/10 border border-blue-500/20 shadow-glow-blue',
      borderColor: 'border-white/[0.04] hover:border-white/[0.08]',
      shadowColor: 'hover:shadow-blue-500/5',
    },
    {
      title: 'High Priority',
      value: stats.highPriority,
      icon: AlertTriangle,
      colorClass: 'text-rose-400',
      bgClass: 'bg-rose-500/10 border border-rose-500/20 shadow-glow-rose',
      borderColor: 'border-white/[0.04] hover:border-white/[0.08]',
      shadowColor: 'hover:shadow-rose-500/5',
    },
    {
      title: 'Completion %',
      value: stats.completionRate,
      icon: Percent,
      colorClass: 'text-violet-400',
      bgClass: 'bg-brand-500/10 border border-brand-500/20 shadow-glow-brand',
      borderColor: 'border-white/[0.04] hover:border-white/[0.08]',
      shadowColor: 'hover:shadow-brand-500/5',
      suffix: '%',
    },
    {
      title: "Today's Tasks",
      value: stats.today,
      icon: Calendar,
      colorClass: 'text-amber-400',
      bgClass: 'bg-amber-500/10 border border-amber-500/20 shadow-glow-blue',
      borderColor: 'border-white/[0.04] hover:border-white/[0.08]',
      shadowColor: 'hover:shadow-amber-500/5',
    },
    {
      title: 'Overdue Tasks',
      value: stats.overdue,
      icon: AlertCircle,
      colorClass: stats.overdue > 0 ? 'text-rose-450 font-bold' : 'text-slate-500',
      bgClass: stats.overdue > 0 
        ? 'bg-rose-500/15 border border-rose-500/30 shadow-glow-rose' 
        : 'bg-white/[0.02] border border-white/[0.04]',
      borderColor: stats.overdue > 0 
        ? 'border-rose-500/20 hover:border-rose-500/40' 
        : 'border-white/[0.04] hover:border-white/[0.08]',
      shadowColor: stats.overdue > 0 ? 'hover:shadow-rose-500/10' : 'hover:shadow-white/5',
    },
  ];

  // Grid item animation configurations
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', damping: 25, stiffness: 220 } },
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3"
    >
      {cardsData.map((card, idx) => {
        const IconComponent = card.icon;
        const hasPulse = card.title === 'Overdue Tasks' && card.value > 0;
        
        return (
          <motion.div
            key={idx}
            variants={cardVariants}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
            className={`bg-dark-805/45 backdrop-blur-xl p-3.5 rounded-xl border ${card.borderColor} flex flex-col justify-between shadow-sm hover:shadow-lg ${card.shadowColor} transition-all duration-200 min-h-[95px] relative ${
              hasPulse ? 'ring-1 ring-rose-500/10 animate-[pulse_3s_infinite_ease-in-out]' : ''
            }`}
          >
            {/* Header labels */}
            <div className="flex items-start justify-between gap-1.5 w-full">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider truncate block max-w-[80%]">
                {card.title}
              </span>
              <div className={`p-1.5 rounded-lg flex items-center justify-center flex-shrink-0 ${card.bgClass} ${card.colorClass}`}>
                <IconComponent size={12} className="stroke-[2.2]" />
              </div>
            </div>

            {/* Values */}
            <h4 className="text-lg font-extrabold tracking-tight text-white mt-1">
              <AnimatedNumber value={card.value} />
              {card.suffix && <span className="text-xs text-slate-450 ml-0.5">{card.suffix}</span>}
            </h4>
          </motion.div>
        );
      })}
    </motion.div>
  );
};

export default StatsCards;
