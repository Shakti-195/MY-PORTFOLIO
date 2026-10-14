import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Contact from './pages/Contact';
import Footer from './components/Footer';
import AdminSettings from './components/HomeAssets/AdminSettings';

function App() {
  const [showSettings, setShowSettings] = useState(false);

  // Shortcut for Admin Settings (Ctrl+Shift+S)
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'S') {
        e.preventDefault();
        setShowSettings(true);
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#EDEDED]">
      <Router>
        <Navbar />
        
        <Routes>
          <Route path="/" element={
            <main>
              <Home />
              <Contact /> 
            </main>
          } />
        </Routes>

        <Footer />

        {/* Admin Settings Trigger */}
        <button
          onClick={() => setShowSettings(true)}
          className="fixed bottom-6 right-6 w-12 h-12 bg-[#111] hover:bg-[#1A1A1A] border border-white/[0.06] hover:border-white/[0.12] text-white/40 hover:text-white/80 rounded-xl shadow-2xl transition-all duration-300 flex items-center justify-center z-50 group"
          title="Settings (Ctrl+Shift+S)"
          aria-label="Open admin settings"
        >
          <svg className="w-4.5 h-4.5 group-hover:rotate-90 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>

        <AdminSettings isOpen={showSettings} onClose={() => setShowSettings(false)} />
      </Router>
    </div>
  );
}

export default App;