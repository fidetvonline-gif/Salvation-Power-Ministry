import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Video, Radio, Bell, Calendar, Clock, Share2, Users } from 'lucide-react';
import { churchService } from '../services/churchService';
import { ChurchInfo } from '../types';

import { getEmbedUrl } from '../lib/video';

export function Live() {
  const [churchInfo, setChurchInfo] = useState<ChurchInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    churchService.getChurchInfo().then(info => {
      setChurchInfo(info);
      setLoading(false);
    });
  }, []);

  return (
    <div className="pt-20 bg-[#0A0A0B] min-h-screen">
      <section className="py-24 px-8 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Player Section */}
          <div className="w-full lg:w-2/3">
             <div className="bg-[#141416] border border-white/10 aspect-video relative group overflow-hidden">
                {loading ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-12 w-12 border-4 border-[#C5A059] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (churchInfo?.liveStreamUrl && churchInfo.liveStreamUrl.trim() !== '') ? (
                  <div className="w-full h-full relative group">
                    <iframe 
                      src={getEmbedUrl(churchInfo.liveStreamUrl)!}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                    <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <a 
                        href={churchInfo.liveStreamUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-6 py-3 bg-black/80 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-bold text-white flex items-center gap-2 hover:bg-[#ff0000] transition-all"
                      >
                        VIEW ON YOUTUBE
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6 p-8 text-center">
                     <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center animate-pulse">
                        <Video className="h-8 w-8 text-white/20" />
                     </div>
                     <div className="space-y-4">
                       <h2 className="text-3xl font-display italic text-white leading-tight">Broadcast Offline</h2>
                       <p className="text-white/30 text-[10px] max-w-md mx-auto uppercase tracking-widest font-bold">Join us for our next Prophetic Encounter on Wednesday @ 10:00 AM</p>
                     </div>
                  </div>
                )}
             </div>
             
             <div className="mt-12 space-y-4">
                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/10 pb-8">
                   <div className="space-y-2">
                      <h1 className="text-3xl md:text-4xl font-display italic text-white tracking-tight">Prophetic Encounter</h1>
                      <p className="text-[#C5A059] text-[10px] uppercase tracking-widest font-bold">UKANA ONUK HEADQUARTERS • PROPHET MBERE JACKSON</p>
                   </div>
                   <div className="flex items-center gap-8 text-[10px] text-white/30 uppercase tracking-widest font-bold font-mono">
                      <div className="flex items-center"><Users className="mr-2 h-4 w-4 text-[#C5A059]" /> 1,240 Watching</div>
                      <button className="flex items-center hover:text-white transition-colors"><Share2 className="mr-2 h-4 w-4 text-[#C5A059]" /> Share</button>
                   </div>
                </div>
             </div>
          </div>

          {/* Sidebar Section */}
          <div className="w-full lg:w-1/4 space-y-12">
             <div className="bg-[#141416] border border-white/10 p-8 flex flex-col h-[500px]">
                <h3 className="text-[#C5A059] text-[10px] uppercase tracking-widest font-bold mb-8 flex items-center gap-4">
                  <span className="w-8 h-px bg-[#C5A059]"></span> LIVE CHAT
                </h3>
                <div className="flex-1 overflow-y-auto space-y-6 mb-8 pr-2 custom-scrollbar">
                   <div className="text-white/20 italic text-center py-20 text-xs font-light font-display">
                      Welcome to the live fellowship. <br/>Share your testimony and stay blessed.
                   </div>
                </div>
                <div className="relative">
                   <input 
                    type="text" 
                    placeholder="Type a blessing..." 
                    className="w-full px-4 py-4 bg-[#0A0A0B] border border-white/5 text-white text-xs outline-none focus:border-[#C5A059]/30 transition-all font-light" 
                  />
                  <button className="absolute right-4 top-1/2 -translate-y-1/2 text-[#C5A059] text-[10px] font-bold tracking-widest">SEND</button>
                </div>
             </div>

             <div className="bg-[#1A1A1D] border border-white/10 p-8 space-y-6 group">
                <div className="flex items-center justify-between">
                   <h4 className="text-[10px] text-white uppercase tracking-widest font-bold">Notifications</h4>
                   <Bell className="h-4 w-4 text-[#C5A059] group-hover:rotate-12 transition-transform" />
                </div>
                <p className="text-white/40 text-xs leading-relaxed font-light italic">Subscribe to receive alerts when Prophet Mbere Jackson goes live.</p>
                <button className="w-full btn-primary text-[10px]">
                   NOTIFY ME
                </button>
             </div>
          </div>
        </div>
      </section>

      {/* Program Schedule */}
      <section className="py-24 px-8 bg-[#0A0A0B] border-t border-white/10">
        <div className="max-w-4xl mx-auto space-y-16">
           <div className="text-center space-y-4">
              <span className="text-[#C5A059] text-[10px] uppercase tracking-[0.4em] font-bold">BROADCASTING</span>
              <h2 className="text-4xl md:text-5xl font-display italic text-white tracking-tight leading-tight">WEEKLY FELLOWSHIPS</h2>
           </div>
           
           <div className="grid grid-cols-1 gap-0 border-t border-l border-white/5">
              {[
                { day: 'MONDAY', time: '09:00 AM - 12:00 PM', name: 'Counseling', icon: <Users className="h-5 w-5" /> },
                { day: 'WEDNESDAY', time: '10:00 AM - 04:00 PM', name: 'Prophetic Encounter', icon: <Video className="h-5 w-5" /> },
                { day: 'SATURDAY', time: '09:00 AM - 12:00 PM', name: 'Counseling', icon: <Users className="h-5 w-5" /> },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-8 border-r border-b border-white/5 bg-transparent hover:bg-white/5 transition-all group">
                   <div className="flex items-center space-x-8">
                      <div className="h-12 w-12 flex items-center justify-center bg-[#141416] border border-white/5 group-hover:border-[#C5A059]/30 transition-all">
                        <div className="text-[#C5A059]">{item.icon}</div>
                      </div>
                      <div>
                         <span className="block font-display italic text-white text-xl group-hover:text-[#C5A059] transition-colors">{item.name}</span>
                         <span className="text-[9px] uppercase font-bold text-white/20 tracking-[0.3em]">{item.day}</span>
                      </div>
                   </div>
                   <div className="flex items-center text-[#C5A059]/40 font-mono text-[11px] tracking-widest font-bold">
                      <Clock className="mr-3 h-4 w-4" /> {item.time}
                   </div>
                </div>
              ))}
           </div>
        </div>
      </section>
    </div>
  );
}
