import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, Heart, Briefcase, Users, HandHeart, Play, X } from 'lucide-react';
import { churchService } from '../services/churchService';
import { FoundationProject } from '../types';

export function Foundation() {
  const [projects, setProjects] = useState<FoundationProject[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<{ url: string, title: string } | null>(null);
  const [selectedImage, setSelectedImage] = useState<{ url: string, title: string } | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await churchService.getFoundationProjects();
        setProjects(data);
      } catch (err) { console.error(err); }
    };
    fetchProjects();
  }, []);

  const getEmbedUrl = (url: string) => {
    if (url.includes('youtube.com/embed') || url.includes('supabase')) return url;
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[7].length === 11) ? match[7] : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  };

  return (
    <div className="pt-20 bg-[#0A0A0B] min-h-screen">
      <section className="h-[70vh] relative flex items-center justify-center text-white text-center bg-[#0A0A0B] border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
           <img src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=2000" alt="Giving" className="w-full h-full object-cover scale-105" />
           <div className="absolute inset-0 bg-[#0A0A0B]/60 backdrop-blur-[2px]"></div>
        </div>
        <div className="relative z-10 px-8 max-w-5xl space-y-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
             <div className="flex items-center justify-center gap-4 mb-4">
                <div className="h-px w-12 bg-[#C5A059]"></div>
                <span className="text-[#C5A059] text-[10px] uppercase tracking-[0.5em] font-bold">COMPASSION IN ACTION</span>
                <div className="h-px w-12 bg-[#C5A059]"></div>
             </div>
             <h1 className="text-6xl md:text-8xl font-display italic text-white tracking-tighter leading-[0.9]">
               Mbere Jackson <br/>
               <span className="text-[#C5A059]">Foundation</span>
             </h1>
             <p className="text-white/50 font-light text-xl leading-relaxed max-w-3xl mx-auto italic font-display mt-8">
               "Extending the healing hands of Christ through education, sustainable health, and radical generosity to the broken and forgotten."
             </p>
          </motion.div>
        </div>
      </section>

      <section className="py-24 px-8 max-w-5xl mx-auto border-b border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-16 items-center">
          <div className="md:col-span-4 p-8 bg-[#141416] border border-white/10 flex items-center justify-center aspect-square">
             <HandHeart className="h-16 w-16 text-[#C5A059]/40" />
          </div>
          <div className="md:col-span-8 space-y-8">
            <h2 className="text-2xl md:text-4xl font-display italic text-white/90 leading-snug">
               "We make a living by what we get, but we make a life by what we give."
            </h2>
            <p className="text-white/40 leading-relaxed text-lg font-light border-l border-[#C5A059]/30 pl-8 italic">
              Established to institutionalize the humanitarian works of Prophet, Evang. Mbere Jackson, we focus on providing scholarships to orphaned children, empowerment for widows, and rural healthcare initiatives across Akwa Ibom State.
            </p>
          </div>
        </div>
      </section>

      <section className="py-24 px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div className="space-y-2">
            <span className="text-[#C5A059] text-[10px] uppercase tracking-widest font-bold">COMMUNITY</span>
            <h2 className="text-4xl md:text-5xl font-display italic text-white tracking-tight">Active Projects</h2>
          </div>
          <p className="text-white/30 text-sm max-w-xs uppercase tracking-wider font-bold">Your contributions are reshaping destinies.</p>
        </div>

        {projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-white/10">
            {projects.map((project, i) => (
              <motion.div 
                key={project.id}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#0A0A0B] border-r border-b border-white/10 p-10 flex flex-col group hover:bg-[#141416] transition-all"
              >
                <div className="aspect-square bg-[#141416] border border-white/10 mb-8 overflow-hidden transition-all duration-700 relative">
                   <img 
                    src={project.imageUrl || 'https://images.unsplash.com/photo-1454165833767-027508496b4c?auto=format&fit=crop&q=80&w=1000'} 
                    alt={project.title} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                  />
                  {project.videoUrl && (
                    <button 
                      onClick={() => setSelectedVideo({ url: project.videoUrl!, title: project.videoTitle || project.title })}
                      className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <div className="h-16 w-16 bg-[#C5A059] rounded-full flex items-center justify-center transform scale-90 group-hover:scale-100 transition-transform">
                        <Play className="h-6 w-6 text-black fill-black" />
                      </div>
                    </button>
                  )}
                </div>
                <div className="flex-grow space-y-6">
                  <h3 className="text-2xl font-display italic text-white group-hover:text-[#C5A059] transition-colors">{project.title}</h3>
                  <p className="text-white/40 text-sm italic font-light line-clamp-3">{project.description}</p>
                  
                  <div className="space-y-3 pt-4">
                     <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-[#C5A059]">
                       <span>Raised: ₦{project.currentAmount.toLocaleString()}</span>
                       <span className="text-white/20">Goal: ₦{project.targetGoal.toLocaleString()}</span>
                     </div>
                     <div className="h-1.5 w-full bg-white/5 overflow-hidden">
                       <motion.div 
                         initial={{ width: 0 }}
                         whileInView={{ width: `${Math.min((project.currentAmount / project.targetGoal) * 100, 100)}%` }}
                         className="h-full bg-[#C5A059]"
                       />
                     </div>
                  </div>

                  {project.images && project.images.length > 0 && (
                    <div className="pt-6">
                       <p className="text-[8px] font-bold text-white/20 uppercase tracking-[0.3em] mb-3">Project Photos</p>
                       <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                          {project.images.map((img, idx) => (
                             <img 
                                key={idx} 
                                src={img} 
                                alt="" 
                                className="h-12 w-12 rounded-lg object-cover flex-shrink-0 opacity-40 hover:opacity-100 transition-opacity cursor-pointer border border-white/5" 
                                onClick={() => setSelectedImage({ url: img, title: `Project Detail: ${project.title}` } as any)}
                             />
                          ))}
                       </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-[#141416] border border-white/10">
             <p className="text-white/20 italic font-display text-2xl uppercase tracking-widest">Awaiting records...</p>
          </div>
        )}
      </section>

      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0A0B]/95 backdrop-blur-xl"
            onClick={() => setSelectedImage(null)}
          >
            <div 
              className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-[#141416] rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-6 right-6 z-10 p-3 bg-black/50 border border-white/10 rounded-full text-white hover:bg-white/10 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
              
              <div className="flex-grow overflow-auto flex items-center justify-center bg-black/40">
                <img src={selectedImage.url} alt="" className="max-w-full max-h-full object-contain" />
              </div>
              
              {selectedImage.title && (
                <div className="p-8 space-y-2">
                  <h3 className="text-2xl font-display italic text-white">{selectedImage.title}</h3>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0A0B]/95 backdrop-blur-xl"
            onClick={() => setSelectedVideo(null)}
          >
            <div 
              className="relative w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedVideo(null)}
                className="absolute top-6 right-6 z-10 p-3 bg-black/50 border border-white/10 rounded-full text-white hover:bg-white/10 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
              
              {selectedVideo.url.includes('supabase') ? (
                <video src={selectedVideo.url} controls autoPlay className="w-full h-full" />
              ) : (
                <iframe
                  src={getEmbedUrl(selectedVideo.url)}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="py-24 px-8 bg-[#1A1A1D] border-t border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12">
          {[
            { label: 'Children Schooled', value: '150+' },
            { label: 'Widows Empowered', value: '450+' },
            { label: 'Communities Reached', value: '12+' },
            { label: 'Lives Impacted', value: '2k+' }
          ].map((stat, i) => (
            <div key={i} className="space-y-4 text-center">
              <span className="block text-4xl md:text-6xl font-display text-[#C5A059] italic mb-2">{stat.value}</span>
              <span className="block text-[9px] uppercase tracking-[0.3em] text-white/30 font-bold">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
