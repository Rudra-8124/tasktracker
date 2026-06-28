import React, { lazy, Suspense, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { TaskProvider } from './context/TaskContext.jsx';
import { Toaster } from 'react-hot-toast';

// Code splitting/lazy loading components for performance optimization
const Dashboard = lazy(() => import('./components/Dashboard.jsx'));
const NotFound = lazy(() => import('./components/NotFound.jsx'));

// Screen loading placeholder visible during chunk loading
const ScreenLoader = () => (
  <div className="min-h-screen lg:pl-64 bg-dark-950 flex items-center justify-center p-8 transition-colors duration-200 flex-1">
    <div className="w-6 h-6 rounded-full border-[3px] border-brand-500 border-t-transparent animate-spin" />
  </div>
);

function App() {
  // Mobile sidebar open state toggle
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <ThemeProvider>
      <Router>
        <TaskProvider>
          <div className="flex bg-transparent transition-colors duration-200 min-h-screen w-full relative">
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
            <Suspense fallback={<ScreenLoader />}>
              <Routes>
                <Route 
                  path="/" 
                  element={<Dashboard onMenuClick={() => setIsSidebarOpen(true)} />} 
                />
                <Route 
                  path="/dashboard" 
                  element={<Dashboard onMenuClick={() => setIsSidebarOpen(true)} />} 
                />
                {/* Fallback 404 handler Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </div>
          <Toaster 
            position="top-right" 
            toastOptions={{
              duration: 3500,
              style: {
                background: '#141416',
                color: '#f1f5f9',
                borderRadius: '16px',
                fontSize: '12px',
                fontWeight: 600,
                border: '1px solid rgba(255, 255, 255, 0.05)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
              },
            }}
          />
        </TaskProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
