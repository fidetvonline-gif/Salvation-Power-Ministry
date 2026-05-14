import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Search, X } from 'lucide-react';
import { churchService } from '../services/churchService';
import { Sermon, ChurchEvent, Devotional, FoundationProject, ChurchInfo, VideoGalleryItem, ImageGalleryItem } from '../types';

export function Gallery() {
  const [videos, setVideos] = useState<VideoGalleryItem[]>([]);
  const [images, setImages] = useState<ImageGalleryItem[]>([]);
  const [activeGallery, setActiveGallery] = useState<'videos' | 'images'>('images');
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<VideoGalleryItem | null>(null);
  const [selectedImage, setSelectedImage] = useState<ImageGalleryItem | null>(null);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const [vData, iData] = await Promise.all([
          churchService.getVideos(),
          churchService.getGalleryImages()
        ]);
        setVideos(vData);
        setImages(iData);
      } catch (err) {
        console.error('Error fetching gallery:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const getEmbedUrl = (url: string) => {
    if (url.includes('youtube.com/embed') || url.includes('supabase')) return url;
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[7].length === 11) ? match[7] : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  };

  return (
    <div className="pt-20 min-h-screen bg-[#0A0A0B]">
      <section className="py-24 px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8 text-center md:text-left">
          <div className="space-y-4">
            <span className="text-[#C5A059] text-[10px] uppercase tracking-[0.4em] font-bold">VISUAL ARCHIVE</span>
            <h1 className="text-5xl md:text-7xl font-display italic text-white tracking-tight">Gallery</h1>
          </div>
          
          <div className="flex bg-[#141416] p-1 rounded-2xl border border-white/5 self-center md:self-end">
            <button 
              onClick={() => setActiveGallery('images')}
              className={`px-8 py-3 rounded-xl text-xs font-bold tracking-widest transition-all ${activeGallery === 'images' ? 'bg-[#C5A059] text-black' : 'text-white/40 hover:text-white'}`}
            >
              IMAGES
            </button>
            <button 
              onClick={() => setActiveGallery('videos')}
              className={`px-8 py-3 rounded-xl text-xs font-bold tracking-widest transition-all ${activeGallery === 'videos' ? 'bg-[#C5A059] text-black' : 'text-white/40 hover:text-white'}`}
            >
              VIDEOS
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="animate-pulse bg-[#141416] border border-white/5 h-64 rounded-2xl"></div>
            ))}
          </div>
        ) : activeGallery === 'videos' ? (
          videos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {videos.map((video, i) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelectedVideo(video)}
                  className="group cursor-pointer"
                >
                  <div className="aspect-video bg-[#141416] border border-white/10 rounded-2xl overflow-hidden relative mb-4">
                    <img
                      src={video.thumbnailUrl || 'https://images.unsplash.com/photo-1544717297-fa95b9ee9623?auto=format&fit=crop&q=80&w=800'}
                      alt={video.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-all duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-12 w-12 bg-[#C5A059] rounded-full flex items-center justify-center shadow-2xl transition-transform group-hover:scale-110">
                        <Play fill="black" className="ml-1 h-5 w-5 text-black" />
                      </div>
                    </div>
                  </div>
                  <h3 className="text-white font-display italic text-lg line-clamp-1">{video.title}</h3>
                  {video.description && <p className="text-white/30 text-xs mt-2 line-clamp-2">{video.description}</p>}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-40 border border-dashed border-white/10 bg-[#141416]/50 rounded-[40px]">
               <p className="text-white/20 italic font-display text-2xl uppercase tracking-widest">No gallery videos yet.</p>
            </div>
          )
        ) : (
          images.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {images.map((image, i) => (
                <motion.div
                  key={image.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelectedImage(image)}
                  className="aspect-square bg-[#141416] border border-white/10 rounded-2xl overflow-hidden cursor-pointer group relative"
                >
                  <img
                    src={image.url}
                    alt={image.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                    <p className="text-white font-display italic text-lg truncate">{image.title || 'Church Life'}</p>
                    {image.description && <p className="text-white/40 text-[10px] mt-1 truncate">{image.description}</p>}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-40 border border-dashed border-white/10 bg-[#141416]/50 rounded-[40px]">
               <p className="text-white/20 italic font-display text-2xl uppercase tracking-widest">No gallery images yet.</p>
            </div>
          )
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
              
              {(selectedImage.title || selectedImage.description) && (
                <div className="p-8 space-y-2">
                  <h3 className="text-2xl font-display italic text-white">{selectedImage.title}</h3>
                  <p className="text-white/40 leading-relaxed italic">{selectedImage.description}</p>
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
          >
            <div className="relative w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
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
                  src={getEmbedUrl(selectedVideo.url)!}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
