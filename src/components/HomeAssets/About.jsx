import { motion } from 'framer-motion';

function About({ data, aboutData }) {
  const p = data || {
    name: 'Shakti Singh',
    description: 'I am a passionate B.Tech CSE student specializing in IOTBC (in collaboration with IBM). I love building scalable web applications, solving complex problems, and continuously pushing my boundaries in the world of technology.',
    location: 'Lucknow, India',
    currentYear: '3rd Year',
    currentSemester: '6th Sem',
    specialization: 'IOTBC',
    college: 'BBDU, Lucknow',
  };

  const defaultHighlights = [
    { icon: 'fa-solid fa-code', title: 'Web Development', desc: 'Building modern, responsive applications with React, Tailwind, and Firebase.', gradient: 'from-indigo-500 to-violet-600' },
    { icon: 'fa-solid fa-database', title: 'Backend & Databases', desc: 'Working with Firebase Realtime DB, MySQL, and cloud storage solutions.', gradient: 'from-cyan-500 to-blue-600' },
    { icon: 'fa-solid fa-brain', title: 'Problem Solving', desc: 'Sharpening logical thinking through DSA and competitive coding challenges.', gradient: 'from-rose-500 to-pink-600' },
    { icon: 'fa-solid fa-rocket', title: 'Always Learning', desc: 'Exploring new technologies, frameworks, and engineering best practices.', gradient: 'from-amber-500 to-orange-600' },
  ];

  const highlights = (aboutData?.highlights?.length > 0) ? aboutData.highlights : defaultHighlights;

  const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
  };

  // Build info tags dynamically
  const infoTags = [
    p.location,
    p.currentYear && p.currentSemester ? `${p.currentYear} · ${p.currentSemester}` : p.currentYear,
    p.college,
    p.specialization ? `CSE (${p.specialization})` : null,
  ].filter(Boolean);

  return (
    <section className="relative py-24 lg:py-32 px-5 overflow-hidden" id="about" style={{ background: '#0A0A0A' }}>
      {/* Divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
      
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-600/[0.03] rounded-full blur-[120px]" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <motion.div className="mb-16" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
          <p className="text-indigo-400 text-sm font-medium tracking-wider uppercase mb-3 font-display">About</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white font-display tracking-tight">
            Turning ideas into{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">digital reality</span>
          </h2>
        </motion.div>

        {/* Bio Card */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
          className="bg-white/[0.02] rounded-2xl border border-white/[0.06] p-6 lg:p-8 mb-12"
        >
          <p className="text-[#EDEDED] text-base lg:text-lg leading-relaxed">
            {p.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {infoTags.map((tag, i) => (
              <span key={i} className="px-3 py-1.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-xs font-medium text-[#888]">{tag}</span>
            ))}
          </div>
        </motion.div>

        {/* Highlight Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {highlights.map((h, i) => (
            <motion.div key={i} 
              initial="hidden" whileInView="visible" viewport={{ once: true }}
              variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.06 } } }}
              className="group p-6 bg-white/[0.02] rounded-2xl border border-white/[0.05] hover:border-white/[0.1] hover:bg-white/[0.03] transition-all duration-300"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${h.gradient} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-300`}>
                <i className={`${h.icon} text-white text-sm`} />
              </div>
              <h4 className="text-white font-semibold text-sm mb-2">{h.title}</h4>
              <p className="text-[#888] text-sm leading-relaxed">{h.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
          className="flex flex-wrap justify-center gap-3 mt-16"
        >
          <a href="#contact" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-all duration-200 shadow-[0_2px_16px_rgba(99,102,241,0.2)] active:scale-[0.98]">
            Let's Work Together
          </a>
          <a href="#projects" className="px-6 py-2.5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.06] text-white text-sm font-medium rounded-lg transition-all duration-200 active:scale-[0.98]">
            View Projects
          </a>
        </motion.div>
      </div>
    </section>
  );
}

export default About;
