import { motion } from 'framer-motion';

const EducationalJourney = ({ education }) => {
  const defaultJourney = [
    { id: 1, title: '10th Standard (PCM)', institution: 'Shri Raghukul Vidya Peeth', period: '2019 – 2020', score: '75%', desc: 'Built a strong foundation in Science & Mathematics.', color: 'from-cyan-500 to-blue-600' },
    { id: 2, title: '12th Standard (PCM)', institution: 'Shri Raghukul Vidya Peeth', period: '2021 – 2022', score: '68.8%', desc: 'Specialized in Physics, Chemistry, and Math.', color: 'from-indigo-500 to-violet-600' },
    { id: 3, title: 'B.Tech CSE (IOTBC)', institution: 'Babu Banarasi Das University', period: '2023 – Present', desc: 'IOTBC Specialization (IBM Collab)', color: 'from-violet-500 to-purple-600' }
  ];

  // const journey = education?.length > 0 ? education : defaultJourney;
  // Extract starting year from education period
const getStartYear = (period = '') => {
  const match = String(period).match(/\b(?:19|20)\d{2}\b/);
  return match ? Number(match[0]) : Infinity;
};

// Automatically sort education timeline (oldest to newest)
const journey = [...(education?.length > 0 ? education : defaultJourney)]
  .map((item, index) => ({ item, index }))
  .sort((a, b) => {
    return (
      getStartYear(a.item.period) - getStartYear(b.item.period) ||
      a.index - b.index
    );
  })
  .map(({ item }) => item);

  const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
  };

  return (
    <section className="relative py-24 lg:py-32 px-5 overflow-hidden" id="journey" style={{ background: '#0A0A0A' }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />

      <div className="max-w-4xl mx-auto relative z-10">
        <motion.div className="mb-12" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
          <p className="text-indigo-400 text-sm font-medium tracking-wider uppercase mb-3 font-display">Education</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white font-display tracking-tight">
            Academic{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">Journey</span>
          </h2>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Center Line */}
          <div className="absolute left-5 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-px bg-gradient-to-b from-indigo-500/30 via-violet-500/20 to-transparent" />

          <div className="space-y-8">
            {journey.map((item, i) => (
              <motion.div key={item.id || i}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.08 } } }}
                className={`relative flex items-start gap-6 md:gap-0 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
              >
                {/* Dot */}
                <div className="absolute left-5 md:left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 border-2 border-[#0A0A0A] z-10 mt-6" />

                {/* Spacer */}
                <div className="hidden md:block md:w-1/2" />

                {/* Card */}
                <div className={`ml-12 md:ml-0 md:w-1/2 ${i % 2 === 0 ? 'md:pr-10' : 'md:pl-10'}`}>
                  <div className="p-5 bg-white/[0.02] rounded-xl border border-white/[0.05] hover:border-white/[0.1] hover:bg-white/[0.03] transition-all duration-300 group">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-medium bg-gradient-to-r ${item.color} text-white`}>
                        {item.period}
                      </span>
                      {item.score && (
                        <span className="text-xs font-medium text-[#888]">
                          Score: <span className="text-white font-semibold">{item.score}</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-white mb-1">{item.title}</h3>
                    <p className="text-sm text-[#888] font-medium mb-1.5">{item.institution}</p>
                    {item.desc && <p className="text-xs text-[#555] leading-relaxed">{item.desc}</p>}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default EducationalJourney;