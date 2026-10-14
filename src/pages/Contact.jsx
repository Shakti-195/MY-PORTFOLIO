import { motion } from 'framer-motion';
import ContactHeader from '../components/ContactAssets/ContactHeader';
import SocialConnect from '../components/ContactAssets/SocialConnect';
import ContactForm from '../components/ContactAssets/ContactForm';

function Contact() {
  return (
    <section id="contact" className="relative w-full py-24 lg:py-32 px-5" style={{ background: '#0A0A0A' }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
      
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-14">
          <div className="lg:col-span-2">
            <ContactHeader />
            <SocialConnect />
          </div>
          <div className="lg:col-span-3">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;