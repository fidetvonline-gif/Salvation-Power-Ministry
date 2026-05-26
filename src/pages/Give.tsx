import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Heart, PiggyBank, Briefcase, Globe, Info, HandHeart, CreditCard } from 'lucide-react';
import { churchService } from '../services/churchService';
import { ChurchInfo, DonationGoal as DonationGoalType } from '../types';
import { DonationGoal } from '../components/DonationGoal';

export function Give() {
  const [selectedType, setSelectedType] = useState('General');
  const [info, setInfo] = useState<ChurchInfo | null>(null);

  useEffect(() => {
    churchService.getChurchInfo().then(setInfo);
  }, []);

  return (
    <div className="pt-20 bg-[#0A0A0B] min-h-screen">
      <section className="py-24 border-b border-white/10 text-center px-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <Heart className="h-[400px] w-[400px] absolute -top-20 -left-20 text-[#C5A059]" />
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 flex flex-col items-center">
          <span className="text-[#C5A059] text-[10px] uppercase tracking-[0.4em] font-bold mb-4 block">GIVING IS WORSHIP</span>
          <h1 className="text-5xl md:text-7xl font-display italic text-white tracking-tight leading-tight">Faithful Giving</h1>
          <p className="text-white/40 max-w-2xl mx-auto font-light text-lg mt-6 leading-relaxed italic border-l border-[#C5A059]/30 pl-8">
            "Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver."
          </p>
        </motion.div>
      </section>

      <section className="py-24 px-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Donation Info */}
        <div className="space-y-12">
          <div className="space-y-8">
            <h2 className="text-[#C5A059] text-[10px] uppercase tracking-widest font-bold flex items-center gap-4">
              <span className="w-12 h-px bg-[#C5A059]"></span> SUPPORT OUR MINISTRY
            </h2>
            <p className="text-white/60 leading-relaxed font-light text-xl font-display italic">
              Your financial contributions enable us to run our weekly services, maintain our facilities, and reach out to the community through Salvation Power missions and the Prophet Mbere Jackson Foundation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 border-t border-l border-white/10">
            {[
              { type: 'Tithe', icon: <PiggyBank className="h-6 w-6" />, desc: 'Acknowledging God as our source.' },
              { type: 'Offering', icon: <HandHeart className="h-6 w-6" />, desc: 'Giving out of our love for God.' },
              { type: 'Foundation', icon: <Briefcase className="h-6 w-6" />, desc: 'Supporting our humanitarian works.' },
              { type: 'Missions', icon: <Globe className="h-6 w-6" />, desc: 'Spreading the gospel globally.' }
            ].map(item => (
              <button 
                key={item.type}
                onClick={() => setSelectedType(item.type)}
                className={`p-10 border-r border-b border-white/10 text-left transition-all ${selectedType === item.type ? 'bg-[#141416]' : 'bg-transparent hover:bg-white/5'}`}
              >
                <div className={`mb-6 ${selectedType === item.type ? 'text-[#C5A059]' : 'text-white/20'}`}>{item.icon}</div>
                <h4 className={`font-bold uppercase tracking-wider text-xs mb-2 ${selectedType === item.type ? 'text-white' : 'text-white/60'}`}>{item.type}</h4>
                <p className="text-white/30 text-[10px] uppercase tracking-widest leading-relaxed font-bold font-mono">{item.desc}</p>
              </button>
            ))}
          </div>
          
          <DonationGoal />

          <div className="bg-[#141416] p-12 border border-white/10 space-y-8 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:rotate-12 transition-transform">
               <Info className="h-32 w-32 text-white" />
            </div>
            <h3 className="text-[#C5A059] text-[10px] uppercase tracking-widest font-bold">BANK DETAILS</h3>
            <div className="space-y-6 font-mono">
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/10 pb-4 gap-2">
                <span className="text-[10px] text-white/20 uppercase tracking-widest font-bold">Account Name</span>
                <span className="text-sm text-white font-bold uppercase tracking-wider">{info?.accountDetails?.accountName || 'Salvation Power Ministries'}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-white/10 pb-4 gap-2">
                <span className="text-[10px] text-white/20 uppercase tracking-widest font-bold">Bank Name</span>
                <span className="text-sm text-white font-bold uppercase tracking-wider">{info?.accountDetails?.bankName || 'Zenith Bank PLC'}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between pb-4 gap-2">
                <span className="text-[10px] text-white/20 uppercase tracking-widest font-bold">Account Number</span>
                <span className="text-2xl text-[#C5A059] font-bold tracking-widest">{info?.accountDetails?.accountNumber || '1012345678'}</span>
              </div>
            </div>
          </div>
        </div>
        {/* कार्ड ... */}
        <div className="bg-[#141416] border border-white/10 p-12 md:p-20 text-center flex flex-col justify-center items-center shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
              <CreditCard className="h-48 w-48 text-[#C5A059]" />
           </div>
           
           <div className="space-y-10 relative z-10">
             <div className="h-20 w-20 bg-[#0A0A0B] border border-[#C5A059]/20 rounded-full flex items-center justify-center mx-auto">
                <span className="text-2xl font-bold text-[#C5A059]">$</span>
             </div>
             <div className="space-y-4">
                <h3 className="text-3xl font-display italic text-white leading-tight">Giving Online Soon</h3>
                <p className="text-white/30 font-light italic text-sm leading-relaxed max-w-sm mx-auto uppercase tracking-widest font-bold">
                  Our online payment portal for card transactions is being configured. Please use bank transfer for now.
                </p>
             </div>
             <div className="w-full space-y-4 pt-10">
               <div className="px-8 py-4 bg-[#0A0A0B]/50 border border-white/5 text-white/20 text-[10px] uppercase tracking-widest font-bold">
                  PENDING ACTIVATION
               </div>
               <button className="w-full btn-secondary opacity-50 cursor-not-allowed">
                  SECURE DONATE
               </button>
             </div>
             <p className="text-[9px] text-white/10 uppercase tracking-widest font-bold italic">Powered by Stripe & Paystack</p>
           </div>
        </div>
      </section>
    </div>
  );
}
