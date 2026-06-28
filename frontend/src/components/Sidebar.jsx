import { useState } from 'react';
import { 
  CheckSquare, 
  Users, 
  ListTodo, 
  TrendingUp, 
  SlidersHorizontal,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isOpen, onClose }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    return localStorage.getItem('task_tracker_userId') || '60d0fe4f5311236168a10000';
  });

  const mockUsers = [
    { id: '60d0fe4f5311236168a10000', name: 'Alex Rivera', role: 'Product Manager' },
    { id: '60d0fe4f5311236168a10001', name: 'Sarah Chen', role: 'Lead Developer' },
    { id: '60d0fe4f5311236168a10002', name: 'Marcus Todd', role: 'UI Designer' },
  ];

  const handleUserChange = (userId) => {
    setCurrentUser(userId);
    localStorage.setItem('task_tracker_userId', userId);
    window.location.reload();
  };

  const selectedUser = mockUsers.find(u => u.id === currentUser) || mockUsers[0];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-dark-900 border-r border-white/[0.05] p-5 w-64 text-slate-100">
      {/* Brand Header */}
      <div className="h-14 border-b border-white/[0.05] flex items-center justify-between gap-2 px-1 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="bg-brand-500 text-white p-2 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/25">
            <CheckSquare size={18} className="stroke-[2.5]" />
          </div>
          <span className="font-bold text-base tracking-tight bg-gradient-to-r from-white to-brand-300 bg-clip-text text-transparent">
            TaskFlow
          </span>
        </div>

        {/* Mobile Close Icon Button */}
        {onClose && (
          <button 
            onClick={onClose} 
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/[0.05] text-slate-400 hover:text-white transition-all focus:outline-none"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2.5 mb-2.5">
          Workspace
        </div>
        
        <a href="#" className="flex items-center gap-3 px-3 py-2.5 text-xs font-semibold text-brand-400 bg-brand-500/[0.06] border border-brand-500/10 rounded-xl transition-all">
          <ListTodo size={16} className="stroke-[2]" />
          <span>My Tasks</span>
        </a>

        <a href="#" className="flex items-center gap-3 px-3 py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-white/[0.03] rounded-xl border border-transparent transition-all group">
          <TrendingUp size={16} className="text-slate-500 group-hover:text-slate-400 stroke-[2]" />
          <span>Analytics</span>
        </a>

        <a href="#" className="flex items-center gap-3 px-3 py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-white/[0.03] rounded-xl border border-transparent transition-all group">
          <SlidersHorizontal size={16} className="text-slate-500 group-hover:text-slate-400 stroke-[2]" />
          <span>Settings</span>
        </a>
      </nav>

      {/* User Switcher */}
      <div className="space-y-4 pt-4 border-t border-white/[0.05]">
        <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
          <div className="flex items-center gap-2 mb-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            <Users size={11} />
            <span>Active Profile</span>
          </div>
          
          <select 
            value={currentUser} 
            onChange={(e) => handleUserChange(e.target.value)}
            className="w-full text-xs font-semibold bg-transparent border-none text-slate-350 focus:outline-none cursor-pointer focus:text-white"
          >
            {mockUsers.map((user) => (
              <option key={user.id} value={user.id} className="bg-dark-900 text-slate-200">
                {user.name} ({user.role.split(' ')[0]})
              </option>
            ))}
          </select>
        </div>

        {/* User Card */}
        <div className="flex items-center gap-2.5 px-1 py-0.5">
          <div className="w-8 h-8 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center font-bold text-xs">
            {selectedUser.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="leading-tight overflow-hidden flex-1">
            <p className="text-xs font-bold text-slate-200 truncate">
              {selectedUser.name}
            </p>
            <p className="text-[10px] text-slate-500 font-medium truncate mt-0.5">
              {selectedUser.role}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Sidebar (always visible on lg breakpoint) */}
      <aside className="hidden lg:block w-64 h-screen fixed left-0 top-0 z-30 transition-colors duration-200">
        <SidebarContent />
      </aside>

      {/* 2. Mobile Drawer (visible on mobile under toggle state) */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Sidebar drawer box */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative z-10 h-full shadow-2xl"
            >
              <SidebarContent />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
