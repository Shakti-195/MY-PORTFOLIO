import { useState, useEffect } from 'react';
import { db } from '../firebase'; 
import { ref, onValue } from "firebase/database";

function Footer() {
  const [profile, setProfile] = useState({
    name: 'Shakti Singh',
    socialLinks: []
  });

  useEffect(() => {
    const rootRef = ref(db, 'portfolioData/profileData');
    const unsubscribe = onValue(rootRef, (snapshot) => {
      const data = snapshot.val();
      if (data) setProfile(data);
    });
    return () => unsubscribe();
  }, []);

  const getSocialIcon = (url) => {
    const link = url?.toLowerCase() || '';
    if (link.includes('github.com')) return 'fa-brands fa-github';
    if (link.includes('linkedin.com')) return 'fa-brands fa-linkedin-in';
    if (link.includes('instagram.com')) return 'fa-brands fa-instagram';
    if (link.includes('twitter.com') || link.includes('x.com')) return 'fa-brands fa-x-twitter';
    if (link.includes('mailto:') || link.includes('email')) return 'fa-solid fa-envelope';
    return 'fa-solid fa-link';
  };

  const socials = (profile.socialLinks || []).filter(s => s.url);

  return (
    <footer className="py-8 border-t border-white/[0.04] bg-[#0A0A0A]" role="contentinfo">
      <div className="max-w-5xl mx-auto px-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Left: Copyright */}
          <p className="text-xs text-[#555] font-medium">
            © {new Date().getFullYear()} {profile.name}
          </p>

          {/* Center: Social Icons */}
          <div className="flex items-center gap-3">
            {socials.map((s, i) => (
              <a key={i} href={s.url} target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center text-[#555] hover:text-white hover:border-white/[0.1] transition-all duration-200"
                aria-label={s.name}
              >
                <i className={`${getSocialIcon(s.url)} text-sm`}></i>
              </a>
            ))}
          </div>

          {/* Right: Built with */}
          <p className="text-[10px] text-[#444] font-medium">
            Built with React & Firebase
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;