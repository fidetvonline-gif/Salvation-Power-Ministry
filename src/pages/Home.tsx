import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Calendar, Heart, ArrowRight, Video, Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { churchService } from '../services/churchService';
import { Sermon, ChurchEvent, Devotional, ChurchInfo, ImageGalleryItem } from '../types';
import { TestimoniesDisplay } from '../components/TestimoniesDisplay';
import { getYouTubeThumbnail } from '../lib/video';

export function Home() {
  const [latestSermon, setLatestSermon] = useState<Sermon | null>(null);
  const [upcomingEvents, setUpcomingEvents] = useState<ChurchEvent[]>([]);
  const [devotional, setDevotional] = useState<Devotional | null>(null);
  const [churchInfo, setChurchInfo] = useState<ChurchInfo | null>(null);
  const [galleryImages, setGalleryImages] = useState<ImageGalleryItem[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        churchService.getChurchInfo().then(setChurchInfo);

        const sermons = await churchService.getSermons(1);
        if (sermons.length > 0) setLatestSermon(sermons[0]);

        const events = await churchService.getEvents();
        setUpcomingEvents(events.slice(0, 3));

        const dev = await churchService.getLatestDevotional();
        setDevotional(dev);

        const gallery = await churchService.getGalleryImages();
        setGalleryImages(gallery.slice(0, 4));
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="pt-20 bg-[#0A0A0B]">
      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[calc(100vh-160px)] border-b border-white/10">
        
        {/* Left Section: Hero & Welcome */}
        <section className="col-span-1 md:col-span-7 p-8 md:p-20 flex flex-col justify-center border-r border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 hidden md:block">
            <p className="text-[10px] text-white/20 uppercase tracking-[0.4em] font-bold" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
              UKANA ONUK • AKWA IBOM
            </p>
          </div>
          {/* Subtle background image of the Apostle */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
            <img 
              src={churchInfo?.founderImageUrl || "https://images.unsplash.com/photo-1542385151-efd582482345?auto=format&fit=crop&q=80&w=1200"} 
              className="w-full h-full object-cover grayscale"
              alt=""
            />
          </div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative z-10"
          >
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[#C5A059] text-xs uppercase tracking-[0.3em] font-bold">MIRACLE & DELIVERANCE CHURCH</span>
              <div className="h-px w-12 bg-[#C5A059]/30"></div>
            </div>
            <h2 className="text-6xl md:text-8xl font-display leading-[0.9] mb-8 text-white italic tracking-tighter">
              Experience the <br/><span className="not-italic font-bold text-[#C5A059]">Authentic <br/>Power</span>
            </h2>
            <div className="space-y-6 max-w-lg mb-10">
              <p className="text-xl text-white/60 leading-relaxed font-light italic font-display">
                "Whatever God directs you to His Church, that's the end of your predicaments."
              </p>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full border border-[#C5A059]/30 overflow-hidden bg-white/5">
                  <img src={churchInfo?.founderImageUrl || "https://images.unsplash.com/photo-1542385151-efd582482345?auto=format&fit=crop&q=80&w=100"} className="w-full h-full object-cover" alt="Mbere Jackson" />
                </div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-white/30">— Prophet, Evang. Mbere Jackson</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/live" className="btn-primary text-center px-10 py-5">WATCH LIVE BROADCAST</Link>
              <Link to="/about" className="btn-secondary text-center px-10 py-5">MEET OUR FOUNDER</Link>
            </div>
          </motion.div>
          
          {/* Background Decorative Element */}
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-[#C5A059]/5 blur-[120px] rounded-full pointer-events-none"></div>
        </section>

        {/* Right Section: Feature Grid */}
        <section className="col-span-1 md:col-span-5 flex flex-col bg-[#0A0A0B]">
          
          {/* Daily Devotional */}
          <div className="flex-1 p-10 bg-[#141416] border-b border-white/10 flex flex-col justify-center group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Bookmark className="h-24 w-24 text-white" />
            </div>
            <h3 className="text-[#C5A059] text-[10px] uppercase tracking-widest mb-6 font-bold flex items-center">
              <span className="w-8 h-px bg-[#C5A059] mr-3"></span> DAILY PROMISE
            </h3>
            {devotional ? (
              <div className="space-y-4">
                <p className="text-xl md:text-2xl font-display italic text-white/90 leading-snug">
                  "{devotional.bibleVerse.split('-')[0].trim()}"
                </p>
                <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold font-mono">
                  {devotional.bibleVerse.split('-')[1]?.trim() || 'Scripture'} • MBERE JACKSON
                </p>
              </div>
            ) : (
              <div className="animate-pulse space-y-4">
                <p className="text-lg text-white/40 font-display italic">"One word from Him must change your life forever."</p>
                <p className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#C5A059]/40">Miracle Working God</p>
              </div>
            )}
          </div>

          {/* Service Times */}
          <div className="flex-1 p-10 bg-[#0A0A0B] border-b border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-[#C5A059] text-[10px] uppercase tracking-widest mb-6 font-bold flex items-center">
                <span className="w-8 h-px bg-[#C5A059] mr-3"></span> WEEKLY FELLOWSHIPS
              </h3>
              <ul className="text-[11px] space-y-4 text-white/60 font-medium">
                <li><span className="text-white block font-bold mb-1 uppercase tracking-wider">Counseling</span> Mondays • Morning Sessions</li>
                <li><span className="text-white block font-bold mb-1 uppercase tracking-wider">Prophetic Encounter</span> Wednesdays • 10:00 AM - 04:00 PM</li>
                <li><span className="text-white block font-bold mb-1 uppercase tracking-wider">Counseling</span> Saturdays • Morning Sessions</li>
              </ul>
            </div>
            <div className="sm:border-l border-white/10 sm:pl-8">
              <h3 className="text-[#C5A059] text-[10px] uppercase tracking-widest mb-6 font-bold flex items-center">
                <span className="w-8 h-px bg-[#C5A059] mr-3"></span> NEXT EVENT
              </h3>
              {upcomingEvents.length > 0 ? (
                <div>
                  <p className="text-sm text-white font-display italic mb-2">{upcomingEvents[0].title}</p>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest">{new Date(upcomingEvents[0].date).toLocaleDateString()} • {upcomingEvents[0].location}</p>
                  <Link to="/events" className="mt-4 inline-block text-[10px] text-[#C5A059] uppercase tracking-widest font-bold border-b border-[#C5A059]/30 pb-0.5 hover:border-[#C5A059] transition-all">DETAILS</Link>
                </div>
              ) : (
                <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">No upcoming events</p>
              )}
            </div>
          </div>

          {/* Rev Jackson Foundation */}
          <div className="flex-1 p-10 bg-[#1A1A1D] flex items-center gap-8 group">
            <div className="w-24 h-24 bg-[#0A0A0B] border border-[#C5A059]/30 flex-shrink-0 relative overflow-hidden flex items-center justify-center p-4">
               <div className="absolute inset-0 bg-[#C5A059]/5 group-hover:bg-[#C5A059]/10 transition-colors"></div>
               <Heart className="h-8 w-8 text-[#C5A059]/40 relative z-10" />
            </div>
            <div className="space-y-3">
              <h3 className="text-[#C5A059] text-[10px] uppercase tracking-widest mb-1 font-bold">THE FOUNDATION</h3>
              <p className="text-xs text-white/60 leading-relaxed italic font-light">
                Empowering the vulnerable in Ukana Onuk and beyond through education and healthcare.
              </p>
              <Link to="/foundation" className="inline-block px-5 py-2 bg-white/5 border border-white/10 text-[9px] text-white uppercase tracking-widest font-bold hover:bg-white/10 transition-all">SUPPORT THE MISSION</Link>
            </div>
          </div>

        </section>
      </div>

      {/* Latest Sermon Section */}
      <section className="py-24 px-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
          <div className="w-full md:w-1/2">
             <div className="aspect-video bg-[#141416] border border-white/10 relative overflow-hidden group rounded-3xl">
                <img 
                  src={(latestSermon?.videoUrl && !latestSermon.videoUrl.includes('supabase')) ? (getYouTubeThumbnail(latestSermon.videoUrl) || "https://images.unsplash.com/photo-1544717305-27a734ef1904?auto=format&fit=crop&q=80&w=1200") : "https://images.unsplash.com/photo-1544717305-27a734ef1904?auto=format&fit=crop&q=80&w=1200"} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-60 transition-all duration-700 group-hover:scale-105 group-hover:opacity-80"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Link to="/sermons" className="h-20 w-20 bg-[#C5A059] rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-2xl">
                    <Play fill="black" className="ml-1 h-8 w-8 text-black" />
                  </Link>
                </div>
             </div>
          </div>
          <div className="w-full md:w-1/2 space-y-6">
            <span className="text-[#C5A059] text-[10px] uppercase tracking-widest font-bold">LATEST MESSAGE</span>
            <h2 className="text-3xl md:text-5xl font-display italic text-white leading-tight">
              {latestSermon?.title || "Divine Dominion and Grace"}
            </h2>
            <p className="text-white/40 font-light text-lg italic">
              {latestSermon?.summary || "Discover the principles of walking in God's power and occupying your territory through faith."}
            </p>
            <div className="pt-4">
              <Link to="/sermons" className="btn-secondary inline-block">VIEW ALL SERMONS</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonies Section */}
      <TestimoniesDisplay />

      {/* Visual Archive Preview */}
      <section className="py-24 px-8 bg-[#141416]/30 border-b border-white/10">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="space-y-4">
              <span className="text-[#C5A059] text-[10px] uppercase font-bold tracking-[0.4em]">VISUAL ARCHIVE</span>
              <h2 className="text-4xl md:text-6xl font-display italic text-white tracking-tight">Gallery</h2>
            </div>
            <Link to="/gallery" className="btn-secondary">EXPLORE ALL MEDIA</Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {galleryImages.length > 0 ? (
              galleryImages.map((image, i) => (
                <motion.div
                  key={image.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Link to="/gallery" className="aspect-square block bg-[#141416] border border-white/10 rounded-[32px] overflow-hidden group relative">
                    <img 
                      src={image.url} 
                      alt={image.title || 'Church Gallery Image'} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-all duration-700 group-hover:scale-110"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=80&w=800';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                      <p className="text-white font-display italic text-lg truncate">{image.title || 'Church Life'}</p>
                    </div>
                  </Link>
                </motion.div>
              ))
            ) : (
              [1, 2, 3, 4].map(i => (
                <div key={i} className="aspect-square bg-[#141416] border border-white/5 rounded-[32px] animate-pulse"></div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
