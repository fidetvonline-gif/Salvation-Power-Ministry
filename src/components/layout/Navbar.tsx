import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Menu, X, Church } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { churchService } from '../../services/churchService';
import { ChurchInfo } from '../../types';

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Sermons', path: '/sermons' },
  { name: 'Events', path: '/events' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Live', path: '/live' },
  { name: 'Foundation', path: '/foundation' },
  { name: 'Give', path: '/give' },
  { name: 'Contact', path: '/contact' },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [info, setInfo] = useState<ChurchInfo | null>(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    churchService.getChurchInfo().then(setInfo);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={cn(
        'fixed top-0 w-full z-50 h-20 transition-all duration-300 border-b',
        scrolled ? 'bg-[#0A0A0B]/95 backdrop-blur-md border-white/10 shadow-xl' : 'bg-transparent border-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3">
          {info?.logoUrl ? (
            <img src={info.logoUrl} alt="Logo" referrerPolicy="no-referrer" className="w-10 h-10 object-contain hover:scale-110 transition-transform" />
          ) : (
            <div className="w-10 h-10 bg-[#C5A059] rounded-full flex items-center justify-center transform transition-transform hover:rotate-12">
              <Church className="h-6 w-6 text-black" />
            </div>
          )}
          <div className="leading-tight">
            <h1 className="font-display font-bold text-lg tracking-tight uppercase text-white">
              {info?.name?.split(' ')[0] || 'SALVATION'} {info?.name?.split(' ')[1] || 'POWER'}
            </h1>
            <p className="text-[9px] text-[#C5A059] tracking-[0.2em] uppercase font-semibold">
              {info?.name?.split(' ').slice(2).join(' ') || 'Ministries International'}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex space-x-8 items-center">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'text-[11px] uppercase tracking-widest font-medium transition-all hover:text-[#C5A059]',
                location.pathname === item.path ? 'text-[#C5A059] border-b border-[#C5A059]/30 pb-0.5' : 'text-white/60'
              )}
            >
              {item.name}
            </Link>
          ))}
          <Link
            to="/give"
            className="bg-[#C5A059] text-black px-6 py-2 rounded-none text-[10px] font-bold tracking-widest hover:bg-white transition-all shadow-lg"
          >
            GIVE
          </Link>
        </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-[#C5A059] p-2">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

      {/* Mobile Nav */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-[#0A0A0B] border-t border-white/5 py-8"
        >
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={cn(
                "block px-8 py-4 text-[10px] uppercase tracking-[0.3em] font-bold border-b border-white/5",
                location.pathname === item.path ? "text-[#C5A059]" : "text-white/40"
              )}
            >
              {item.name}
            </Link>
          ))}
        </motion.div>
      )}
    </nav>
  );
}
