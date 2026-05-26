import { useState, useEffect } from 'react';
import { churchService } from '../services/churchService';
import { Send, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function PrayerRequestForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [request, setRequest] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) {
      const timer = setTimeout(() => setSubmitted(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [submitted]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await churchService.addPrayerRequest({ name, email, request });
      setSubmitted(true);
      setName('');
      setEmail('');
      setRequest('');
    } catch (error) {
      console.error(error);
      alert('Failed to submit prayer request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 md:p-12 rounded-[40px] shadow-2xl border border-stone-100">
        <h3 className="text-2xl font-bold tracking-tighter">SUBMIT A PRAYER REQUEST</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs uppercase font-bold tracking-widest text-stone-500">Full Name</label>
            <input required value={name} onChange={e => setName(e.target.value)} type="text" className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 outline-none focus:border-stone-900 transition-all" placeholder="John Doe" />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase font-bold tracking-widest text-stone-500">Email Address</label>
            <input required value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 outline-none focus:border-stone-900 transition-all" placeholder="john@example.com" />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase font-bold tracking-widest text-stone-500">Prayer Request</label>
          <textarea required value={request} onChange={e => setRequest(e.target.value)} rows={6} className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 outline-none focus:border-stone-900 transition-all" placeholder="How can we pray for you?"></textarea>
        </div>
        <button disabled={loading} type="submit" className="w-full bg-stone-900 text-white py-4 rounded-xl font-bold flex items-center justify-center hover:bg-stone-800 transition-all shadow-lg">
          {loading ? 'SUBMITTING...' : 'SUBMIT PRAYER REQUEST'} <Send className="ml-2 h-4 w-4" />
        </button>
      </form>

      <AnimatePresence>
        {submitted && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 right-5 z-50 bg-stone-900 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3"
          >
            <CheckCircle2 className="text-green-400" />
            <span className="font-bold">Request Submitted</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
