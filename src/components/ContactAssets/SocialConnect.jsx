import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { db } from '../../firebase'; 
import { ref, onValue } from "firebase/database";

function SocialConnect() {
  const [socials, setSocials] = useState([]);
  const [numbers, setNumbers] = useState([]);

  useEffect(() => {
    const rootRef = ref(db, 'portfolioData/profileData');
    const unsubscribe = onValue(rootRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setSocials(data.socialLinks ? Object.values(data.socialLinks) : []);
        setNumbers(data.contactNumbers ? Object.values(data.contactNumbers) : []);
      }
    });
    return () => unsubscribe();
  }, []);

  const getBrandDetails = (url, name) => {
    const link = url?.toLowerCase() || "";
    const platform = name?.toLowerCase() || "";

    if (link.includes('mailto:') || platform.includes('email') || platform.includes('gmail')) {
      return { icon: 'fa-solid fa-envelope', color: 'group-hover:border-red-400/30', textColor: 'group-hover:text-red-400' };
    }
    if (link.includes('github.com')) return { icon: 'fa-brands fa-github', color: 'group-hover:border-white/20', textColor: 'group-hover:text-white' };
    if (link.includes('linkedin.com')) return { icon: 'fa-brands fa-linkedin-in', color: 'group-hover:border-blue-400/30', textColor: 'group-hover:text-blue-400' };
    if (link.includes('instagram.com')) return { icon: 'fa-brands fa-instagram', color: 'group-hover:border-pink-500/30', textColor: 'group-hover:text-pink-500' };
    if (link.includes('twitter.com') || link.includes('x.com')) return { icon: 'fa-brands fa-x-twitter', color: 'group-hover:border-white/20', textColor: 'group-hover:text-white' };
    if (link.includes('whatsapp.com') || link.includes('wa.me')) return { icon: 'fa-brands fa-whatsapp', color: 'group-hover:border-emerald-500/30', textColor: 'group-hover:text-emerald-400' };
    
    return { icon: 'fa-solid fa-link', color: 'group-hover:border-indigo-400/30', textColor: 'group-hover:text-indigo-400' };
  };

  return (
    <div className="space-y-8">
      {/* Social Links */}
      <div className="grid grid-cols-2 gap-3">
        {socials.map((social, i) => {
          const url = social.url || social.link;
          const brand = getBrandDetails(url, social.name);
          const isEmail = url?.includes('mailto:') || social.name?.toLowerCase().includes('email');
          return (
            <motion.a key={i} href={url} target={isEmail ? '_self' : '_blank'} rel="noopener noreferrer"
              className={`group p-5 bg-white/[0.02] border border-white/[0.05] rounded-xl flex flex-col items-center justify-center gap-2.5 transition-all duration-200 hover:bg-white/[0.04] ${brand.color}`}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <i className={`${brand.icon} text-2xl text-[#555] transition-colors duration-200 ${brand.textColor}`}></i>
              <span className={`text-[10px] font-medium uppercase tracking-widest text-[#555] transition-colors duration-200 ${brand.textColor}`}>{social.name}</span>
            </motion.a>
          );
        })}
      </div>

      {/* Phone Numbers */}
      {numbers.length > 0 && (
        <div className="space-y-3">
          {numbers.map((n, i) => {
            const isWA = n.label?.toLowerCase().includes('whatsapp');
            return (
              <a key={i} href={isWA ? `https://wa.me/${n.number.replace(/\D/g,'')}` : `tel:${n.number}`}
                className={`group p-4 bg-white/[0.02] border border-white/[0.05] rounded-xl flex items-center justify-between transition-all duration-200 hover:bg-white/[0.04] ${isWA ? 'hover:border-emerald-500/20' : 'hover:border-white/[0.1]'}`}
              >
                <div>
                  <span className={`text-[10px] font-medium uppercase tracking-wider ${isWA ? 'text-emerald-500' : 'text-[#555]'}`}>{n.label}</span>
                  <span className="block text-sm font-semibold text-white mt-0.5">{n.number}</span>
                </div>
                <div className={`w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center transition-all duration-200 ${isWA ? 'group-hover:bg-emerald-500 group-hover:text-black' : 'group-hover:bg-white/[0.08]'}`}>
                  <i className={`${isWA ? 'fa-brands fa-whatsapp text-lg' : 'fa-solid fa-phone text-sm'} text-[#888]`}></i>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SocialConnect;