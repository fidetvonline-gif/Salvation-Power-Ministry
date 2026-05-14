import { Link } from 'react-router-dom';
import { Church, Facebook, Youtube, Instagram, Mail, Phone, MapPin } from 'lucide-react';
import { useState, useEffect } from 'react';
import { churchService } from '../../services/churchService';
import { ChurchInfo } from '../../types';

export function Footer() {
  const [info, setInfo] = useState<ChurchInfo | null>(null);

  useEffect(() => {
    churchService.getChurchInfo().then(setInfo);
  }, []);

  return (
    <footer className="h-auto md:h-24 border-t border-white/10 bg-[#0A0A0B] px-10 py-8 md:py-0 flex flex-col md:flex-row items-center justify-between gap-8">
      <div className="flex flex-col md:flex-row gap-8 md:gap-12">
        <div>
          <p className="text-[9px] text-white/30 uppercase tracking-widest mb-1 font-bold">Location</p>
          <p className="text-[11px] text-white/70">{info?.address || 'Ukana Onuk, Essien Udim, Akwa Ibom State, Nigeria'}</p>
        </div>
        <div>
          <p className="text-[9px] text-white/30 uppercase tracking-widest mb-1 font-bold">Contact</p>
          <p className="text-[11px] text-white/70">{info?.phone || '+234 (0) 800-SALVATION'}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-8">
        <div className="flex gap-4">
          <a href={info?.socialLinks?.facebook || "#"} className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-[#C5A059] hover:border-[#C5A059] transition-all text-[10px] font-bold">FB</a>
          <a href={info?.socialLinks?.youtube || "#"} className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-[#C5A059] hover:border-[#C5A059] transition-all text-[10px] font-bold">YT</a>
          <a href={info?.socialLinks?.instagram || "#"} className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-[#C5A059] hover:border-[#C5A059] transition-all text-[10px] font-bold">IG</a>
        </div>
        <div className="hidden md:block h-10 w-px bg-white/10"></div>
        <p className="text-[9px] text-white/20 uppercase tracking-widest italic font-medium">Grace Is Sufficient</p>
      </div>
    </footer>
  );
}
