import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { churchService } from '../services/churchService';
import { Testimony } from '../types';

export function TestimoniesDisplay() {
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);

  useEffect(() => {
    churchService.getTestimonies(3).then(setTestimonies);
  }, []);

  if (testimonies.length === 0) return null;

  return (
    <section className="py-24 px-8 border-b border-white/10 bg-[#1A1A1D]/20">
      <div className="max-w-7xl mx-auto space-y-16">
        <div className="flex flex-col items-center text-center space-y-4">
            <span className="text-[#C5A059] text-[10px] uppercase font-bold tracking-[0.4em]">HEAR THE GOOD NEWS</span>
            <h2 className="text-4xl md:text-6xl font-display italic text-white tracking-tight">Testimonies</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonies.map((testimony) => (
            <motion.div
              key={testimony.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="bg-[#141416] p-8 rounded-[32px] border border-white/10 space-y-4 shadow-lg hover:border-[#C5A059]/30 transition-colors"
            >
              <p className="text-[#C5A059] uppercase text-[10px] tracking-widest font-bold">{testimony.title}</p>
              <p className="text-white/70 italic leading-relaxed min-h-[120px]">"{testimony.body.length > 150 ? `${testimony.body.substring(0, 150)}...` : testimony.body}"</p>
              <p className="text-white/40 text-[10px] uppercase tracking-widest border-t border-white/5 pt-4">— {testimony.name}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
