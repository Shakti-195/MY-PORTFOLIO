
import { motion } from 'framer-motion';

const AcademicGrades = ({ yearData = [], semesterData = [] }) => {
  const hasYears = yearData.length > 0;
  const hasSemesters = semesterData.length > 0;

  if (!hasYears && !hasSemesters) return null;

  return (
    <section
      id="grades"
      className="relative py-24 lg:py-32 px-5"
      style={{ background: '#0A0A0A' }}
    >
      <div className="max-w-4xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView="visible"
          viewport={{ once: true }}
          animate="visible"
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <p className="text-indigo-400 text-sm uppercase tracking-wider mb-3">
            Academic Performance
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Academic{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
              Grades
            </span>
          </h2>
        </motion.div>

        {/* Year-wise CGPA */}
        {hasYears && (
          <div className="mb-14">
            <h3 className="text-lg font-semibold text-white mb-6">
              Year-wise CGPA
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {yearData.map((item, index) => (
                <motion.div
                  key={item.id || index}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-cyan-500/30 transition-all"
                >
                  <p className="text-sm text-[#888] mb-4">
                    {item.year}
                  </p>
                  <h4 className="text-4xl font-bold text-white">
                    {item.cgpa}
                  </h4>
                  <p className="text-xs text-[#777] mt-2">CGPA</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Semester-wise SGPA */}
        {hasSemesters && (
          <div>
            <h3 className="text-lg font-semibold text-white mb-6">
              Semester-wise SGPA
            </h3>

            <div className="rounded-2xl border border-white/[0.06] overflow-hidden">
              <div className="grid grid-cols-2 bg-white/[0.04] px-5 py-4">
                <span className="text-xs font-semibold text-[#888] uppercase">
                  Semester
                </span>
                <span className="text-xs font-semibold text-[#888] uppercase text-right">
                  SGPA
                </span>
              </div>

              {semesterData.map((item, index) => (
                <div
                  key={item.id || index}
                  className="grid grid-cols-2 px-5 py-4 border-t border-white/[0.05] hover:bg-white/[0.03] transition-colors"
                >
                  <span className="text-sm text-white">
                    {item.semester}
                  </span>
                  <span className="text-sm font-semibold text-cyan-400 text-right">
                    {item.sgpa}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

export default AcademicGrades;
