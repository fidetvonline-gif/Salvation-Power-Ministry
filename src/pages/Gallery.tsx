import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Search, X } from 'lucide-react';
import { churchService } from '../services/churchService';
import { Sermon, ChurchEvent, Devotional, FoundationProject, ChurchInfo, VideoGalleryItem, ImageGalleryItem } from '../types';

import { getEmbedUrl } from '../lib/video';

export function Gallery() {
  const [videos, setVideos] = useState<VideoGalleryItem[]>([]);
  const [images, setImages] = useState<ImageGalleryItem[]>([]);
  const [activeGallery, setActiveGallery] = useState<'videos' | 'images'>('images');
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<VideoGalleryItem | null>(null);
  const [selectedImage, setSelectedImage] = useState<ImageGalleryItem | null>(null);

  useEffect(() => {
    const fetchGallery = async () => {
      setLoading(true);
      try {
        console.log('Fetching Gallery Data...');
        const [videosRes, imagesRes] = await Promise.allSettled([
          churchService.getVideos(),
          churchService.getGalleryImages()
        ]);
        
        if (videosRes.status === 'fulfilled') {
          setVideos(videosRes.value);
        } else {
          console.error('Video fetch failed:', videosRes.reason);
        }

        if (imagesRes.status === 'fulfilled') {
          console.log('Images fetched successfully:', imagesRes.value.length);
          setImages(imagesRes.value);
        } else {
          console.error('Image fetch failed:', imagesRes.reason);
        }
      } catch (err) {
        console.error('Critical gallery fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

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
            <button 
              onClick={() => {
                setLoading(true);
                window.location.reload(); 
              }}
              className="ml-2 px-4 py-3 rounded-xl text-white/20 hover:text-[#C5A059] transition-all"
              title="Refresh Gallery"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="aspect-square animate-pulse bg-[#141416] border border-white/5 rounded-2xl"></div>
            ))}
          </div>
        )}

        {!loading && activeGallery === 'images' && (
          images.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-in fade-in duration-700">
              {images.map((image, i) => (
                <div
                  key={image.id}
                  onClick={() => setSelectedImage(image)}
                  className="aspect-square bg-[#141416] border border-white/10 rounded-2xl overflow-hidden cursor-pointer group relative"
                >
                  <img
                    src={image.url}
                    alt={image.title || 'Church life'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-700 group-hover:scale-110"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=80&w=800';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                    <p className="text-white font-display italic text-lg truncate">{image.title || 'Church Life'}</p>
                    {image.description && <p className="text-white/40 text-[10px] mt-1 truncate">{image.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-40 border border-dashed border-white/10 bg-[#141416]/50 rounded-[40px]">
               <p className="text-white/20 italic font-display text-2xl uppercase tracking-widest">No visual archive items found.</p>
               <p className="text-white/10 text-xs mt-4">Check the admin panel to upload images to the gallery.</p>
            </div>
          )
        )}

        {!loading && activeGallery === 'videos' && (
          videos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in duration-700">
              {videos.map((video, i) => (
                <div
                  key={video.id}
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
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-40 border border-dashed border-white/10 bg-[#141416]/50 rounded-[40px]">
               <p className="text-white/20 italic font-display text-2xl uppercase tracking-widest">No gallery videos found.</p>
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
                <img 
                  src={selectedImage.url} 
                  alt="" 
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full object-contain" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=80&w=800';
                  }}
                />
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
                <div className="w-full h-full relative group">
                  <iframe
                    src={getEmbedUrl(selectedVideo.url)!}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                  <div className="absolute animate-in fade-in slide-in-from-bottom-4 duration-500 bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a 
                      href={getWatchUrl(selectedVideo.url)} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-6 py-3 bg-black/80 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-bold text-white flex items-center gap-2 hover:bg-[#C5A059] hover:text-black transition-all"
                    >
                      WATCH ON YOUTUBE
                    </a>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
