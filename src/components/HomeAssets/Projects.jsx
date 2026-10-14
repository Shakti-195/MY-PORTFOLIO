import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function Projects({ projects: propsData }) {
  const [filter, setFilter] = useState('All');

  const projects = propsData?.length > 0 ? propsData : [];
  const categories = projects.length > 0 ? ['All', ...new Set(projects.map(p => p.category))] : [];
  const filtered = filter === 'All' ? projects : projects.filter(p => p.category === filter);

  const gradients = [
    'from-indigo-500 to-violet-600',
    'from-cyan-500 to-blue-600',
    'from-rose-500 to-pink-600',
    'from-amber-500 to-orange-600',
    'from-emerald-500 to-teal-600',
    'from-violet-500 to-purple-600',
  ];

  const statusColor = (s) => {
    const l = s?.toLowerCase();
    if (l === 'live') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15';
    if (l === 'in progress') return 'bg-amber-500/10 text-amber-400 border-amber-500/15';
    return 'bg-white/[0.04] text-[#888] border-white/[0.06]';
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
  };

  return (
    <section className="relative py-24 lg:py-32 px-5 overflow-hidden" id="projects" style={{ background: '#0A0A0A' }}>
      {/* Divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <motion.div className="mb-12" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
          <p className="text-indigo-400 text-sm font-medium tracking-wider uppercase mb-3 font-display">Projects</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white font-display tracking-tight">
            Things I've{' '}
            <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">built</span>
          </h2>
          <p className="mt-3 text-[#888] text-base max-w-xl">
            Each project is a step in my journey — from learning the basics to building full-stack applications.
          </p>
        </motion.div>

        {/* Filters */}
        {categories.length > 0 && (
          <motion.div className="flex flex-wrap gap-2 mb-10" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            {categories.map(c => (
              <button key={c} onClick={() => setFilter(c)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  filter === c
                    ? 'bg-indigo-600 text-white shadow-[0_2px_12px_rgba(99,102,241,0.25)]'
                    : 'bg-white/[0.03] text-[#888] hover:text-white border border-white/[0.06]'
                }`}>
                {c}
              </button>
            ))}
          </motion.div>
        )}

        {/* Grid */}
        {projects.length > 0 ? (
          <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-5" layout>
            <AnimatePresence mode="popLayout">
              {filtered.map((proj, i) => {
                const grad = gradients[i % gradients.length];
                return (
                  <motion.div key={proj.id || i}
                    layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.35, delay: i * 0.04 }}
                    className="group bg-white/[0.02] rounded-2xl border border-white/[0.05] overflow-hidden hover:border-white/[0.1] transition-all duration-300"
                  >
                    {/* Top Accent */}
                    <div className={`h-[2px] bg-gradient-to-r ${grad}`} />

                    {/* Image */}
                    <div className="h-40 bg-[#111] relative overflow-hidden">
                      {proj.image ? (
                        <img src={proj.image} alt={proj.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="absolute inset-0 opacity-[0.04]" style={{
                            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)',
                            backgroundSize: '16px 16px'
                          }} />
                          <span className={`text-3xl font-bold font-display bg-gradient-to-r ${grad} bg-clip-text text-transparent`}>
                            {(proj.title || '?').split(' ').map(w => w[0]).join('').slice(0, 2)}
                          </span>
                        </div>
                      )}
                      <div className="absolute top-3 right-3">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${statusColor(proj.status)}`}>
                          {proj.status || 'Active'}
                        </span>
                      </div>
                      <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#111] to-transparent" />
                    </div>

                    {/* Body */}
                    <div className="p-5 space-y-3">
                      <div>
                        <p className="text-[10px] text-[#555] font-medium uppercase tracking-wider mb-1">{proj.category}</p>
                        <h3 className="text-base font-semibold text-white font-display">{proj.title}</h3>
                        {proj.subtitle && <p className="text-xs text-indigo-400 font-medium mt-0.5">{proj.subtitle}</p>}
                      </div>

                      <p className="text-[#888] text-sm leading-relaxed line-clamp-2">{proj.description}</p>

                      {proj.highlights?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {proj.highlights.slice(0, 3).map((h, j) => (
                            <span key={j} className="px-2 py-0.5 bg-white/[0.03] rounded text-[10px] text-[#888] font-medium">{h}</span>
                          ))}
                        </div>
                      )}

                      {/* Tech */}
                      <div className="flex flex-wrap gap-1.5">
                        {(proj.techStack || []).map((t, j) => (
                          <span key={j} className="px-2 py-0.5 bg-indigo-500/8 border border-indigo-500/12 rounded-md text-[10px] font-medium text-indigo-300">{t}</span>
                        ))}
                      </div>

                      {/* Links */}
                      <div className="flex gap-2 pt-1">
                        {proj.links?.live && (
                          <a href={proj.links.live} target="_blank" rel="noopener noreferrer"
                            className={`flex-1 py-2 bg-gradient-to-r ${grad} text-white text-xs font-medium rounded-lg text-center hover:opacity-90 transition-all flex items-center justify-center gap-1.5`}>
                            <i className="fa-solid fa-arrow-up-right-from-square text-[10px]" /> Live
                          </a>
                        )}
                        {proj.links?.github && (
                          <a href={proj.links.github} target="_blank" rel="noopener noreferrer"
                            className="flex-1 py-2 bg-white/[0.04] border border-white/[0.06] text-white text-xs font-medium rounded-lg text-center hover:bg-white/[0.07] transition-all flex items-center justify-center gap-1.5">
                            <i className="fa-brands fa-github text-sm" /> Code
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* Empty State */
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center py-16 bg-white/[0.02] border border-dashed border-white/[0.06] rounded-2xl">
            <div className="w-12 h-12 mx-auto mb-4 bg-indigo-500/10 rounded-xl flex items-center justify-center">
              <i className="fa-solid fa-rocket text-indigo-400 text-lg" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2 font-display">Projects Coming Soon</h3>
            <p className="text-[#888] text-sm max-w-sm mx-auto">
              Projects will appear here once added through the admin panel.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default Projects;
