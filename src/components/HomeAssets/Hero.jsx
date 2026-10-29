import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../../firebase';
import { ref, get } from 'firebase/database';
import { formatCloudinaryDownloadUrl, triggerDirectDownload } from '../../utils/resumeDownload';

function Hero({ data, profilePic, resumePdf }) {
  const [isPhotoOpen, setIsPhotoOpen] = useState(false);

  const p = data || {
    name: 'Shakti Singh',
    tagline: 'B.Tech CSE (IOTBC)',
    location: 'Lucknow, India',
    description: 'Building modern web applications with React, Firebase, and Python. Passionate about scalable systems, clean code, and solving real-world problems.',
    currentYear: '3rd Year',
    socialLinks: [],
    techStack: [],
  };

  const resumeFileName = 'Shakti_Singh_Resume.pdf';

  // Determine resume download URL
  const isCloudinary = typeof resumePdf === 'string' && resumePdf.includes('res.cloudinary.com');
  const isHttpUrl = typeof resumePdf === 'string' && (resumePdf.startsWith('http://') || resumePdf.startsWith('https://'));
  const isDataUri = typeof resumePdf === 'string' && resumePdf.startsWith('data:');

  let resumeHref = '/resume.pdf';
  if (isCloudinary) {
    resumeHref = formatCloudinaryDownloadUrl(resumePdf, 'Shakti_Singh_Resume');
  } else if (isHttpUrl || isDataUri) {
    resumeHref = resumePdf;
  }

  const handleResumeClick = async (e) => {
    // If it's a Cloudinary URL or direct valid link, allow native anchor download
    if (isCloudinary || isHttpUrl || isDataUri) {
      return;
    }

    // If resumePdf is a boolean flag (true), lazily fetch the stored value from Firebase
    if (resumePdf === true) {
      e.preventDefault();
      try {
        const snapshot = await get(ref(db, 'portfolioResume/pdf'));
        const pdfData = snapshot.val();
        if (pdfData && typeof pdfData === 'string') {
          if (pdfData.includes('res.cloudinary.com')) {
            const formatted = formatCloudinaryDownloadUrl(pdfData, 'Shakti_Singh_Resume');
            triggerDirectDownload(formatted, resumeFileName);
            return;
          }
          if (pdfData.startsWith('data:') || pdfData.startsWith('http')) {
            triggerDirectDownload(pdfData, resumeFileName);
            return;
          }
        }
      } catch (err) {
        console.warn('Could not fetch portfolioResume/pdf from Firebase:', err);
      }
      // Static fallback
      triggerDirectDownload('/resume.pdf', resumeFileName);
    }
  };


  // Get social links for hero buttons
  const github = (p.socialLinks || []).find(s => s.url?.toLowerCase().includes('github'));
  const linkedin = (p.socialLinks || []).find(s => s.url?.toLowerCase().includes('linkedin'));

  // Get top tech skills to display as badges
  const techBadges = (p.techStack || []).slice(0, 6);

  const stagger = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };
  const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
  };

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden" id="home" style={{ background: '#0A0A0A' }}>
      
      {/* Background — single subtle gradient */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/[0.06] rounded-full blur-[150px] animate-glow-pulse" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-violet-600/[0.04] rounded-full blur-[130px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-5 py-32 lg:py-24 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16 items-center">
          
          {/* Left: Content (3 cols) */}
          <motion.div 
            variants={stagger} initial="hidden" animate="visible"
            className="lg:col-span-3 space-y-6 text-center lg:text-left"
          >
            {/* Status Badge */}
            <motion.div variants={fadeUp}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-medium text-[#888]">Open to opportunities</span>
              </div>
            </motion.div>

            {/* Name & Title */}
            <motion.div variants={fadeUp}>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-white leading-[1.1] font-display tracking-tight">
                {p.name}
              </h1>
              <p className="mt-3 text-lg sm:text-xl text-[#888] font-medium">
                Software Engineer & Web Developer
              </p>
            </motion.div>

            {/* Description */}
            <motion.p variants={fadeUp} className="text-[#888] text-base leading-relaxed max-w-lg mx-auto lg:mx-0">
              {p.description}
            </motion.p>

            {/* CTA Buttons */}
            <motion.div variants={fadeUp} className="flex flex-wrap justify-center lg:justify-start gap-3">
              <a href="#contact" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-all duration-200 shadow-[0_2px_16px_rgba(99,102,241,0.25)] hover:shadow-[0_4px_24px_rgba(99,102,241,0.35)] active:scale-[0.98]">
                Get in Touch
              </a>
              <a
                href={resumeHref}
                onClick={handleResumeClick}
                download={resumeFileName}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.06] text-white text-sm font-medium rounded-lg transition-all duration-200 flex items-center gap-2 active:scale-[0.98]"
              >
                <i className="fa-solid fa-arrow-down text-xs text-indigo-400" />
                Resume
              </a>
              {github && (
                <a href={github.url} target="_blank" rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.06] text-white text-sm font-medium rounded-lg transition-all duration-200 flex items-center gap-2 active:scale-[0.98]">
                  <i className="fa-brands fa-github text-sm" />
                  GitHub
                </a>
              )}
            </motion.div>

            {/* Tech Badges */}
            {techBadges.length > 0 && (
              <motion.div variants={fadeUp} className="flex flex-wrap justify-center lg:justify-start gap-2 pt-2">
                {techBadges.map((tech, i) => (
                  <span key={i} className="px-3 py-1 bg-white/[0.03] border border-white/[0.06] rounded-md text-xs font-medium text-[#888] hover:text-white hover:border-white/[0.1] transition-all duration-200">
                    {tech}
                  </span>
                ))}
              </motion.div>
            )}
          </motion.div>

          {/* Right: Photo (2 cols) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="lg:col-span-2 flex justify-center"
          >
            <div 
              className="relative group cursor-pointer max-w-[280px] w-full" 
              onClick={() => profilePic && setIsPhotoOpen(true)}
            >
              {/* Subtle glow behind photo */}
              <div className="absolute -inset-4 bg-gradient-to-br from-indigo-500/10 to-violet-500/10 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              
              {/* Photo */}
              <div className="relative rounded-2xl overflow-hidden border border-white/[0.06] bg-[#111] aspect-[3/4]">
                {profilePic ? (
                  <img src={profilePic} className="w-full h-full object-cover" alt={`${p.name} — Software Engineer`} loading="eager" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#111] to-[#1A1A1A] flex items-center justify-center">
                    <span className="text-5xl font-bold text-white/[0.06] font-display">{p.name?.split(' ').map(w => w[0]).join('')}</span>
                  </div>
                )}
                {/* Hover overlay */}
                {profilePic && (
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <i className="fa-solid fa-expand text-white/60 text-sm" />
                  </div>
                )}
              </div>

              {/* Location tag */}
              <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-[#555]">
                <i className="fa-solid fa-location-dot text-[10px]" />
                <span>{p.location}</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <div className="w-5 h-8 rounded-full border border-white/[0.08] flex justify-center pt-1.5">
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }} className="w-1 h-1.5 bg-indigo-400/60 rounded-full" />
          </div>
        </motion.div>
      </div>

      {/* Photo Modal */}
      <AnimatePresence>
        {isPhotoOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsPhotoOpen(false)}
            className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 cursor-zoom-out">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="max-w-md w-full aspect-[3/4] rounded-2xl overflow-hidden border border-white/[0.06]">
              <img src={profilePic} className="w-full h-full object-cover" alt={p.name} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default Hero;