import { useState } from 'react';
import { motion } from 'framer-motion';

function TechStack({ stack, learning }) {
  const TECH_MAP = {
    'Python': { category: 'Language', logo: 'python/python-original.svg', color: 'from-blue-400 to-blue-600' },
    'Java': { category: 'Language', logo: 'java/java-original.svg', color: 'from-red-400 to-orange-600' },
    'JavaScript': { category: 'Language', logo: 'javascript/javascript-original.svg', color: 'from-yellow-400 to-yellow-600' },
    'C': { category: 'Language', logo: 'c/c-original.svg', color: 'from-blue-500 to-blue-700' },
    'HTML': { category: 'Web', logo: 'html5/html5-original.svg', color: 'from-orange-400 to-red-600' },
    'CSS': { category: 'Web', logo: 'css3/css3-original.svg', color: 'from-blue-400 to-indigo-600' },
    'React': { category: 'Web', logo: 'react/react-original.svg', color: 'from-cyan-400 to-blue-600' },
    'Tailwind CSS': { category: 'Web', logo: 'tailwindcss/tailwindcss-original.svg', color: 'from-teal-400 to-cyan-600' },
    'MySQL': { category: 'Database', logo: 'mysql/mysql-original.svg', color: 'from-blue-500 to-indigo-600' },
    'Firebase': { category: 'Database', logo: 'firebase/firebase-plain.svg', color: 'from-amber-400 to-orange-600' },
    'Git': { category: 'Tools', logo: 'git/git-original.svg', color: 'from-orange-500 to-red-600' },
    'GitHub': { category: 'Tools', logo: 'github/github-original.svg', color: 'from-slate-400 to-slate-600' },
    'VS Code': { category: 'Tools', logo: 'vscode/vscode-original.svg', color: 'from-blue-500 to-blue-700' },
    'Vite': { category: 'Tools', logo: 'vitejs/vitejs-original.svg', color: 'from-purple-500 to-violet-600' },
    'Node.js': { category: 'Backend', logo: 'nodejs/nodejs-original.svg', color: 'from-green-500 to-emerald-600' },
  };

  const technologies = (stack || []).map(name => {
    const info = TECH_MAP[name] || { category: 'Other', logo: null, color: 'from-slate-400 to-slate-600' };
    return { 
      name, 
      ...info, 
      logo: info.logo ? `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${info.logo}` : null 
    };
  });

  const categories = ['All', ...new Set(technologies.map(t => t.category))];
  const [active, setActive] = useState('All');
  const filtered = active === 'All' ? technologies : technologies.filter(t => t.category === active);

  const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
  };

  return (
    <section className="relative py-24 lg:py-32 px-5 overflow-hidden" id="skills" style={{ background: '#0A0A0A' }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />

      <div className="max-w-5xl mx-auto relative z-10">
        <motion.div className="mb-12" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
          <p className="text-indigo-400 text-sm font-medium tracking-wider uppercase mb-3 font-display">Skills</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white font-display tracking-tight">
            Tech{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">Stack</span>
          </h2>
        </motion.div>

        {/* Filters */}
        {categories.length > 1 && (
          <motion.div className="flex flex-wrap gap-2 mb-10" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            {categories.map(c => (
              <button key={c} onClick={() => setActive(c)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  active === c ? 'bg-indigo-600 text-white shadow-[0_2px_12px_rgba(99,102,241,0.25)]' : 'bg-white/[0.03] text-[#888] hover:text-white border border-white/[0.06]'
                }`}>
                {c}
              </button>
            ))}
          </motion.div>
        )}

        {/* Grid — Clean cards, no progress bars */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((tech, i) => (
            <motion.div key={tech.name}
              initial="hidden" whileInView="visible" viewport={{ once: true }}
              variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.03 } } }}
              className="group p-4 bg-white/[0.02] rounded-xl border border-white/[0.05] hover:border-white/[0.1] hover:bg-white/[0.03] transition-all duration-200"
            >
              <div className="flex items-center gap-3">
                {tech.logo ? (
                  <div className="w-9 h-9 bg-white/[0.04] rounded-lg p-1.5 group-hover:scale-105 transition-transform duration-200 shrink-0">
                    <img src={tech.logo} alt={tech.name} className="w-full h-full object-contain" loading="lazy" />
                  </div>
                ) : (
                  <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${tech.color} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200`}>
                    <span className="text-white text-xs font-bold">{tech.name.charAt(0)}</span>
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-white truncate">{tech.name}</h3>
                  <p className="text-[10px] text-[#555] font-medium uppercase tracking-wider">{tech.category}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Currently Learning */}
        {learning?.length > 0 && (
          <motion.div className="mt-12" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 lg:p-8">
              <h3 className="text-sm font-semibold text-white mb-4 font-display">Currently Exploring</h3>
              <div className="flex flex-wrap gap-2">
                {learning.map((t, i) => (
                  <span key={i} className="px-3 py-1.5 bg-white/[0.04] rounded-lg text-sm font-medium text-[#888] border border-white/[0.06] hover:text-white hover:border-white/[0.1] transition-all duration-200">
                    📚 {t}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Empty state */}
        {technologies.length === 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center py-16 bg-white/[0.02] border border-dashed border-white/[0.06] rounded-2xl">
            <p className="text-[#888] text-sm">Skills will appear here once added through the admin panel.</p>
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default TechStack;