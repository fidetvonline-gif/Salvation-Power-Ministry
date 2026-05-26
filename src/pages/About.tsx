import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Target, Heart, Users, Church, Image as ImageIcon, Camera } from 'lucide-react';
import { churchService } from '../services/churchService';
import { ChurchInfo } from '../types';
import { supabase } from '../lib/supabase';

export function About() {
  const [churchInfo, setChurchInfo] = useState<ChurchInfo | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    churchService.getChurchInfo().then(setChurchInfo);
    
    // Check if user is admin
    supabase.auth.getSession().then(({ data: { session } }) => {
      const adminEmails = ['fidetvonline@gmail.com', 'fidelissibe@gmail.com'];
      setIsAdmin(!!session?.user?.email && adminEmails.includes(session.user.email));
    });
  }, []);

  const handleFounderImageUpdate = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      console.log('Starting file upload for founder image...');
      const url = await churchService.uploadFile(file);
      console.log('File uploaded, updating church info...', url);
      
      const updatedInfo = await churchService.updateChurchInfo({ 
        ...(churchInfo || {
          name: 'The Redeemed Assemblies of God',
          address: '',
          phone: '',
          email: '',
          googleMapUrl: '',
          serviceTimes: [],
          accountDetails: { bankName: '', accountNumber: '', accountName: '' }
        }), 
        founderImageUrl: url 
      });
      
      setChurchInfo(updatedInfo);
      alert('Founder image updated successfully!');
    } catch (err: any) {
      console.error('Failed to update founder image:', err);
      // More descriptive alert
      let msg = err.message || 'Unknown error';
      if (msg.includes('bucket') || msg.includes('Bucket')) {
        msg = 'Storage bucket "assets" not found. Please ensure it is created in Supabase Storage and set to Public.';
      }
      alert(`Update failed: ${msg}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="pt-20 bg-[#0A0A0B] min-h-screen">
      {/* Header */}
      <section className="py-24 border-b border-white/10 text-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
           <Church className="h-96 w-96 absolute -top-20 -left-20" />
        </div>
        <motion.span 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-[#C5A059] text-[10px] uppercase tracking-[0.4em] font-bold mb-4 block"
        >
          SINCE 1994
        </motion.span>
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-display italic text-white tracking-tight underline transition-all decoration-[#C5A059]/20"
        >
          Our Story
        </motion.h1>
      </section>

      {/* History */}
      <section className="py-24 px-8 border-b border-white/10">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="space-y-8">
            <h2 className="text-[#C5A059] text-[10px] uppercase tracking-widest font-bold flex items-center gap-4">
              <span className="w-12 h-px bg-[#C5A059]"></span> OUR ROOTS
            </h2>
            <p className="text-white/60 leading-[1.8] text-xl font-display italic border-l border-[#C5A059]/30 pl-8">
              Salvation Power Ministries was founded by Prophet, Evang. Mbere Jackson in Akwa Ibom State, Nigeria. We are a Christian Miracle and Deliverance Living Church headed by the Holy Spirit. We believe that in this place, nothing is impossible, for the presence of the Holy Spirit restores joy and good health.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-12">
            <div className="p-10 bg-[#141416] border border-white/10 space-y-6">
              <Target className="text-[#C5A059] h-8 w-8" />
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Our Calling</h3>
              <p className="text-white/40 text-sm leading-relaxed font-light">
                We believe in saving souls for the kingdom of God and delivering His people from all kinds of sicknesses and diseases. Our God is a Miracle Working God.
              </p>
            </div>
            <div className="p-10 bg-[#141416] border border-white/10 space-y-6 text-right">
              <div className="flex justify-end"><ShieldCheck className="text-[#C5A059] h-8 w-8" /></div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">His Word</h3>
              <p className="text-white/40 text-sm leading-relaxed font-light">
                One word from Him must change your life forever. We witness different types of testimonies every day to the Glory of God.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Beliefs */}
      <section className="py-24 px-8 border-b border-white/10 bg-[#0A0A0B]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <span className="text-[#C5A059] text-[10px] uppercase tracking-[0.4em] font-bold">OUR PILLARS</span>
            <h2 className="text-4xl md:text-5xl font-display italic text-white tracking-tight">Core Beliefs</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border-t border-l border-white/10">
            {[
              { title: 'The Bible', desc: 'The inspired and only infallible, authoritative Word of God.' },
              { title: 'Miracles', desc: 'We believe in a Miracle Working God who heals and delivers.' },
              { title: 'Salvation', desc: 'Regeneration by the Holy Spirit is essential for personal salvation.' },
              { title: 'Victory', desc: 'We do all things through Jesus Christ who strengthens us.' }
            ].map((belief, i) => (
              <div key={i} className="p-10 border-r border-b border-white/10 bg-transparent hover:bg-white/5 transition-all group">
                <h4 className="text-[#C5A059] text-xs font-bold uppercase tracking-widest mb-4 font-mono group-hover:translate-x-2 transition-transform inline-block">0{i+1}. {belief.title}</h4>
                <p className="text-white/40 text-sm leading-relaxed font-light italic">{belief.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rev. Jackson Section */}
      <section className="py-24 px-8 border-b border-white/10 bg-[#0E0E10]" id="leadership">
        <div className="max-w-7xl mx-auto space-y-24">
          {/* Biography & Role */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            <div className="lg:col-span-5 relative group">
              <div className="aspect-[4/5] bg-[#141416] border border-white/10 overflow-hidden relative grayscale-50 hover:grayscale-0 transition-all duration-700 rounded-[2rem]">
                <img 
                  src={churchInfo?.founderImageUrl || "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=1200"} 
                  alt="Prophet Mbere Jackson" 
                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-transparent to-transparent"></div>
                
                {/* Admin Update Button */}
                {isAdmin && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity">
                    <label className="cursor-pointer bg-[#C5A059] text-[#0A0A0B] px-6 py-3 rounded-full font-bold flex items-center gap-2 transform hover:scale-105 transition-transform">
                      <Camera className="h-4 w-4" />
                      {uploading ? 'CHANGING...' : 'CHANGE PHOTO'}
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handleFounderImageUpdate}
                        disabled={uploading}
                      />
                    </label>
                  </div>
                )}
              </div>
              <div className="absolute -bottom-8 -right-8 bg-[#C5A059] p-8 hidden md:block rounded-2xl shadow-2xl">
                 <span className="text-[10px] text-[#0A0A0B] font-bold uppercase tracking-widest block">FOUNDER & GENERAL</span>
                 <span className="text-3xl font-display italic text-[#0A0A0B] block mt-1">Spiritual Father</span>
              </div>
            </div>
            
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-[#C5A059] text-[10px] uppercase tracking-[0.4em] font-bold">THE VISIONARY</span>
                  <div className="h-px w-20 bg-[#C5A059]/20"></div>
                </div>
                <h2 className="text-5xl md:text-7xl font-display italic text-white tracking-tight leading-tight">Prophet, Evang. <br/>Mbere Jackson</h2>
                <p className="text-white/30 text-xs font-mono uppercase tracking-[0.2em] font-bold bg-white/5 py-2 px-4 rounded-full inline-block border border-white/5">General Overseer • Miracle Evangelist</p>
              </div>
              
              <div className="space-y-6 text-white/50 font-light leading-relaxed text-lg italic">
                <p className="border-l-2 border-[#C5A059]/30 pl-6">
                  "No matter how long you've suffered, once God directs you to His Church (Salvation Power Ministries), that is the end of your predicaments."
                </p>
                <div className="space-y-4 text-base not-italic text-white/40">
                  <p>
                    Comissioned by the Holy Spirit to bring healing and deliverance to the broken, Prophet Mbere Jackson has dedicated his life to the manifestation of God's power in our generation. From the roots of Akwa Ibom State to international ministry, his walk is characterized by radical faith and total obedience.
                  </p>
                  <p>
                    Daily, we witness the lame walk, the blind see, and the captive set free as the Word of God is declared with authority. His mission is simple: to save souls and demonstrate that our God is a Miracle Working God who restores joy to every home.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-8 border-t border-white/10 pt-10">
                <div>
                   <span className="text-[#C5A059] block text-2xl font-display italic">1994</span>
                   <span className="text-[9px] text-white/20 uppercase font-bold tracking-widest block mt-1">Ministry Start</span>
                </div>
                <div>
                   <span className="text-[#C5A059] block text-2xl font-display italic">Akwa Ibom</span>
                   <span className="text-[9px] text-white/20 uppercase font-bold tracking-widest block mt-1">Ministry Base</span>
                </div>
                <div className="hidden lg:block">
                   <span className="text-[#C5A059] block text-2xl font-display italic">Miracles</span>
                   <span className="text-[9px] text-white/20 uppercase font-bold tracking-widest block mt-1">Daily Evidence</span>
                </div>
              </div>
            </div>
          </div>

          {/* Rev. Jackson Foundation Subsection */}
          <div className="bg-[#141416] border border-white/10 p-12 md:p-20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:rotate-6 transition-transform">
               <Heart className="h-64 w-64 text-white" />
            </div>
            
            <div className="relative z-10 max-w-4xl mx-auto text-center space-y-12">
               <div className="space-y-4">
                  <span className="text-[#C5A059] text-[10px] uppercase tracking-[0.4em] font-bold">HUMANITARIAN ARM</span>
                  <h3 className="text-4xl md:text-6xl font-display italic text-white tracking-tight leading-tight">Rev. Jackson Foundation</h3>
               </div>
               
               <p className="text-white/40 text-xl font-display italic leading-relaxed">
                  "True religion is not just in the spirit, but in the hands that serve the broken."
               </p>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-left pt-8">
                  {[
                    { label: 'EDUCATION', desc: 'Providing full scholarships for orphaned and underprivileged children across the state.' },
                    { label: 'HEALTHCARE', desc: 'Organizing rural medical outreaches and providing essential drugs to isolated communities.' },
                    { label: 'EMPOWERMENT', desc: 'Financial support and vocational training for widows to ensure sustainable livelihoods.' }
                  ].map((item, i) => (
                    <div key={i} className="space-y-4">
                      <span className="text-[#C5A059] text-[9px] font-bold uppercase tracking-widest">{item.label}</span>
                      <p className="text-white/30 text-xs leading-relaxed font-light italic">{item.desc}</p>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
