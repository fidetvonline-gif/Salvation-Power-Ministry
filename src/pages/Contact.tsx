import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Send, Instagram, Facebook, Youtube } from 'lucide-react';

export function Contact() {
  return (
    <div className="pt-20 min-h-screen bg-stone-50">
      <section className="py-24 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          
          <div className="space-y-12">
            <div className="space-y-6">
              <h1 className="text-5xl md:text-6xl font-bold tracking-tighter">GET IN TOUCH</h1>
              <p className="text-stone-500 font-light text-lg">
                Have a question, prayer request, or want to share a testimony? We'd love to hear from you.
              </p>
            </div>

            <div className="space-y-8">
              <div className="flex items-start space-x-6">
                <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center shadow-md flex-shrink-0">
                  <MapPin className="text-stone-900" />
                </div>
                <div>
                  <h4 className="font-bold mb-1">Our Location</h4>
                  <p className="text-stone-500 text-sm leading-relaxed">
                    Salvation Power Ministry,<br />
                    Ukana Onuk, Essien Udim, Akwa Ibom State, Nigeria
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-6">
                <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center shadow-md flex-shrink-0">
                  <Mail className="text-stone-900" />
                </div>
                <div>
                  <h4 className="font-bold mb-1">Email Us</h4>
                  <p className="text-stone-500 text-sm">info@salvationpower.org</p>
                  <p className="text-stone-500 text-sm">testimony@salvationpower.org</p>
                </div>
              </div>
              <div className="flex items-start space-x-6">
                <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center shadow-md flex-shrink-0">
                  <Phone className="text-stone-900" />
                </div>
                <div>
                  <h4 className="font-bold mb-1">Call Us</h4>
                  <p className="text-stone-500 text-sm">+234 (0) 123 456 7890</p>
                  <p className="text-stone-500 text-sm">+234 (0) 987 654 3210</p>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-stone-200">
               <h4 className="font-bold text-xs uppercase tracking-widest text-stone-400 mb-6 font-mono">Follow Our Ministry</h4>
               <div className="flex space-x-6">
                  <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-stone-900 text-white hover:scale-110 transition-all"><Facebook className="h-5 w-5" /></a>
                  <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-stone-900 text-white hover:scale-110 transition-all"><Instagram className="h-5 w-5" /></a>
                  <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-stone-900 text-white hover:scale-110 transition-all"><Youtube className="h-5 w-5" /></a>
               </div>
            </div>
          </div>

          {/* Contact Form */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-8 md:p-12 rounded-[40px] shadow-2xl border border-stone-100"
          >
            <form className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase font-bold tracking-widest text-stone-500">Full Name</label>
                  <input type="text" className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 outline-none focus:border-stone-900 transition-all" placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase font-bold tracking-widest text-stone-500">Email Address</label>
                  <input type="email" className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 outline-none focus:border-stone-900 transition-all" placeholder="john@example.com" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold tracking-widest text-stone-500">Subject</label>
                <select className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 outline-none focus:border-stone-900 transition-all">
                  <option>Prayer Request</option>
                  <option>Testimony</option>
                  <option>Inquiry</option>
                  <option>Donation Inquiry</option>
                  <option>Foundation Partnership</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold tracking-widest text-stone-500">Message</label>
                <textarea rows={6} className="w-full bg-stone-50 border border-stone-100 rounded-xl px-4 py-3 outline-none focus:border-stone-900 transition-all" placeholder="How can we help you?"></textarea>
              </div>
              <button className="w-full bg-stone-900 text-white py-4 rounded-xl font-bold flex items-center justify-center hover:bg-stone-800 transition-all shadow-lg">
                SEND MESSAGE <Send className="ml-2 h-4 w-4" />
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Map Placeholder */}
      <section className="py-24 bg-stone-200 mt-24">
        <div className="max-w-7xl mx-auto px-4">
           <div className="aspect-[21/9] bg-stone-300 rounded-[40px] flex items-center justify-center text-stone-500 font-bold overflow-hidden shadow-2xl relative grayscale">
              <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=2000" alt="Map Area" className="w-full h-full object-cover opacity-50" />
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="bg-white p-6 rounded-3xl shadow-2xl text-stone-900 text-center max-w-xs">
                    <MapPin className="h-10 w-10 mx-auto mb-4 text-stone-400" />
                    <h5 className="font-bold">Ukana Onuk, Essien Udim</h5>
                    <p className="text-xs text-stone-500 mt-2 font-light">Interactive Google Map integration currently in progress.</p>
                 </div>
              </div>
           </div>
        </div>
      </section>
    </div>
  );
}
