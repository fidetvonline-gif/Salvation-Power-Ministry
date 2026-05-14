import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, MapPin, Search, Clock, ArrowRight } from 'lucide-react';
import { churchService } from '../services/churchService';
import { ChurchEvent } from '../types';

export function Events() {
  const [events, setEvents] = useState<ChurchEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await churchService.getEvents();
        setEvents(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="pt-20 min-h-screen bg-[#0A0A0B]">
      <section className="py-24 border-b border-white/10 relative overflow-hidden px-8">
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
             <span className="text-[#C5A059] text-[10px] uppercase tracking-[0.4em] font-bold">CALENDAR</span>
            <h1 className="text-5xl md:text-7xl font-display italic text-white tracking-tight leading-tight">Upcoming Events</h1>
            <p className="text-white/40 font-light text-lg max-w-xl">
              Join us for services, conferences, and community gatherings in Essien Udim and surrounding areas.
            </p>
          </motion.div>
        </div>
        <div className="absolute top-0 right-0 p-20 opacity-5">
           <Calendar className="h-96 w-96 text-[#C5A059]" />
        </div>
      </section>

      <section className="py-24 px-8 max-w-7xl mx-auto">
        {loading ? (
          <div className="space-y-12">
            {[1,2,3].map(i => (
              <div key={i} className="animate-pulse flex flex-col md:flex-row gap-8 bg-[#141416] p-8 h-64 border border-white/10"></div>
            ))}
          </div>
        ) : events.length > 0 ? (
          <div className="space-y-12">
            {events.map((event, i) => (
              <motion.div 
                key={event.id}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#0A0A0B] flex flex-col md:flex-row border border-white/10 overflow-hidden group hover:bg-[#141416] transition-all"
              >
                <div className="w-full md:w-1/3 aspect-[4/3] md:aspect-auto overflow-hidden border-r border-white/10">
                   <img 
                    src={event.imageUrl || 'https://images.unsplash.com/photo-1510076857177-7470076d4098?auto=format&fit=crop&q=80&w=1000'} 
                    alt={event.title} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-50 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700" 
                  />
                </div>
                <div className="w-full md:w-2/3 p-8 md:p-12 flex flex-col justify-between space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 text-[#C5A059] font-bold text-[9px] uppercase tracking-[0.2em]">
                       <span>{new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                    <h3 className="text-3xl font-display italic text-white group-hover:text-[#C5A059] transition-colors">{event.title}</h3>
                    <p className="text-white/40 leading-relaxed font-light text-sm">{event.description}</p>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-8 border-t border-white/5">
                    <div className="space-y-3">
                       <div className="flex items-center text-white/40 text-[10px] uppercase tracking-widest font-bold">
                          <MapPin className="mr-3 h-3 w-3 text-[#C5A059]" /> {event.location}
                       </div>
                       <div className="flex items-center text-white/40 text-[10px] uppercase tracking-widest font-bold">
                          <Clock className="mr-3 h-3 w-3 text-[#C5A059]" /> {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                       </div>
                    </div>
                    {event.registrationLink ? (
                      <a href={event.registrationLink} className="btn-primary flex-shrink-0">
                        REGISTER NOW
                      </a>
                    ) : (
                      <button className="px-6 py-3 border border-[#C5A059]/30 text-[#C5A059] text-[10px] font-bold tracking-widest uppercase hover:bg-[#C5A059] hover:text-black transition-all">
                        FREE ADMISSION
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 border border-white/10 bg-[#141416]">
             <Calendar className="h-10 w-10 mx-auto mb-4 text-white/10" />
             <p className="text-white/20 italic font-display text-xl uppercase tracking-widest">No scheduled events.</p>
          </div>
        )}
      </section>

      {/* Weekly Programs List */}
      <section className="py-24 px-8 bg-[#141416] border-t border-white/10">
        <div className="max-w-4xl mx-auto">
           <h2 className="text-[#C5A059] text-[10px] uppercase tracking-widest text-center mb-16 font-bold flex items-center justify-center gap-4">
              <span className="w-12 h-px bg-[#C5A059]"></span> WEEKLY FELLOWSHIPS <span className="w-12 h-px bg-[#C5A059]"></span>
           </h2>
           <div className="space-y-0 border-t border-l border-white/10">
              {[
                { day: 'Sundays', time: '8:00 AM', name: 'Divine Dominion Service' },
                { day: 'Wednesdays', time: '5:00 PM', name: 'Solution Hour / Midweek Service' },
                { day: 'Saturdays', time: '4:00 PM', name: 'Youth / Choir Practice' },
              ].map((p, i) => (
                <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-8 border-r border-b border-white/10 hover:bg-[#0A0A0B] transition-colors group">
                   <div className="space-y-2">
                      <h4 className="font-display italic text-2xl text-white group-hover:text-[#C5A059] transition-colors">{p.name}</h4>
                      <p className="text-[9px] uppercase font-bold tracking-widest text-white/30">{p.day}</p>
                   </div>
                   <div className="mt-6 sm:mt-0 px-6 py-2 border border-white/10 text-[#C5A059] font-mono text-[11px] font-bold tracking-wider">
                      {p.time}
                   </div>
                </div>
              ))}
           </div>
        </div>
      </section>
    </div>
  );
}
