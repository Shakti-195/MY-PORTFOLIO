import { motion } from 'framer-motion';

function ContactHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="space-y-4 mb-8"
    >
      <p className="text-indigo-400 text-sm font-medium tracking-wider uppercase font-display">Contact</p>
      <h2 className="text-3xl sm:text-4xl font-bold text-white font-display tracking-tight leading-[1.1]">
        Let's{' '}
        <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">talk.</span>
      </h2>
      <p className="text-[#888] text-base leading-relaxed max-w-md">
        Have a project in mind or want to discuss opportunities? Drop a message or find me on my socials.
      </p>
    </motion.div>
  );
}

export default ContactHeader;