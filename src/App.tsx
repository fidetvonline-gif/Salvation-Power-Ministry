import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Sermons } from './pages/Sermons';
import { Events } from './pages/Events';
import { Live } from './pages/Live';
import { Give } from './pages/Give';
import { Contact } from './pages/Contact';
import { Admin } from './pages/Admin';
import { Foundation } from './pages/Foundation';
import { Gallery } from './pages/Gallery';

export default function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen font-sans bg-[#0A0A0B] text-[#E0E0E0]">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/sermons" element={<Sermons />} />
            <Route path="/events" element={<Events />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/live" element={<Live />} />
            <Route path="/give" element={<Give />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/foundation" element={<Foundation />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

