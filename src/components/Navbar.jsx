import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../firebase';
import { ref, onValue } from "firebase/database";

function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [profileName, setProfileName] = useState('Shakti Singh');

  useEffect(() => {
    const nameRef = ref(db, 'portfolioData/profileData/name');
    const unsubscribe = onValue(nameRef, (snapshot) => {
      const name = snapshot.val();
      if (name) setProfileName(name);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const sections = ['home', 'about', 'projects', 'skills', 'journey', 'contact'];
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.top <= 150) { setActiveSection(sections[i]); break; }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scroll = (e, id) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setIsMenuOpen(false);
  };

  const links = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'contact', label: 'Contact' },
  ];

  const firstName = profileName.split(' ')[0];
  const firstLetter = profileName.charAt(0).toUpperCase();

  return (
    <nav 
      className={`fixed top-0 left-0 w-full z-[200] transition-all duration-300 ${isScrolled ? 'py-2' : 'py-4'}`}
      role="navigation" 
      aria-label="Main navigation"
    >
      <div className={`max-w-5xl mx-auto px-5 transition-all duration-300 ${
        isScrolled 
          ? 'bg-[#0A0A0A]/80 backdrop-blur-2xl border border-white/[0.04] rounded-2xl mx-4 lg:mx-auto' 
          : ''
      }`}>
        <div className={`flex items-center justify-between ${isScrolled ? 'py-2.5' : 'py-0'}`}>
          
          {/* Logo */}
          <button onClick={(e) => scroll(e, 'home')} className="flex items-center gap-2.5 group" aria-label="Go to top">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center group-hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all duration-500">
              <span className="text-white font-semibold text-sm font-display">{firstLetter}</span>
            </div>
            <span className="text-sm font-semibold text-white font-display tracking-tight hidden sm:block">
              {firstName}<span className="text-indigo-400">.</span>
            </span>
          </button>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(l => (
              <a key={l.id} href={`#${l.id}`} onClick={(e) => scroll(e, l.id)}
                className={`relative px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                  activeSection === l.id
                    ? 'text-white'
                    : 'text-[#888] hover:text-white'
                }`}
                aria-current={activeSection === l.id ? 'page' : undefined}
              >
                {l.label}
                {activeSection === l.id && (
                  <motion.div layoutId="activeNav" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-indigo-400 rounded-full" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                )}
              </a>
            ))}
          </div>

          {/* CTA + Mobile */}
          <div className="flex items-center gap-3">
            <a href="#contact" onClick={(e) => scroll(e, 'contact')} 
              className="hidden md:block px-4 py-2 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.06] text-white text-[13px] font-medium rounded-lg transition-all duration-200">
              Contact
            </a>
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)} 
              className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
            >
              <div className={`w-3.5 h-[1.5px] bg-white transition-all duration-200 ${isMenuOpen ? 'rotate-45 translate-y-[4px]' : ''}`} />
              <div className={`w-3.5 h-[1.5px] bg-white transition-all duration-200 ${isMenuOpen ? 'opacity-0' : ''}`} />
              <div className={`w-3.5 h-[1.5px] bg-white transition-all duration-200 ${isMenuOpen ? '-rotate-45 -translate-y-[4px]' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="md:hidden mt-2 mx-4 bg-[#111]/95 backdrop-blur-2xl border border-white/[0.06] rounded-xl p-2 shadow-2xl"
          >
            {links.map(l => (
              <a key={l.id} href={`#${l.id}`} onClick={(e) => scroll(e, l.id)}
                className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === l.id ? 'text-white bg-white/[0.05]' : 'text-[#888]'
                }`}>
                {l.label}
              </a>
            ))}
            <a href="#contact" onClick={(e) => scroll(e, 'contact')} 
              className="block mt-1 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg text-center">
              Contact
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export default Navbar;