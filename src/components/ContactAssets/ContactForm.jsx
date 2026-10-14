import { motion } from 'framer-motion';
import { useState, useRef } from 'react';
import emailjs from '@emailjs/browser';

function ContactForm() {
  const form = useRef();
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState('');

  const sendEmail = (e) => {
    e.preventDefault();
    setIsSending(true);

    const SERVICE_ID = "service_8klsjsl";
    const TEMPLATE_ID = "template_fhp51j8";
    const PUBLIC_KEY = "QwbUX9gWLFmZABxGb";

    emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, form.current, PUBLIC_KEY)
      .then((result) => {
          setStatus('success');
          form.current.reset();
      }, (error) => {
          setStatus('error');
      })
      .finally(() => {
          setIsSending(false);
          setTimeout(() => setStatus(''), 5000);
      });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 lg:p-10"
    >
      <form ref={form} onSubmit={sendEmail} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label htmlFor="contact-name" className="text-xs font-medium text-[#888] uppercase tracking-wider ml-1">Full Name</label>
            <input 
              id="contact-name"
              name="name"
              type="text" 
              required
              placeholder="Your Name" 
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500/40 transition-all placeholder:text-[#555]" 
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="contact-email" className="text-xs font-medium text-[#888] uppercase tracking-wider ml-1">Email</label>
            <input 
              id="contact-email"
              name="email"
              type="email" 
              required
              placeholder="your@email.com" 
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500/40 transition-all placeholder:text-[#555]" 
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <label htmlFor="contact-subject" className="text-xs font-medium text-[#888] uppercase tracking-wider ml-1">Subject</label>
          <input 
            id="contact-subject"
            name="title"
            type="text" 
            required
            placeholder="Regarding Project" 
            className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500/40 transition-all placeholder:text-[#555]" 
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="contact-message" className="text-xs font-medium text-[#888] uppercase tracking-wider ml-1">Message</label>
          <textarea 
            id="contact-message"
            name="message"
            required
            rows="4" 
            placeholder="Write your message..." 
            className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500/40 transition-all resize-none placeholder:text-[#555]"
          ></textarea>
        </div>

        <button 
          disabled={isSending}
          type="submit"
          className={`w-full py-3 font-medium text-sm rounded-xl transition-all duration-200 ${
            isSending ? 'bg-[#1A1A1A] cursor-not-allowed text-[#555]' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_2px_16px_rgba(99,102,241,0.2)] active:scale-[0.99]'
          }`}
        >
          {isSending ? 'Sending...' : 'Send Message'}
        </button>

        {status === 'success' && (
          <motion.p initial={{opacity:0}} animate={{opacity:1}} className="text-center text-emerald-400 text-xs font-medium mt-2">
            ✓ Message sent successfully
          </motion.p>
        )}
        {status === 'error' && (
          <motion.p initial={{opacity:0}} animate={{opacity:1}} className="text-center text-rose-400 text-xs font-medium mt-2">
            Failed to send. Please try again.
          </motion.p>
        )}
      </form>
    </motion.div>
  );
}

export default ContactForm;