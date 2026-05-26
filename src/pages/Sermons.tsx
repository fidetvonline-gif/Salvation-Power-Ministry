import { useState, useEffect } from 'react';
import { Play, Search, Filter, Calendar, User, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { churchService } from '../services/churchService';
import { Sermon } from '../types';
import { getYouTubeEmbedUrl, getYouTubeThumbnail } from '../lib/video';

export function Sermons() {
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedSermon, setSelectedSermon] = useState<Sermon | null>(null);

  useEffect(() => {
    const fetchSermons = async () => {
      try {
        const data = await churchService.getSermons(20);
        setSermons(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSermons();
  }, []);

  const getThumbnail = (sermon: Sermon) => {
    if (sermon.videoUrl && !sermon.videoUrl.includes('supabase')) {
       return getYouTubeThumbnail(sermon.videoUrl) || `https://images.unsplash.com/photo-1544717297-fa95b9ee9623?auto=format&fit=crop&q=80&w=800`;
    }
    return `https://images.unsplash.com/photo-1544717297-fa95b9ee9623?auto=format&fit=crop&q=80&w=800`;
  };

  const filteredSermons = sermons.filter(s => 
    s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.speaker.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getWatchUrl = (url: string | undefined | null) => {
    if (!url) return '#';
    if (url.includes('youtube.com') || url.includes('youtu.be')) return url;
    if (url.includes('supabase')) return url;
    // If it's just an ID
    if (url.length === 11 && /^[0-9A-Za-z_-]{11}$/.test(url)) {
      return `https://www.youtube.com/watch?v=${url}`;
    }
    return url;
  };

  return (
    <div className="pt-20 min-h-screen bg-[#0A0A0B]">
      <section className="py-24 px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="space-y-4">
            <span className="text-[#C5A059] text-[10px] uppercase tracking-[0.4em] font-bold">ARCHIVE</span>
            <h1 className="text-5xl md:text-7xl font-display italic text-white tracking-tight">Sermon Library</h1>
            <p className="text-white/40 font-light text-lg">Watch, listen and grow through the living word.</p>
          </div>
          
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 h-4 w-4" />
            <input 
              type="text" 
              placeholder="Search by title or speaker..." 
              className="w-full pl-12 pr-4 py-4 bg-[#141416] border border-white/10 text-white outline-none focus:border-[#C5A059]/50 transition-all text-xs tracking-wider uppercase font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-white/10">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="animate-pulse bg-[#141416] border-r border-b border-white/10 h-80"></div>
            ))}
          </div>
        ) : filteredSermons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-white/10">
            {filteredSermons.map((sermon, i) => (
              <motion.div 
                key={sermon.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedSermon(sermon)}
                className="bg-[#0A0A0B] border-r border-b border-white/10 p-8 group hover:bg-[#141416] transition-all cursor-pointer"
              >
                <div className="aspect-video bg-[#141416] border border-white/10 mb-8 relative overflow-hidden">
                   <img 
                    src={getThumbnail(sermon)} 
                    alt={sermon.title} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-30 group-hover:opacity-50 transition-all duration-700"
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity translate-y-4 group-hover:translate-y-0 duration-500">
                     <div className="h-12 w-12 bg-[#C5A059] rounded-full flex items-center justify-center shadow-2xl">
                        <Play fill="black" className="ml-1 h-5 w-5 text-black" />
                     </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#C5A059]">{sermon.category || 'GENERAL'}</span>
                  <h3 className="text-xl font-display italic text-white group-hover:text-[#C5A059] transition-colors">{sermon.title}</h3>
                  <div className="flex items-center gap-6 text-[10px] text-white/30 uppercase tracking-widest font-bold font-mono">
                    <span className="flex items-center"><User className="mr-2 h-3 w-3" /> {sermon.speaker}</span>
                    <span className="flex items-center"><Calendar className="mr-2 h-3 w-3" /> {new Date(sermon.date).toLocaleDateString()}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-40 border border-white/10 bg-[#141416]">
            <p className="text-white/20 italic font-display text-2xl uppercase tracking-widest">No results found.</p>
          </div>
        )}
      </section>

      {/* Video Modal */}
      <AnimatePresence>
        {selectedSermon && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-12 bg-[#0A0A0B]/95 backdrop-blur-xl"
            onClick={() => setSelectedSermon(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="relative w-full max-w-6xl bg-[#141416] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl flex flex-col md:flex-row"
            >
              <button 
                onClick={() => setSelectedSermon(null)}
                className="absolute top-6 right-6 z-10 p-3 bg-black/50 border border-white/10 rounded-full text-white hover:bg-white/10 transition-all"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="w-full md:w-2/3 aspect-video md:aspect-auto bg-black">
                {selectedSermon.videoUrl?.includes('supabase') ? (
                  <video 
                    src={selectedSermon.videoUrl} 
                    controls 
                    autoPlay
                    className="w-full h-full object-contain"
                  />
                ) : getYouTubeEmbedUrl(selectedSermon.videoUrl) ? (
                  <iframe 
                    src={getYouTubeEmbedUrl(selectedSermon.videoUrl)!}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center space-y-4 p-8 text-center text-white/20">
                    <Play className="h-12 w-12" />
                    <p className="text-sm font-display italic">No video stream available</p>
                  </div>
                )}
              </div>

              <div className="w-full md:w-1/3 p-12 flex flex-col justify-between space-y-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-[#C5A059] text-[10px] font-bold uppercase tracking-[0.3em]">{selectedSermon.category || 'General'}</span>
                    <h2 className="text-4xl font-display italic text-white tracking-tight leading-tight">{selectedSermon.title}</h2>
                  </div>
                  <div className="flex flex-col gap-4 text-[10px] font-bold text-white/30 uppercase tracking-widest font-mono">
                    <span className="flex items-center gap-3"><User className="h-4 w-4 text-[#C5A059]" /> {selectedSermon.speaker}</span>
                    <span className="flex items-center gap-3"><Calendar className="h-4 w-4 text-[#C5A059]" /> {new Date(selectedSermon.date).toLocaleDateString()}</span>
                  </div>
                  <div className="h-px w-10 bg-white/10"></div>
                  <p className="text-white/40 font-light text-sm leading-relaxed italic">{selectedSermon.summary || 'No summary available for this message.'}</p>
                </div>

                <div className="pt-8 border-t border-white/5 flex flex-col gap-4">
                   <a 
                    href={getWatchUrl(selectedSermon.videoUrl)} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold text-white hover:bg-white/10 transition-all uppercase tracking-widest"
                   >
                     <img src="https://www.youtube.com/s/desktop/2821213f/img/favicon_32x32.png" className="w-4 h-4" alt="" />
                     Watch on YouTube
                   </a>
                   <p className="text-[8px] font-bold text-white/10 uppercase tracking-[0.4em]">Salvation Power Ministry Archive</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
