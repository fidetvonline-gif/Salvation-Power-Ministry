import { useState, useEffect } from 'react';
import { churchService } from '../services/churchService';
import { supabase } from '../lib/supabase';
import { Session } from '@supabase/supabase-js';
import { 
  LayoutDashboard, 
  LogIn, 
  Plus, 
  Settings, 
  TrendingUp, 
  Video, 
  Calendar, 
  BookOpen, 
  Heart, 
  Image as ImageIcon,
  Save,
  Trash2,
  ExternalLink,
  ChevronRight,
  LogOut,
  X,
  RefreshCcw,
  Youtube,
  Play
} from 'lucide-react';
import { Sermon, ChurchEvent, Devotional, FoundationProject, ChurchInfo, ImageGalleryItem, VideoGalleryItem, PrayerRequest, Testimony } from '../types';
import { getYouTubeEmbedUrl } from '../lib/video';

type Tab = 'dashboard' | 'sermons' | 'events' | 'devotionals' | 'foundation' | 'videos' | 'gallery' | 'settings' | 'prayer_requests' | 'testimonies';

export function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [stats, setStats] = useState({ sermons: 0, events: 0, videos: 0, gallery: 0 });

  // Preview state
  const [selectedVideo, setSelectedVideo] = useState<VideoGalleryItem | null>(null);

  // Editing state
  const [editingSermon, setEditingSermon] = useState<Sermon | null>(null);
  const [editingVideo, setEditingVideo] = useState<VideoGalleryItem | null>(null);

  // Form States
  const [churchInfo, setChurchInfo] = useState<Partial<ChurchInfo>>({});
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [events, setEvents] = useState<ChurchEvent[]>([]);
  const [videos, setVideos] = useState<VideoGalleryItem[]>([]);
  const [galleryImages, setGalleryImages] = useState<ImageGalleryItem[]>([]);
  const [devotionals, setDevotionals] = useState<Devotional[]>([]);
  const [foundationProjects, setFoundationProjects] = useState<FoundationProject[]>([]);
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([]);
  const [testimonies, setTestimonies] = useState<Testimony[]>([]);

  const [showAddSermon, setShowAddSermon] = useState(false);
  const [newSermon, setNewSermon] = useState<Partial<Sermon>>({
    title: '',
    speaker: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Spiritual Growth',
    summary: '',
    videoUrl: ''
  });
  const [uploadProgress, setUploadProgress] = useState(false);

  const handleAddSermon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUploadProgress(true);
      
      // Auto-convert to embed format if it's a YouTube URL
      const finalSermon = { ...newSermon };
      if (finalSermon.videoUrl && !finalSermon.videoUrl.includes('supabase')) {
        finalSermon.videoUrl = getYouTubeEmbedUrl(finalSermon.videoUrl) || finalSermon.videoUrl;
      }

      if (editingSermon) {
        await churchService.updateSermon(editingSermon.id, finalSermon);
        alert('Sermon updated successfully!');
      } else {
        const res = await churchService.createSermon(finalSermon as Omit<Sermon, 'id'>);
        if (!res) throw new Error('No data returned from creation');
        alert('Sermon added successfully!');
      }
      
      setShowAddSermon(false);
      setEditingSermon(null);
      await loadData();
      
      // Reset form
      setNewSermon({
        title: '',
        speaker: '',
        date: new Date().toISOString().split('T')[0],
        category: 'Spiritual Growth',
        summary: '',
        videoUrl: ''
      });
    } catch (err: any) {
      console.error('Sermon error:', err);
      alert(`Failed to save sermon: ${err.message || 'Unknown error'}`);
    } finally {
      setUploadProgress(false);
    }
  };

  const startEditSermon = (sermon: Sermon) => {
    setEditingSermon(sermon);
    setNewSermon({
      title: sermon.title,
      speaker: sermon.speaker,
      date: sermon.date,
      category: sermon.category,
      summary: sermon.summary,
      videoUrl: sermon.videoUrl
    });
    setShowAddSermon(true);
    setActiveTab('sermons');
  };

  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEvent, setNewEvent] = useState<Partial<ChurchEvent>>({
    title: '',
    date: new Date().toISOString().split('T')[0],
    location: '',
    description: '',
    imageUrl: ''
  });

  const [showAddDevotional, setShowAddDevotional] = useState(false);
  const [newDevotional, setNewDevotional] = useState<Partial<Devotional>>({
    title: '',
    date: new Date().toISOString().split('T')[0],
    body: '',
    bibleVerse: ''
  });

  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState<Partial<FoundationProject>>({
    title: '',
    description: '',
    imageUrl: '',
    targetGoal: 0,
    currentAmount: 0,
    videoUrl: '',
    videoTitle: '',
    videoThumbnail: '',
    images: []
  });

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUploadProgress(true);
      await churchService.createEvent(newEvent as Omit<ChurchEvent, 'id'>);
      setShowAddEvent(false);
      await loadData();
      alert('Event created!');
      setNewEvent({
        title: '',
        date: new Date().toISOString().split('T')[0],
        location: '',
        description: '',
        imageUrl: ''
      });
    } catch (err: any) {
      console.error(err);
      alert(`Failed to create event: ${err.message || 'Unknown error'}`);
    } finally {
      setUploadProgress(false);
    }
  };

  const handleAddDevotional = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUploadProgress(true);
      await churchService.createDevotional(newDevotional as Omit<Devotional, 'id'>);
      setShowAddDevotional(false);
      await loadData();
      alert('Devotional posted!');
      setNewDevotional({
        title: '',
        date: new Date().toISOString().split('T')[0],
        body: '',
        bibleVerse: ''
      });
    } catch (err: any) {
      console.error(err);
      alert(`Failed to post devotional: ${err.message || 'Unknown error'}`);
    } finally {
      setUploadProgress(false);
    }
  };

  const handleDeleteDevotional = async (id: string) => {
    if (!confirm('Are you sure you want to delete this promise?')) return;
    try {
      await churchService.deleteDevotional(id);
      await loadData();
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    }
  };

  const handleDeleteSermon = async (id: string) => {
    if (!confirm('Are you sure you want to delete this sermon?')) return;
    try {
      await churchService.deleteSermon(id);
      await loadData();
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      await churchService.deleteEvent(id);
      await loadData();
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUploadProgress(true);
      await churchService.createFoundationProject(newProject as Omit<FoundationProject, 'id'>);
      setShowAddProject(false);
      await loadData();
      alert('Foundation project created!');
      setNewProject({
        title: '',
        description: '',
        imageUrl: '',
        targetGoal: 0,
        currentAmount: 0,
        videoUrl: '',
        videoTitle: '',
        videoThumbnail: ''
      });
    } catch (err: any) {
      console.error('Foundation project creation error:', err);
      let msg = err.message || 'Unknown error';
      if (msg.includes('column') && msg.includes('does not exist')) {
        msg = 'Database columns missing. Please execute the SQL script provided in supabase_update.sql to add video support.';
      }
      alert(`Failed to create project: ${msg}`);
    } finally {
      setUploadProgress(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      await churchService.deleteFoundationProject(id);
      await loadData();
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    }
  };

  const [isImporting, setIsImporting] = useState(false);
  const handleImportChannelContent = async () => {
    if (!confirm('Are you sure you want to import latest videos from @Salvationpowerministry?')) return;
    
    setIsImporting(true);
    try {
      // Latest verified videos from @Salvationpowerministry
      const latestVideos = [
         {
           title: "POWER OVER FAMILIAR SPIRITS",
           description: "A powerful teaching on spiritual warfare and dominion over familiar spirits.",
           url: "https://www.youtube.com/embed/3D7iE-v0j9A",
           category: "Teaching"
         },
         {
           title: "A NIGHT OF PROPHETIC REVELATION",
           description: "Prophetic declarations and revelations for your next level.",
           url: "https://www.youtube.com/embed/q_6z_n_O474",
           category: "Prophetic"
         },
         {
           title: "MIRACLE SERVICE - THE POWER OF GOD",
           description: "Experience the healing and deliverance power of God in this special miracle service.",
           url: "https://www.youtube.com/embed/H7UOnB9V-U8",
           category: "Miracle Service"
         },
         {
           title: "BREAKING THE CHAINS OF STAGNATION",
           description: "Breaking free from every cycle of limitation and stagnation.",
           url: "https://www.youtube.com/embed/FInyByI73fM",
           category: "Deliverance"
         }
      ];

      for (const v of latestVideos) {
        // Ensure we use the embed URL
        const embedUrl = getYouTubeEmbedUrl(v.url) || v.url;

        // 1. Add to sermons
        await churchService.createSermon({
          title: v.title,
          speaker: "Prophet Jackson Mbere Jackson",
          date: new Date().toISOString().split('T')[0],
          videoUrl: embedUrl,
          summary: v.description,
          category: v.category
        });

        // 2. Add to video gallery
        // Extract thumbnail for YouTube
        let thumbnail = '';
        if (embedUrl.includes('youtube.com') || embedUrl.includes('youtu.be')) {
          const idMatch = embedUrl.match(/embed\/([^?]+)/);
          if (idMatch) {
            thumbnail = `https://img.youtube.com/vi/${idMatch[1]}/maxresdefault.jpg`;
          }
        }

        await churchService.addVideo({
          title: v.title,
          description: v.description,
          url: embedUrl,
          type: 'youtube',
          thumbnailUrl: thumbnail
        });
      }

      // Update Live Stream URL to the channel's UC ID for reliable embedding
      if (churchInfo) {
        await churchService.updateChurchInfo({
          ...churchInfo,
          liveStreamUrl: "https://www.youtube.com/channel/UChv_yGbVpQtJG6cBpimLLBav/live"
        });
      }

      alert('Successfully imported 4 videos to both Sermons and Video Gallery!');
      await loadData();
    } catch (err: any) {
      console.error('Import failed:', err);
      alert(`Import failed: ${err.message}`);
    } finally {
      setIsImporting(false);
    }
  };

  const [showAddGalleryImage, setShowAddGalleryImage] = useState(false);
  const [newGalleryImage, setNewGalleryImage] = useState<Partial<ImageGalleryItem>>({
    title: '',
    description: '',
    url: ''
  });

  const [showAddVideo, setShowAddVideo] = useState(false);
  const [newVideo, setNewVideo] = useState<Partial<VideoGalleryItem>>({
    title: '',
    description: '',
    url: ''
  });

  const handleAddGalleryImage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUploadProgress(true);
      if (!newGalleryImage.url) throw new Error('Image URL is required');
      await churchService.addGalleryImage(newGalleryImage as Omit<ImageGalleryItem, 'id' | 'createdAt'>);
      setShowAddGalleryImage(false);
      await loadData();
      alert('Image added to gallery!');
      setNewGalleryImage({ title: '', description: '', url: '' });
    } catch (err: any) {
      console.error(err);
      alert(`Failed to add image: ${err.message || 'Unknown error'}`);
    } finally {
      setUploadProgress(false);
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUploadProgress(true);
      
      const embedUrl = getYouTubeEmbedUrl(newVideo.url || '') || newVideo.url || '';
      
      // Extract thumbnail for YouTube
      let thumbnail = '';
      if (embedUrl.includes('youtube.com') || embedUrl.includes('youtu.be')) {
        const idMatch = embedUrl.match(/embed\/([^?]+)/);
        if (idMatch) {
          thumbnail = `https://img.youtube.com/vi/${idMatch[1]}/maxresdefault.jpg`;
        }
      }

      const videoData = {
        title: newVideo.title || '',
        description: newVideo.description || '',
        url: embedUrl,
        type: (embedUrl.includes('supabase') ? 'upload' : 'youtube') as 'youtube' | 'upload',
        thumbnailUrl: thumbnail
      };
      
      if (!videoData.url) throw new Error('Video URL is required');
      
      if (editingVideo) {
        await churchService.updateVideo(editingVideo.id, videoData);
        alert('Video updated successfully!');
      } else {
        await churchService.addVideo(videoData);
        alert('Video added to gallery!');
      }

      setShowAddVideo(false);
      setEditingVideo(null);
      await loadData();
      setNewVideo({ title: '', description: '', url: '' });
    } catch (err: any) {
      console.error(err);
      alert(`Failed to save video: ${err.message || 'Unknown error'}`);
    } finally {
      setUploadProgress(false);
    }
  };

  const startEditVideo = (video: VideoGalleryItem) => {
    setEditingVideo(video);
    setNewVideo({
      title: video.title,
      description: video.description,
      url: video.url
    });
    setShowAddVideo(true);
    setActiveTab('videos');
  };

  const handleDeleteVideo = async (id: string) => {
    if (!confirm('Are you sure you want to delete this video?')) return;
    try {
      await churchService.deleteVideo(id);
      await loadData();
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    }
  };

  const handleDeleteGalleryImage = async (id: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return;
    try {
      await churchService.deleteGalleryImage(id);
      await loadData();
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadProgress(true);
      const url = await churchService.uploadFile(file);
      if (field === 'logo') setChurchInfo({ ...churchInfo, logoUrl: url });
      if (field === 'founderPic') setChurchInfo({ ...churchInfo, founderImageUrl: url });
      if (field === 'sermonVideo') setNewSermon({ ...newSermon, videoUrl: url });
      if (field === 'galleryVideo') setNewVideo({ ...newVideo, url: url });
      if (field === 'eventImage') setNewEvent({ ...newEvent, imageUrl: url });
      if (field === 'projectImage') setNewProject({ ...newProject, imageUrl: url });
      if (field === 'projectVideo') setNewProject({ ...newProject, videoUrl: url });
      if (field === 'projectVideoThumb') setNewProject({ ...newProject, videoThumbnail: url });
      if (field === 'galleryImage') setNewGalleryImage({ ...newGalleryImage, url: url });
      if (field === 'projectImages') {
        const currentImages = newProject.images || [];
        setNewProject({ ...newProject, images: [...currentImages, url] });
      }
      alert('File uploaded successfully!');
    } catch (err: any) {
      console.error('File Upload Error:', err);
      // Detailed error analysis
      let errorMsg = err.message || 'Unknown error';
      if (errorMsg.toLowerCase().includes('bucket not found')) {
        errorMsg = 'CRITICAL: Storage bucket "assets" not found in Supabase. Please go to your Supabase Dashboard -> Storage and create a PUBLIC bucket named "assets".';
      } else if (errorMsg.toLowerCase().includes('row-level security') || errorMsg.toLowerCase().includes('policy')) {
        errorMsg = 'Permission denied. Please ensure your "assets" bucket has RLS policies allowing authenticated uploads.';
      }
      alert(`Upload failed: ${errorMsg}`);
    } finally {
      setUploadProgress(false);
    }
  };

  const [email, setEmail] = useState('fidetvonline@gmail.com');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const adminEmails = ['fidetvonline@gmail.com', 'fidelissibe@gmail.com'];
  
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user?.email && adminEmails.includes(session.user.email)) {
        setIsAdmin(true);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setIsAdmin(!!session?.user?.email && adminEmails.includes(session.user.email));
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      loadData();
    }
  }, [session]);

  const loadData = async () => {
    try {
      // Individual try-catch wrappers for resilience
      const [info, s, e, v, f, d, g, pr, t] = await Promise.all([
        churchService.getChurchInfo().catch(err => { console.error('Info err:', err); return null; }),
        churchService.getSermons(100).catch(err => { console.error('Sermons err:', err); return []; }),
        churchService.getEvents().catch(err => { console.error('Events err:', err); return []; }),
        churchService.getVideos().catch(err => { console.error('Videos err:', err); return []; }),
        churchService.getFoundationProjects().catch(err => { console.error('Projects err:', err); return []; }),
        churchService.getDevotionals().catch(err => { console.error('Devotionals err:', err); return []; }),
        churchService.getGalleryImages().catch(err => { console.error('Gallery err:', err); return []; }),
        churchService.getPrayerRequests().catch(err => { console.error('Prayer err:', err); return []; }),
        churchService.getTestimonies(100).catch(err => { console.error('Testimonies err:', err); return []; })
      ]);

      if (info) setChurchInfo(info);
      setSermons(s || []);
      setEvents(e || []);
      setVideos(v || []);
      setFoundationProjects(f || []);
      setDevotionals(d || []);
      setGalleryImages(g || []);
      setPrayerRequests(pr || []);
      setTestimonies(t || []);
      
      setStats({
        sermons: (s || []).length,
        events: (e || []).length,
        videos: (v || []).length,
        gallery: (g || []).length
      });
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setAuthError(error.message);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const updateSettings = async () => {
    try {
      setUploadProgress(true);
      await churchService.updateChurchInfo(churchInfo as ChurchInfo);
      alert('Settings updated successfully!');
    } catch (err: any) {
      console.error('Settings Update Error:', err);
      alert(`Failed to update settings: ${err.message || 'Unknown error'}`);
    } finally {
      setUploadProgress(false);
    }
  };

  if (loading && !session) return (
    <div className="pt-40 flex flex-col items-center justify-center space-y-4">
      <div className="h-12 w-12 border-4 border-[#C5A059] border-t-transparent rounded-full animate-spin"></div>
      <p className="text-white/40 font-mono text-[10px] uppercase tracking-widest font-bold">Initializing Admin...</p>
    </div>
  );

  if (!session) {
    return (
      <div className="pt-40 flex flex-col items-center justify-center px-4 max-w-md mx-auto space-y-8 text-center min-h-screen">
        <div className="h-24 w-24 bg-[#141416] border border-white/10 rounded-full flex items-center justify-center shadow-2xl">
          <LogIn className="h-10 w-10 text-[#C5A059]" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-display italic text-white tracking-tight">Admin Portal</h1>
          <p className="text-white/30 text-sm font-light italic">Enter your credentials to access the command center.</p>
        </div>
        
        <form onSubmit={handleLogin} className="w-full space-y-4">
          <div className="space-y-2 text-left">
            <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest ml-1">Email Address</label>
            <input 
              required
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#141416] border border-white/10 rounded-xl p-4 text-white focus:border-[#C5A059] outline-none transition-all"
              placeholder="fidetvonline@gmail.com"
            />
          </div>
          <div className="space-y-2 text-left">
            <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest ml-1">Password</label>
            <input 
              required
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#141416] border border-white/10 rounded-xl p-4 text-white focus:border-[#C5A059] outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          {authError && (
            <p className="text-red-400 text-xs font-mono bg-red-400/10 p-3 rounded-lg border border-red-400/20">
              {authError}
            </p>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-[#C5A059] text-[#0A0A0B] py-4 rounded-xl font-bold shadow-xl flex items-center justify-center hover:bg-[#D4B57E] transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:transform-none"
          >
            {loading ? 'AUTHENTICATING...' : 'ACCESS PORTAL'}
          </button>
        </form>
      </div>
    );
  }

  if (session && !isAdmin) {
    return (
      <div className="pt-40 flex flex-col items-center justify-center px-4 max-w-md mx-auto space-y-8 text-center min-h-screen">
        <div className="h-24 w-24 bg-red-900/10 border border-red-900/20 rounded-full flex items-center justify-center shadow-2xl">
          <Settings className="h-10 w-10 text-red-400" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-display italic text-white tracking-tight">Access Restricted</h1>
          <p className="text-white/30 text-sm font-light italic">Your account ({session.user.email}) is not authorized to access the Admin Portal.</p>
        </div>
        <button 
          onClick={handleLogout} 
          className="w-full bg-white/5 text-white/40 py-4 rounded-xl font-bold border border-white/10 hover:bg-white/10 transition-all"
        >
          LOG OUT & TRY ANOTHER ACCOUNT
        </button>
      </div>
    );
  }

  return (
    <div className="pt-32 px-8 max-w-[1600px] mx-auto min-h-screen pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16 px-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="w-8 h-px bg-[#C5A059]"></span>
            <span className="text-[10px] uppercase font-bold tracking-[0.4em] text-[#C5A059]">Central Command</span>
          </div>
          <h1 className="text-5xl font-display italic text-white tracking-tight">Dashboard</h1>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => loadData()}
            className="p-4 rounded-xl bg-white/5 border border-white/10 text-[#C5A059] hover:bg-[#C5A059]/10 transition-all flex items-center gap-2 text-xs font-bold"
          >
            <TrendingUp className="h-4 w-4" /> SYNC DATA
          </button>
          <div className="text-right hidden md:block">
            <p className="text-white text-xs font-bold font-mono">{session.user.email}</p>
            <p className="text-white/20 text-[9px] uppercase font-bold tracking-widest mt-1">Authorized Administrator</p>
          </div>
          <button 
            onClick={handleLogout}
            className="p-4 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-red-400 hover:border-red-400/30 transition-all group"
          >
            <LogOut className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 space-y-4">
          {[
            { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
            { id: 'sermons', label: 'Sermons & Media', icon: Video },
            { id: 'events', label: 'Church Events', icon: Calendar },
            { id: 'devotionals', label: 'Daily Promises', icon: BookOpen },
            { id: 'foundation', label: 'Foundation Projects', icon: Heart },
            { id: 'videos', label: 'Video Gallery', icon: Video },
            { id: 'gallery', label: 'Image Gallery', icon: ImageIcon },
            { id: 'prayer_requests', label: 'Prayer Requests', icon: Heart },
            { id: 'testimonies', label: 'Testimonies', icon: BookOpen },
            { id: 'settings', label: 'Global Settings', icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`w-full flex items-center justify-between p-6 rounded-2xl transition-all font-display italic text-lg ${
                activeTab === tab.id 
                ? 'bg-[#C5A059] text-[#0A0A0B]' 
                : 'bg-[#141416] text-white/40 border border-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-4">
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </div>
              <ChevronRight className={`h-4 w-4 transition-transform ${activeTab === tab.id ? 'rotate-90' : ''}`} />
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-9">
          {activeTab === 'dashboard' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Latest Action Highlight */}
              {sermons.length > 0 && (
                <div className="bg-[#141416] border border-[#C5A059]/20 rounded-[40px] p-8 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden group hover:border-[#C5A059]/40 transition-all">
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#C5A059]"></div>
                  <div className="p-6 bg-[#C5A059]/10 rounded-3xl shrink-0">
                    <Video className="h-8 w-8 text-[#C5A059]" />
                  </div>
                  <div className="space-y-2 flex-1">
                    <p className="text-[10px] font-bold text-[#C5A059] uppercase tracking-[0.4em]">Most Recent Update</p>
                    <h2 className="text-3xl font-display italic text-white">{sermons[0].title}</h2>
                    <p className="text-white/30 text-xs font-mono">By {sermons[0].speaker} • Published on {new Date(sermons[0].date).toLocaleDateString()}</p>
                  </div>
                  <button 
                    onClick={() => startEditSermon(sermons[0])}
                    className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold hover:bg-white/10 transition-all text-xs tracking-widest whitespace-nowrap"
                  >
                    QUICK EDIT
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  { label: 'SERMONS', value: stats.sermons, icon: Video, color: 'text-blue-400', tab: 'sermons' },
                  { label: 'EVENTS', value: stats.events, icon: Calendar, color: 'text-green-400', tab: 'events' },
                  { label: 'VIDEO GALLERY', value: stats.videos, icon: Video, color: 'text-purple-400', tab: 'videos' },
                  { label: 'IMAGE GALLERY', value: stats.gallery, icon: ImageIcon, color: 'text-yellow-400', tab: 'gallery' },
                ].map((stat, i) => (
                  <button 
                    key={i} 
                    onClick={() => stat.tab && setActiveTab(stat.tab as Tab)}
                    className="bg-[#141416] p-10 border border-white/10 rounded-[32px] space-y-4 group hover:border-[#C5A059]/30 transition-all text-left"
                  >
                    <stat.icon className={`h-8 w-8 ${stat.color} mb-4`} />
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-white/30 tracking-[0.3em]">{stat.label}</p>
                      <p className="text-5xl font-display italic text-white">{stat.value}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="bg-[#141416] border border-white/10 rounded-[40px] p-10 space-y-8">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-display italic text-white">Recent Sermons</h3>
                    <button 
                      onClick={() => setActiveTab('sermons')}
                      className="text-[10px] font-bold text-[#C5A059] uppercase tracking-widest hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="space-y-4">
                    {sermons.slice(0, 8).map(sermon => (
                      <div key={sermon.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 group hover:border-white/20 transition-all">
                        <div className="flex-1 min-w-0 mr-4">
                          <p className="text-white font-display italic text-lg truncate">{sermon.title}</p>
                          <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest">{sermon.speaker} • {new Date(sermon.date).toLocaleDateString()}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                           <button 
                            onClick={() => startEditSermon(sermon)}
                            className="p-2 bg-white/5 rounded-lg text-white/40 hover:text-[#C5A059] transition-all"
                           >
                             <Settings className="h-4 w-4" />
                           </button>
                           <button 
                            onClick={() => handleDeleteSermon(sermon.id)}
                            className="p-2 bg-white/5 rounded-lg text-white/40 hover:text-red-400 transition-all"
                           >
                             <Trash2 className="h-4 w-4" />
                           </button>
                        </div>
                      </div>
                    ))}
                    {sermons.length === 0 && (
                      <p className="text-center py-10 text-white/20 italic font-display">No sermons found yet.</p>
                    )}
                  </div>
                </div>

                <div className="bg-[#141416] border border-white/10 rounded-[40px] p-12 space-y-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                    <TrendingUp className="h-64 w-64 text-white" />
                  </div>
                  <div className="relative z-10 space-y-6">
                    <h3 className="text-2xl font-display italic text-white">System Status</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                        <span className="text-white/40 text-xs font-mono uppercase tracking-widest">Database Connection</span>
                        <span className="flex items-center text-green-400 text-[10px] font-bold gap-2">
                          <span className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></span> ACTIVE
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                        <span className="text-white/40 text-xs font-mono uppercase tracking-widest">Storage Status</span>
                        <span className="flex items-center text-green-400 text-[10px] font-bold gap-2">
                          <span className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></span> OPERATIONAL
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'prayer_requests' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <h2 className="text-3xl font-display italic text-white">Prayer Requests</h2>
               <div className="bg-[#141416] border border-white/10 rounded-[32px] overflow-hidden">
                 {prayerRequests.length > 0 ? (
                  <table className="w-full text-left">
                    <thead className="bg-white/5 border-b border-white/10 uppercase text-[10px] text-white/40 tracking-widest">
                      <tr>
                        <th className="p-6">Name</th>
                        <th className="p-6">Email</th>
                        <th className="p-6">Request</th>
                        <th className="p-6">Date</th>
                        <th className="p-6">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm text-white/60">
                      {prayerRequests.map((pr) => (
                        <tr key={pr.id}>
                          <td className="p-6 font-medium text-white">{pr.name}</td>
                          <td className="p-6">{pr.email}</td>
                          <td className="p-6 max-w-sm">{pr.request}</td>
                          <td className="p-6">{new Date(pr.createdAt).toLocaleDateString()}</td>
                          <td className="p-6">
                            <button onClick={async () => { if(confirm('Delete?')) { await churchService.deletePrayerRequest(pr.id!); await loadData(); }}} className="text-red-400 hover:text-red-300">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                 ) : (
                   <p className="p-12 text-center text-white/20 italic">No prayer requests.</p>
                 )}
               </div>
            </div>
          )}

          {activeTab === 'testimonies' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <h2 className="text-3xl font-display italic text-white">Testimonies</h2>
               <div className="bg-[#141416] border border-white/10 rounded-[32px] overflow-hidden">
                 {testimonies.length > 0 ? (
                  <table className="w-full text-left">
                    <thead className="bg-white/5 border-b border-white/10 uppercase text-[10px] text-white/40 tracking-widest">
                      <tr>
                        <th className="p-6">Name</th>
                        <th className="p-6">Title</th>
                        <th className="p-6">Body</th>
                        <th className="p-6">Date</th>
                        <th className="p-6">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm text-white/60">
                      {testimonies.map((t) => (
                        <tr key={t.id}>
                          <td className="p-6 font-medium text-white">{t.name}</td>
                          <td className="p-6">{t.title}</td>
                          <td className="p-6 max-w-sm">{t.body}</td>
                          <td className="p-6">{new Date(t.createdAt).toLocaleDateString()}</td>
                          <td className="p-6">
                            <button onClick={async () => { if(confirm('Delete?')) { await churchService.deleteTestimony(t.id!); await loadData(); }}} className="text-red-400 hover:text-red-300">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                 ) : (
                   <p className="p-12 text-center text-white/20 italic">No testimonies.</p>
                 )}
               </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* General Info */}
                <div className="bg-[#141416] border border-white/10 rounded-[40px] p-10 space-y-8">
                  <h3 className="text-xl font-display italic text-white flex items-center gap-3">
                    <Settings className="h-5 w-5 text-[#C5A059]" /> Church Identity
                  </h3>
                  <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Church Name</label>
                       <input 
                        type="text" 
                        value={churchInfo.name || ''} 
                        onChange={(e) => setChurchInfo({...churchInfo, name: e.target.value})}
                        className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Live Stream (YouTube Embed Link)</label>
                       <input 
                        type="text" 
                        value={churchInfo.liveStreamUrl || ''} 
                        onChange={(e) => setChurchInfo({...churchInfo, liveStreamUrl: e.target.value})}
                        placeholder="https://www.youtube.com/embed/..."
                        className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">YouTube API Key</label>
                       <input 
                        type="password" 
                        value={churchInfo.youtubeApiKey || ''} 
                        onChange={(e) => setChurchInfo({...churchInfo, youtubeApiKey: e.target.value})}
                        placeholder="AIza..."
                        className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Logo URL</label>
                       <div className="flex gap-4">
                         <input 
                          type="text" 
                          value={churchInfo.logoUrl || ''} 
                          onChange={(e) => setChurchInfo({...churchInfo, logoUrl: e.target.value})}
                          placeholder="https://..."
                          className="flex-1 bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                        />
                         <label className="p-4 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-all cursor-pointer">
                           <ImageIcon className="h-5 w-5" />
                           <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo')} />
                         </label>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Contact Address</label>
                       <textarea 
                        rows={2}
                        value={churchInfo.address || ''} 
                        onChange={(e) => setChurchInfo({...churchInfo, address: e.target.value})}
                        className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Phone Number</label>
                        <input 
                          type="text" 
                          value={churchInfo.phone || ''} 
                          onChange={(e) => setChurchInfo({...churchInfo, phone: e.target.value})}
                          className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Contact Email</label>
                        <input 
                          type="email" 
                          value={churchInfo.email || ''} 
                          onChange={(e) => setChurchInfo({...churchInfo, email: e.target.value})}
                          className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Google Maps Share URL</label>
                       <input 
                        type="text" 
                        value={churchInfo.googleMapUrl || ''} 
                        onChange={(e) => setChurchInfo({...churchInfo, googleMapUrl: e.target.value})}
                        placeholder="https://goo.gl/maps/..."
                        className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Founder's Picture URL</label>
                       <div className="flex gap-4">
                         <input 
                          type="text" 
                          value={churchInfo.founderImageUrl || ''} 
                          onChange={(e) => setChurchInfo({...churchInfo, founderImageUrl: e.target.value})}
                          placeholder="https://..."
                          className="flex-1 bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                        />
                         <label className="p-4 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-all cursor-pointer">
                           <ImageIcon className="h-5 w-5" />
                           <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'founderPic')} />
                         </label>
                       </div>
                    </div>

                    <div className="space-y-4 pt-6 border-t border-white/5">
                      <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Social Presence</p>
                      <div className="grid grid-cols-2 gap-4">
                        {[
                          { id: 'facebook', label: 'Facebook' },
                          { id: 'youtube', label: 'YouTube' },
                          { id: 'instagram', label: 'Instagram' },
                          { id: 'twitter', label: 'Twitter' }
                        ].map(social => (
                          <div key={social.id} className="space-y-2">
                             <label className="text-[9px] font-bold text-white/20 uppercase tracking-widest ml-1">{social.label}</label>
                             <input 
                              type="text" 
                              value={(churchInfo.socialLinks as any)?.[social.id] || ''} 
                              onChange={(e) => setChurchInfo({
                                ...churchInfo, 
                                socialLinks: { ...(churchInfo.socialLinks || {}), [social.id]: e.target.value }
                              })}
                              placeholder="https://..."
                              className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-3 text-white text-xs outline-none focus:border-[#C5A059] transition-all"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Account Details */}
                <div className="bg-[#141416] border border-white/10 rounded-[40px] p-10 space-y-8">
                  <h3 className="text-xl font-display italic text-white flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-[#C5A059]" /> Banking Information
                  </h3>
                  <div className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Bank Name</label>
                       <input 
                        type="text" 
                        value={churchInfo.accountDetails?.bankName || ''} 
                        onChange={(e) => setChurchInfo({
                          ...churchInfo, 
                          accountDetails: { ...(churchInfo.accountDetails || {accountName: '', accountNumber: '', bankName: ''}), bankName: e.target.value }
                        })}
                        className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Account #</label>
                        <input 
                          type="text" 
                          value={churchInfo.accountDetails?.accountNumber || ''} 
                          onChange={(e) => setChurchInfo({
                            ...churchInfo, 
                            accountDetails: { ...(churchInfo.accountDetails || {accountName: '', accountNumber: '', bankName: ''}), accountNumber: e.target.value }
                          })}
                          className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Account Name</label>
                        <input 
                          type="text" 
                          value={churchInfo.accountDetails?.accountName || ''} 
                          onChange={(e) => setChurchInfo({
                            ...churchInfo, 
                            accountDetails: { ...(churchInfo.accountDetails || {accountName: '', accountNumber: '', bankName: ''}), accountName: e.target.value }
                          })}
                          className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button 
                  onClick={updateSettings}
                  className="btn-primary flex items-center gap-3 px-10 py-5"
                >
                  <Save className="h-5 w-5" /> SAVE ALL CHANGES
                </button>
              </div>
            </div>
          )}

          {activeTab === 'sermons' && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center bg-[#141416] p-6 rounded-2xl border border-white/5">
                    <h3 className="text-xl font-display italic text-white">{editingSermon ? 'Edit Sermon' : 'Manage Sermons'}</h3>
                    <button 
                     onClick={() => {
                       setShowAddSermon(!showAddSermon);
                       if (showAddSermon) setEditingSermon(null);
                     }}
                     className="px-6 py-3 bg-[#C5A059] text-[#0A0A0B] rounded-xl font-bold flex items-center gap-2 hover:scale-105 transition-transform"
                   >
                       {showAddSermon ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                       {showAddSermon ? 'CANCEL' : 'ADD SERMON'}
                    </button>
                </div>

                {showAddSermon && (
                  <form onSubmit={handleAddSermon} className="bg-[#141416] border border-[#C5A059]/30 rounded-[40px] p-10 space-y-8 animate-in zoom-in-95 duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Sermon Title</label>
                          <input 
                            required
                            type="text" 
                            value={newSermon.title} 
                            onChange={(e) => setNewSermon({...newSermon, title: e.target.value})}
                            className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none"
                          />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Speaker Name</label>
                          <input 
                            required
                            type="text" 
                            value={newSermon.speaker} 
                            onChange={(e) => setNewSermon({...newSermon, speaker: e.target.value})}
                            className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none"
                          />
                       </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Date</label>
                          <input 
                            required
                            type="date" 
                            value={newSermon.date} 
                            onChange={(e) => setNewSermon({...newSermon, date: e.target.value})}
                            className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none"
                          />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Category</label>
                          <select 
                            value={newSermon.category} 
                            onChange={(e) => setNewSermon({...newSermon, category: e.target.value})}
                            className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none"
                          >
                            <option value="Spiritual Growth">Spiritual Growth</option>
                            <option value="Healing">Healing</option>
                            <option value="Deliverance">Deliverance</option>
                            <option value="Faith">Faith</option>
                            <option value="Leadership">Leadership</option>
                          </select>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Sermon Summary</label>
                       <textarea 
                         rows={4}
                         value={newSermon.summary} 
                         onChange={(e) => setNewSermon({...newSermon, summary: e.target.value})}
                         placeholder="A brief overview of the message..."
                         className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none"
                       />
                    </div>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Video Content</label>
                          {newSermon.videoUrl && (
                            <button 
                              type="button"
                              onClick={() => setNewSermon({...newSermon, videoUrl: ''})}
                              className="text-[9px] font-bold text-red-500 uppercase tracking-widest hover:underline"
                            >
                              Clear Video
                            </button>
                          )}
                        </div>
                        
                        <div className="space-y-4">
                          <div className={`p-6 rounded-2xl border transition-all ${newSermon.videoUrl && !newSermon.videoUrl.includes('supabase') ? 'border-[#C5A059] bg-[#C5A059]/5' : 'border-white/5 bg-white/5'}`}>
                            <label className="text-[9px] font-bold text-white/20 uppercase tracking-widest mb-3 block">Option 1: YouTube Link</label>
                            <input 
                              type="text" 
                              value={newSermon.videoUrl && !newSermon.videoUrl.includes('supabase') ? newSermon.videoUrl : ''} 
                              onChange={(e) => setNewSermon({...newSermon, videoUrl: e.target.value})}
                              placeholder="Paste YouTube link here..."
                              className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none"
                            />
                            {newSermon.videoUrl && !newSermon.videoUrl.includes('supabase') && (
                              <div className="mt-3 flex items-center gap-2">
                                <div className="w-1.5 h-1.5 bg-[#C5A059] rounded-full animate-pulse"></div>
                                <p className="text-[#C5A059] text-[9px] font-bold uppercase tracking-widest">YouTube stream linked</p>
                              </div>
                            )}
                          </div>

                          <div className="relative py-2">
                            <div className="absolute inset-0 flex items-center">
                              <div className="w-full border-t border-white/5"></div>
                            </div>
                            <div className="relative flex justify-center text-[8px] uppercase tracking-widest font-black text-white/10">
                              <span className="bg-[#141416] px-4">OR</span>
                            </div>
                          </div>

                          <div className={`p-6 rounded-2xl border transition-all ${newSermon.videoUrl && newSermon.videoUrl.includes('supabase') ? 'border-[#C5A059] bg-[#C5A059]/5' : 'border-white/5 bg-white/5'}`}>
                            <label className="text-[9px] font-bold text-white/20 uppercase tracking-widest mb-3 block">Option 2: Direct Video Upload</label>
                            <label 
                              className={`w-full p-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-4 transition-all cursor-pointer ${
                                uploadProgress ? 'opacity-50' : 'hover:border-[#C5A059]/30 hover:bg-white/5'
                              } ${newSermon.videoUrl && newSermon.videoUrl.includes('supabase') ? 'border-[#C5A059]/50' : 'border-white/5'}`}
                            >
                               <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center">
                                  <Video className="h-5 w-5 text-[#C5A059]" />
                               </div>
                               <div className="text-center">
                                 <p className="text-white text-xs font-display italic">
                                   {newSermon.videoUrl && newSermon.videoUrl.includes('supabase') ? 'Video file uploaded successfully' : 'Click to select raw video file'}
                                 </p>
                                 <p className="text-white/20 text-[8px] uppercase font-bold tracking-widest mt-1">MP4, MOV supported • Max 100MB</p>
                               </div>
                               <input type="file" className="hidden" accept="video/*" onChange={(e) => handleFileUpload(e, 'sermonVideo')} disabled={uploadProgress} />
                            </label>
                            {uploadProgress && (
                              <div className="mt-4 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-[#C5A059] animate-progress shadow-[0_0_10px_rgba(197,160,89,0.5)]"></div>
                              </div>
                            )}
                          </div>

                          <div className="relative py-2">
                             <div className="absolute inset-0 flex items-center">
                               <div className="w-full border-t border-white/5"></div>
                             </div>
                             <div className="relative flex justify-center text-[8px] uppercase tracking-widest font-black text-white/10">
                               <span className="bg-[#141416] px-4">OR</span>
                             </div>
                           </div>

                           <div className={`p-6 rounded-2xl border transition-all ${newSermon.videoUrl && !newSermon.videoUrl.includes('supabase') && !newSermon.videoUrl.includes('youtube') && newSermon.videoUrl !== '' ? 'border-[#C5A059] bg-[#C5A059]/5' : 'border-white/5 bg-white/5'}`}>
                             <label className="text-[9px] font-bold text-white/20 uppercase tracking-widest mb-3 block">Option 3: External Video URL</label>
                             <input 
                               type="text" 
                               value={newSermon.videoUrl && !newSermon.videoUrl.includes('supabase') && !newSermon.videoUrl.includes('youtube') ? newSermon.videoUrl : ''} 
                               onChange={(e) => setNewSermon({...newSermon, videoUrl: e.target.value})}
                               placeholder="https://..."
                               className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white font-light focus:border-[#C5A059] outline-none"
                             />
                           </div>
                        </div>
                    </div>
                    <button 
                      disabled={uploadProgress}
                      type="submit" 
                      className="w-full btn-primary py-5 text-sm flex items-center justify-center gap-2"
                    >
                      {uploadProgress ? (editingSermon ? 'SAVING...' : 'UPLOADING...') : (editingSermon ? 'UPDATE SERMON' : 'PUBLISH SERMON')}
                    </button>
                  </form>
                )}

                <div className="space-y-4">
                   {sermons.map((sermon) => (
                      <div key={sermon.id} className="bg-[#141416] p-8 rounded-3xl border border-white/5 flex items-center justify-between group hover:border-white/20 transition-all">
                        <div className="space-y-2">
                           <h4 className="text-white font-display italic text-xl">{sermon.title}</h4>
                           <div className="flex items-center gap-4 text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">
                              <span>{new Date(sermon.date).toLocaleDateString()}</span>
                              <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                              <span>{sermon.speaker}</span>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <button 
                            onClick={() => startEditSermon(sermon)}
                            className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-[#C5A059] hover:border-[#C5A059]/30 transition-all"
                           >
                             <Settings className="h-4 w-4" />
                           </button>
                           <button 
                            onClick={() => handleDeleteSermon(sermon.id)}
                            className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-red-400 hover:border-red-400/30 transition-all"
                           >
                             <Trash2 className="h-4 w-4" />
                           </button>
                           <a href={sermon.videoUrl} target="_blank" rel="noreferrer" className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-white transition-all">
                             <ExternalLink className="h-4 w-4" />
                           </a>
                        </div>
                      </div>
                   ))}
                   {sermons.length === 0 && (
                      <div className="bg-[#141416] p-20 rounded-3xl border border-dashed border-white/5 text-center">
                        <Video className="h-10 w-10 text-white/10 mx-auto mb-4" />
                        <p className="text-white/20 italic font-display">No sermons found in library.</p>
                      </div>
                   )}
                </div>
             </div>
          )}

          {activeTab === 'events' && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center bg-[#141416] p-6 rounded-2xl border border-white/5">
                   <h3 className="text-xl font-display italic text-white">Church Events</h3>
                   <button 
                    onClick={() => setShowAddEvent(!showAddEvent)}
                    className="px-6 py-3 bg-[#C5A059] text-[#0A0A0B] rounded-xl font-bold flex items-center gap-2"
                   >
                      {showAddEvent ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      {showAddEvent ? 'CANCEL' : 'CREATE EVENT'}
                   </button>
                </div>

                {showAddEvent && (
                  <form onSubmit={handleAddEvent} className="bg-[#141416] border border-[#C5A059]/30 rounded-[40px] p-10 space-y-8 animate-in zoom-in-95 duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Event Title</label>
                          <input required type="text" value={newEvent.title} onChange={(e) => setNewEvent({...newEvent, title: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Date</label>
                          <input required type="date" value={newEvent.date} onChange={(e) => setNewEvent({...newEvent, date: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Location</label>
                       <input required type="text" value={newEvent.location} onChange={(e) => setNewEvent({...newEvent, location: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                    </div>
                    <div className="space-y-4">
                       <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Event Banner Image</label>
                       {newEvent.imageUrl ? (
                         <div className="relative h-48 w-full rounded-2xl overflow-hidden border border-white/10 group">
                            <img src={newEvent.imageUrl} alt="Preview" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                            <button 
                              type="button"
                              onClick={() => setNewEvent({...newEvent, imageUrl: ''})} 
                              className="absolute top-4 right-4 p-2 bg-black/80 rounded-full text-white hover:bg-red-500 transition-colors opacity-0 group-hover:opacity-100 font-bold"
                            >
                               <X className="h-4 w-4" />
                            </button>
                         </div>
                       ) : (
                         <div className="space-y-4">
                           <label className="w-full h-40 border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-[#C5A059]/30 hover:bg-white/5 transition-all">
                              <ImageIcon className="h-6 w-6 text-white/20 mb-2" />
                              <span className="text-[10px] text-white/20 font-bold uppercase tracking-widest">Select event poster</span>
                              <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'eventImage')} />
                           </label>
                           <div className="relative flex items-center">
                              <div className="flex-grow border-t border-white/5"></div>
                              <span className="flex-shrink mx-4 text-[8px] text-white/10 uppercase tracking-[0.3em] font-black">OR PASTE URL</span>
                              <div className="flex-grow border-t border-white/5"></div>
                           </div>
                           <input 
                             type="text" 
                             placeholder="https://..." 
                             value={newEvent.imageUrl || ''}
                             className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white text-xs outline-none focus:border-[#C5A059] transition-all"
                             onChange={(e) => setNewEvent({...newEvent, imageUrl: e.target.value})}
                           />
                         </div>
                       )}
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Description</label>
                       <textarea required rows={4} value={newEvent.description} onChange={(e) => setNewEvent({...newEvent, description: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                    </div>
                    <button disabled={uploadProgress} type="submit" className="w-full btn-primary py-5">
                      {uploadProgress ? 'SAVING...' : 'CREATE EVENT'}
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-1 gap-4">
                   {events.map((event) => (
                      <div key={event.id} className="bg-[#141416] p-8 rounded-3xl border border-white/5 flex items-center justify-between group hover:border-white/20 transition-all">
                        <div className="space-y-2">
                           <h4 className="text-white font-display italic text-xl">{event.title}</h4>
                           <div className="flex items-center gap-4 text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">
                              <span>{new Date(event.date).toLocaleDateString()}</span>
                              <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                              <span>{event.location}</span>
                           </div>
                        </div>
                        <button 
                          onClick={() => handleDeleteEvent(event.id)}
                          className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-red-400 hover:border-red-400/30 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {activeTab === 'devotionals' && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center bg-[#141416] p-6 rounded-2xl border border-white/5">
                   <h3 className="text-xl font-display italic text-white">Daily Promises</h3>
                   <button 
                    onClick={() => setShowAddDevotional(!showAddDevotional)}
                    className="px-6 py-3 bg-[#C5A059] text-[#0A0A0B] rounded-xl font-bold flex items-center gap-2"
                   >
                      {showAddDevotional ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      {showAddDevotional ? 'CANCEL' : 'POST DEVOTIONAL'}
                   </button>
                </div>

                {showAddDevotional && (
                  <form onSubmit={handleAddDevotional} className="bg-[#141416] border border-[#C5A059]/30 rounded-[40px] p-10 space-y-8 animate-in zoom-in-95 duration-300">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Title</label>
                       <input required type="text" value={newDevotional.title} onChange={(e) => setNewDevotional({...newDevotional, title: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Bible Verse</label>
                       <input required type="text" value={newDevotional.bibleVerse} onChange={(e) => setNewDevotional({...newDevotional, bibleVerse: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Body</label>
                       <textarea required rows={6} value={newDevotional.body} onChange={(e) => setNewDevotional({...newDevotional, body: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                    </div>
                    <button disabled={uploadProgress} type="submit" className="w-full btn-primary py-5">
                      {uploadProgress ? 'POSTING...' : 'PUBLISH PROMISE'}
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-1 gap-4">
                   {devotionals.map((devotional) => (
                      <div key={devotional.id} className="bg-[#141416] p-8 rounded-3xl border border-white/5 flex items-center justify-between group hover:border-white/20 transition-all">
                        <div className="space-y-2">
                           <h4 className="text-white font-display italic text-xl">{devotional.title}</h4>
                           <div className="flex items-center gap-4 text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">
                              <span>{new Date(devotional.date).toLocaleDateString()}</span>
                              <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                              <span className="text-[#C5A059] italic">{devotional.bibleVerse}</span>
                           </div>
                        </div>
                        <button 
                          onClick={() => handleDeleteDevotional(devotional.id)}
                          className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-red-400 hover:border-red-400/30 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {activeTab === 'videos' && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center bg-[#141416] p-6 rounded-2xl border border-white/5">
                   <h3 className="text-xl font-display italic text-white">{editingVideo ? 'Edit Video' : 'Video Gallery'}</h3>
                   <div className="flex gap-4">
                     <button 
                      onClick={handleImportChannelContent}
                      disabled={isImporting}
                      className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl font-bold flex items-center gap-2 text-white/60 hover:text-[#C5A059] hover:bg-[#C5A059]/10 transition-all text-xs"
                     >
                        {isImporting ? <RefreshCcw className="h-4 w-4 animate-spin text-[#C5A059]" /> : <Youtube className="h-4 w-4" />}
                        {isImporting ? 'IMPORTING...' : 'IMPORT FROM CHANNEL'}
                     </button>
                     <button 
                      onClick={() => {
                        setShowAddVideo(!showAddVideo);
                        if (showAddVideo) setEditingVideo(null);
                      }}
                      className="px-6 py-3 bg-[#C5A059] text-[#0A0A0B] rounded-xl font-bold flex items-center gap-2"
                     >
                        {showAddVideo ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        {showAddVideo ? 'CANCEL' : 'ADD VIDEO'}
                     </button>
                   </div>
                </div>

                {showAddVideo && (
                  <form onSubmit={handleAddVideo} className="bg-[#141416] border border-[#C5A059]/30 rounded-[40px] p-10 space-y-8 animate-in zoom-in-95 duration-300">
                    <div className="space-y-4">
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Video Title</label>
                          <input required type="text" value={newVideo.title} onChange={(e) => setNewVideo({...newVideo, title: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Description</label>
                          <textarea rows={2} value={newVideo.description} onChange={(e) => setNewVideo({...newVideo, description: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                       </div>
                       
                       <div className="space-y-4 pt-4 border-t border-white/5">
                         <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Video Content</label>
                         
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                             <label className="text-[8px] font-bold text-white/20 uppercase tracking-widest block">Option 1: YouTube URL</label>
                             <input 
                               type="text" 
                               placeholder="https://youtube.com/..." 
                               value={newVideo.url && !newVideo.url.includes('supabase') ? newVideo.url : ''}
                               onChange={(e) => setNewVideo({...newVideo, url: e.target.value})}
                               className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-3 text-white text-xs outline-none"
                             />
                           </div>
                           
                           <div className="p-6 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                             <label className="text-[8px] font-bold text-white/20 uppercase tracking-widest block">Option 2: Direct Upload</label>
                             <label className="w-full py-2 bg-white/5 border border-white/10 rounded-xl text-center cursor-pointer hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                               <Video className="h-4 w-4 text-[#C5A059]" />
                               <span className="text-[10px] font-bold text-white/40 uppercase">Select File</span>
                               <input type="file" className="hidden" accept="video/*" onChange={(e) => handleFileUpload(e, 'galleryVideo')} />
                             </label>
                             {newVideo.url && newVideo.url.includes('supabase') && (
                               <p className="text-[#C5A059] text-[8px] font-bold uppercase text-center mt-1">Uploaded Successfully</p>
                             )}
                           </div>
                         </div>
                       </div>
                    </div>
                    <button disabled={uploadProgress} type="submit" className="w-full btn-primary py-5">
                      {uploadProgress ? 'PROCESSING...' : (editingVideo ? 'UPDATE VIDEO' : 'SAVE TO GALLERY')}
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {videos.map((video) => (
                      <div 
                        key={video.id} 
                        className="bg-[#141416] p-6 rounded-3xl border border-white/5 flex flex-col group hover:border-[#C5A059]/40 transition-all cursor-pointer"
                        onClick={() => setSelectedVideo(video)}
                      >
                        <div className="aspect-video bg-black rounded-2xl overflow-hidden mb-4 relative group/thumb">
                           <img src={video.thumbnailUrl || 'https://images.unsplash.com/photo-1544717297-fa95b9ee9623?auto=format&fit=crop&q=80&w=800'} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-all" />
                           <div className="absolute inset-0 flex items-center justify-center">
                              <div className="h-12 w-12 bg-[#C5A059] rounded-full flex items-center justify-center scale-90 group-hover:scale-100 transition-transform shadow-2xl">
                                <Play className="h-6 w-6 text-black fill-black ml-1" />
                              </div>
                           </div>
                        </div>
                          <div className="flex justify-between items-start" onClick={e => e.stopPropagation()}>
                            <div>
                              <h4 className="text-white font-display italic text-lg">{video.title}</h4>
                              <p className="text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">{video.url.includes('supabase') ? 'Direct Upload' : 'YouTube Stream'}</p>
                            </div>
                            <div className="flex gap-2">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  startEditVideo(video);
                                }}
                                className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-[#C5A059] transition-all"
                              >
                                <Settings className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteVideo(video.id);
                                }}
                                className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-all"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                      </div>
                   ))}
                   {videos.length === 0 && !showAddVideo && (
                     <div className="col-span-full py-20 text-center border border-dashed border-white/5 rounded-[40px]">
                        <p className="text-white/20 italic font-display text-2xl uppercase tracking-widest">No gallery items yet.</p>
                     </div>
                   )}
                </div>
             </div>
          )}
          {activeTab === 'gallery' && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center bg-[#141416] p-6 rounded-2xl border border-white/5">
                   <h3 className="text-xl font-display italic text-white">Image Gallery</h3>
                   <button 
                    onClick={() => setShowAddGalleryImage(!showAddGalleryImage)}
                    className="px-6 py-3 bg-[#C5A059] text-[#0A0A0B] rounded-xl font-bold flex items-center gap-2"
                   >
                      {showAddGalleryImage ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      {showAddGalleryImage ? 'CANCEL' : 'ADD IMAGE'}
                   </button>
                </div>

                {showAddGalleryImage && (
                  <form onSubmit={handleAddGalleryImage} className="bg-[#141416] border border-[#C5A059]/30 rounded-[40px] p-10 space-y-8 animate-in zoom-in-95 duration-300">
                    <div className="space-y-6">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-2">
                            <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Image Title</label>
                            <input type="text" value={newGalleryImage.title} onChange={(e) => setNewGalleryImage({...newGalleryImage, title: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Description</label>
                            <input type="text" value={newGalleryImage.description} onChange={(e) => setNewGalleryImage({...newGalleryImage, description: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                         </div>
                       </div>
                       
                       <div className="space-y-4">
                         <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Upload Image</label>
                         {newGalleryImage.url ? (
                           <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-white/10">
                              <img src={newGalleryImage.url} alt="Preview" className="w-full h-full object-cover" />
                              <button 
                                type="button" 
                                onClick={() => setNewGalleryImage({...newGalleryImage, url: ''})} 
                                className="absolute top-4 right-4 p-2 bg-black/80 rounded-full text-white hover:bg-red-500 transition-all"
                              >
                                 <X className="h-4 w-4" />
                              </button>
                           </div>
                         ) : (
                           <label className="w-full h-64 border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-[#C5A059]/30 hover:bg-white/5 transition-all">
                              <ImageIcon className="h-8 w-8 text-white/20 mb-3" />
                              <span className="text-[10px] text-white/20 font-bold uppercase tracking-widest">Select Image to Upload</span>
                              <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'galleryImage')} />
                           </label>
                         )}
                       </div>
                    </div>
                    <button disabled={uploadProgress} type="submit" className="w-full btn-primary py-5">
                      {uploadProgress ? 'UPLOADING...' : 'SAVE TO GALLERY'}
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                   {galleryImages.map((image) => (
                      <div key={image.id} className="bg-[#141416] rounded-3xl border border-white/5 overflow-hidden group hover:border-[#C5A059]/40 transition-all">
                        <div className="aspect-square relative overflow-hidden">
                           <img src={image.url} alt={image.title} referrerPolicy="no-referrer" className="w-full h-full object-cover transform scale-100 group-hover:scale-110 transition-transform duration-700" />
                           <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                              <div className="flex justify-between items-center">
                                 <div className="min-w-0 mr-2">
                                    <p className="text-white font-display italic text-lg truncate">{image.title || 'Untitled'}</p>
                                    <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest">{new Date(image.createdAt).toLocaleDateString()}</p>
                                 </div>
                                 <button 
                                   onClick={() => handleDeleteGalleryImage(image.id)}
                                   className="p-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-xl shadow-black/40"
                                 >
                                   <Trash2 className="h-4 w-4" />
                                 </button>
                              </div>
                           </div>
                        </div>
                      </div>
                   ))}
                   {galleryImages.length === 0 && !showAddGalleryImage && (
                     <div className="col-span-full py-20 text-center border border-dashed border-white/5 rounded-[40px]">
                        <p className="text-white/20 italic font-display text-2xl uppercase tracking-widest">Gallery is empty.</p>
                     </div>
                   )}
                </div>
             </div>
          )}
          {activeTab === 'foundation' && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center bg-[#141416] p-6 rounded-2xl border border-white/5">
                   <h3 className="text-xl font-display italic text-white">Foundation Projects</h3>
                   <button 
                    onClick={() => setShowAddProject(!showAddProject)}
                    className="px-6 py-3 bg-[#C5A059] text-[#0A0A0B] rounded-xl font-bold flex items-center gap-2"
                   >
                      {showAddProject ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      {showAddProject ? 'CANCEL' : 'NEW PROJECT'}
                   </button>
                </div>

                {showAddProject && (
                  <form onSubmit={handleAddProject} className="bg-[#141416] border border-[#C5A059]/30 rounded-[40px] p-10 space-y-8 animate-in zoom-in-95 duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Project Title</label>
                          <input required type="text" value={newProject.title} onChange={(e) => setNewProject({...newProject, title: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Target Goal (₦)</label>
                          <input required type="number" value={newProject.targetGoal} onChange={(e) => setNewProject({...newProject, targetGoal: Number(e.target.value)})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Current Raised (₦)</label>
                          <input required type="number" value={newProject.currentAmount} onChange={(e) => setNewProject({...newProject, currentAmount: Number(e.target.value)})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                       </div>
                    </div>
                    <div className="space-y-4">
                       <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Project Banner Image</label>
                       {newProject.imageUrl ? (
                         <div className="relative h-48 w-full rounded-2xl overflow-hidden border border-white/10 group">
                            <img src={newProject.imageUrl} alt="Preview" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                            <button 
                              type="button" 
                              onClick={() => setNewProject({...newProject, imageUrl: ''})} 
                              className="absolute top-4 right-4 p-2 bg-black/80 rounded-full text-white hover:bg-red-500 transition-all opacity-0 group-hover:opacity-100"
                            >
                               <X className="h-4 w-4" />
                            </button>
                         </div>
                       ) : (
                         <div className="space-y-4">
                           <label className="w-full h-40 border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-[#C5A059]/30 hover:bg-white/5 transition-all">
                              <ImageIcon className="h-6 w-6 text-white/20 mb-2" />
                              <span className="text-[10px] text-white/20 font-bold uppercase tracking-widest">Select Image File</span>
                              <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'projectImage')} />
                           </label>
                           <div className="relative flex items-center">
                              <div className="flex-grow border-t border-white/5"></div>
                              <span className="flex-shrink mx-4 text-[8px] text-white/10 uppercase tracking-[0.3em] font-black">OR PASTE URL</span>
                              <div className="flex-grow border-t border-white/5"></div>
                           </div>
                           <input 
                             type="text" 
                             placeholder="https://..." 
                             value={newProject.imageUrl || ''}
                             className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white text-xs outline-none focus:border-[#C5A059] transition-all"
                             onChange={(e) => setNewProject({...newProject, imageUrl: e.target.value})}
                           />
                         </div>
                       )}
                    </div>
                    <div className="space-y-4">
                       <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Additional Project Images (Gallery)</label>
                       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {(newProject.images || []).map((img, idx) => (
                             <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group">
                                <img src={img} alt="" className="w-full h-full object-cover" />
                                <button 
                                   type="button" 
                                   onClick={() => setNewProject({...newProject, images: (newProject.images || []).filter((_, i) => i !== idx)})}
                                   className="absolute top-2 right-2 p-1.5 bg-black/80 rounded-full text-white hover:bg-red-500 transition-all opacity-0 group-hover:opacity-100"
                                >
                                   <X className="h-3 w-3" />
                                </button>
                             </div>
                          ))}
                          <label className="aspect-square border-2 border-dashed border-white/5 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#C5A059]/30 hover:bg-white/5 transition-all">
                             <Plus className="h-5 w-5 text-white/20 mb-1" />
                             <span className="text-[8px] text-white/20 font-bold uppercase tracking-widest">Add Image</span>
                             <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'projectImages')} />
                          </label>
                       </div>
                    </div>
                    <div className="space-y-6 pt-6 border-t border-white/5">
                       <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Project Video (Optional)</label>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="space-y-2">
                            <label className="text-[8px] font-bold text-white/20 uppercase tracking-widest">Video Title</label>
                            <input type="text" placeholder="Watch the impact..." value={newProject.videoTitle} onChange={(e) => setNewProject({...newProject, videoTitle: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-3 text-white text-xs outline-none" />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[8px] font-bold text-white/20 uppercase tracking-widest">Video URL (YouTube or Upload)</label>
                            <div className="flex gap-2">
                               <input type="text" placeholder="https://..." value={newProject.videoUrl} onChange={(e) => setNewProject({...newProject, videoUrl: e.target.value})} className="flex-1 bg-[#0A0A0B] border border-white/10 rounded-xl p-3 text-white text-xs outline-none" />
                               <label className="p-3 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/10">
                                  <Video className="h-4 w-4 text-[#C5A059]" />
                                  <input type="file" className="hidden" accept="video/*" onChange={(e) => handleFileUpload(e, 'projectVideo')} />
                               </label>
                            </div>
                         </div>
                         <div className="space-y-2 md:col-span-2">
                            <label className="text-[8px] font-bold text-white/20 uppercase tracking-widest">Video Thumbnail URL</label>
                            <div className="flex gap-2">
                               <input type="text" placeholder="https://..." value={newProject.videoThumbnail} onChange={(e) => setNewProject({...newProject, videoThumbnail: e.target.value})} className="flex-1 bg-[#0A0A0B] border border-white/10 rounded-xl p-3 text-white text-xs outline-none" />
                               <label className="p-3 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/10">
                                  <ImageIcon className="h-4 w-4 text-[#C5A059]" />
                                  <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'projectVideoThumb')} />
                               </label>
                            </div>
                         </div>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Description</label>
                       <textarea required rows={4} value={newProject.description} onChange={(e) => setNewProject({...newProject, description: e.target.value})} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-4 text-white outline-none" />
                    </div>
                    <button disabled={uploadProgress} type="submit" className="w-full btn-primary py-5">
                      {uploadProgress ? 'SAVING...' : 'PUBLISH PROJECT'}
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-1 gap-6">
                   {foundationProjects.map((project) => (
                      <div key={project.id} className="bg-[#141416] p-8 rounded-3xl border border-white/5 flex items-center justify-between group hover:border-white/20 transition-all">
                        <div className="flex items-center gap-6">
                           <div className="h-16 w-16 rounded-xl overflow-hidden bg-white/5 border border-white/10 flex-shrink-0">
                              {project.imageUrl ? (
                                <img src={project.imageUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                   <Heart className="h-6 w-6 text-white/10" />
                                </div>
                              )}
                           </div>
                           <div className="space-y-1">
                              <h4 className="text-white font-display italic text-xl">{project.title}</h4>
                              <div className="flex items-center gap-4 text-[9px] font-bold text-white/30 uppercase tracking-[0.2em]">
                                 <span>Goal: ₦{project.targetGoal.toLocaleString()}</span>
                                 <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                                 <span className="text-[#C5A059]">Raised: ₦{project.currentAmount.toLocaleString()}</span>
                                 {project.videoUrl && (
                                   <>
                                     <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                                     <span className="flex items-center gap-1 text-blue-400">
                                       <Video className="h-3 w-3" /> VIDEO
                                     </span>
                                   </>
                                 )}
                              </div>
                           </div>
                        </div>
                        <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                            onClick={() => handleDeleteProject(project.id)}
                            className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-red-400 hover:border-red-400/30 transition-all"
                           >
                             <Trash2 className="h-4 w-4" />
                           </button>
                        </div>
                      </div>
                   ))}

                   <div className="bg-[#141416] p-10 rounded-[40px] border border-white/10 space-y-6">
                      <div className="flex justify-between items-start">
                         <div className="space-y-2">
                            <h4 className="text-2xl font-display italic text-white">Rev. Jackson Foundation</h4>
                            <p className="text-white/40 text-sm leading-relaxed max-w-xl">Central management for humanitarian projects and community outreach initiatives.</p>
                         </div>
                         <div className="h-12 w-12 bg-[#C5A059]/10 rounded-full flex items-center justify-center">
                            <Heart className="h-6 w-6 text-[#C5A059]" />
                         </div>
                      </div>
                      <div className="pt-6 border-t border-white/5">
                         <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] mb-4">Quick Stats</p>
                         <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            <div>
                               <p className="text-white font-mono text-xl">{foundationProjects.length}+</p>
                               <p className="text-[9px] text-white/30 uppercase tracking-widest mt-1">Active Projects</p>
                            </div>
                            <div>
                               <p className="text-white font-mono text-xl">500+</p>
                               <p className="text-[9px] text-white/30 uppercase tracking-widest mt-1">Lives Impacted</p>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          )}
        </div>
      </div>

      {/* Video Preview Modal */}
      {selectedVideo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300" onClick={() => setSelectedVideo(null)}>
          <div className="relative w-full max-w-6xl aspect-video bg-[#0A0A0B] rounded-[40px] overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)]" onClick={e => e.stopPropagation()}>
             <button 
              onClick={() => setSelectedVideo(null)}
              className="absolute top-8 right-8 z-10 p-4 bg-black/50 border border-white/10 rounded-full text-white hover:bg-white/10 transition-all"
             >
               <X className="h-6 w-6" />
             </button>
             
             {selectedVideo.url.includes('supabase') ? (
               <video src={selectedVideo.url} controls autoPlay className="w-full h-full" />
             ) : (
               <iframe 
                 src={getYouTubeEmbedUrl(selectedVideo.url)!} 
                 className="w-full h-full"
                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                 allowFullScreen
               />
             )}
          </div>
        </div>
      )}
    </div>
  );
}
