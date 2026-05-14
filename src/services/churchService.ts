import { supabase } from '../lib/supabase';
import { Sermon, ChurchEvent, Devotional, FoundationProject, ChurchInfo, VideoGalleryItem, ImageGalleryItem } from '../types';

// Helper to convert snake_case DB object to camelCase frontend object
const mapSermonFromDB = (data: any): Sermon => ({
  id: data.id,
  title: data.title,
  speaker: data.speaker,
  date: data.date,
  videoUrl: data.video_url,
  audioUrl: data.audio_url,
  summary: data.summary,
  category: data.category
});

const mapSermonToDB = (sermon: Partial<Sermon>) => ({
  title: sermon.title,
  speaker: sermon.speaker,
  date: sermon.date,
  video_url: sermon.videoUrl,
  audio_url: sermon.audioUrl,
  summary: sermon.summary,
  category: sermon.category
});

const mapEventFromDB = (data: any): ChurchEvent => ({
  id: data.id,
  title: data.title,
  date: data.date,
  location: data.location,
  description: data.description,
  imageUrl: data.image_url,
  registrationLink: data.registration_link
});

const mapEventToDB = (event: Partial<ChurchEvent>) => ({
  title: event.title,
  date: event.date,
  location: event.location,
  description: event.description,
  image_url: event.imageUrl,
  registration_link: event.registrationLink
});

const mapDevotionalFromDB = (data: any): Devotional => ({
  id: data.id,
  title: data.title,
  body: data.body,
  date: data.date,
  bibleVerse: data.bible_verse
});

const mapDevotionalToDB = (devotional: Partial<Devotional>) => ({
  title: devotional.title,
  body: devotional.body,
  date: devotional.date,
  bible_verse: devotional.bibleVerse
});

const mapProjectFromDB = (data: any): FoundationProject => ({
  id: data.id,
  title: data.title,
  description: data.description,
  targetGoal: data.target_goal,
  currentAmount: data.current_amount,
  imageUrl: data.image_url,
  images: data.images || [],
  videoUrl: data.video_url,
  videoTitle: data.video_title,
  videoThumbnail: data.video_thumbnail
});

const mapProjectToDB = (project: Partial<FoundationProject>) => ({
  title: project.title,
  description: project.description,
  target_goal: project.targetGoal,
  current_amount: project.currentAmount,
  image_url: project.imageUrl,
  images: project.images || [],
  video_url: project.videoUrl,
  video_title: project.videoTitle,
  video_thumbnail: project.videoThumbnail
});

const mapVideoFromDB = (data: any): VideoGalleryItem => ({
  id: data.id,
  title: data.title,
  description: data.description,
  url: data.url,
  type: data.type,
  thumbnailUrl: data.thumbnail_url,
  createdAt: data.created_at
});

const mapVideoToDB = (video: Partial<VideoGalleryItem>) => ({
  title: video.title,
  description: video.description,
  url: video.url,
  type: video.type,
  thumbnail_url: video.thumbnailUrl,
  created_at: video.createdAt
});

const mapImageGalleryFromDB = (data: any): ImageGalleryItem => ({
  id: data.id,
  title: data.title,
  description: data.description,
  url: data.url,
  createdAt: data.created_at
});

const mapImageGalleryToDB = (item: Partial<ImageGalleryItem>) => ({
  title: item.title,
  description: item.description,
  url: item.url,
  created_at: item.createdAt
});

const mapChurchInfoFromDB = (data: any): ChurchInfo => ({
  name: data.name,
  logoUrl: data.logo_url,
  address: data.address,
  phone: data.phone,
  email: data.email,
  googleMapUrl: data.google_map_url,
  serviceTimes: data.service_times || [],
  liveStreamUrl: data.live_stream_url,
  youtubeApiKey: data.youtube_api_key,
  accountDetails: data.account_details || { bankName: '', accountNumber: '', accountName: '' },
  socialLinks: data.social_links
});

const mapChurchInfoToDB = (info: Partial<ChurchInfo>) => ({
  name: info.name,
  logo_url: info.logoUrl,
  address: info.address,
  phone: info.phone,
  email: info.email,
  google_map_url: info.googleMapUrl,
  service_times: info.serviceTimes,
  live_stream_url: info.liveStreamUrl,
  youtube_api_key: info.youtubeApiKey,
  account_details: info.accountDetails,
  social_links: info.socialLinks
});

export const churchService = {
  // Sermons
  async getSermons(limitCount = 10) {
    const { data, error } = await supabase
      .from('sermons')
      .select('*')
      .order('date', { ascending: false })
      .limit(limitCount);
    
    if (error) {
      console.error('Error fetching sermons:', error);
      return [];
    }
    return (data || []).map(mapSermonFromDB);
  },

  async createSermon(sermon: Omit<Sermon, 'id'>) {
    const { data, error } = await supabase
      .from('sermons')
      .insert([mapSermonToDB(sermon)])
      .select()
      .single();
    if (error) throw error;
    return mapSermonFromDB(data);
  },

  async updateSermon(id: string, updates: Partial<Sermon>) {
    const { data, error } = await supabase
      .from('sermons')
      .update(mapSermonToDB(updates))
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return mapSermonFromDB(data);
  },

  async deleteSermon(id: string) {
    const { error } = await supabase
      .from('sermons')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // Events
  async getEvents() {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });
    
    if (error) {
      console.error('Error fetching events:', error);
      return [];
    }
    return (data || []).map(mapEventFromDB);
  },

  async createEvent(event: Omit<ChurchEvent, 'id'>) {
    const { data, error } = await supabase
      .from('events')
      .insert([mapEventToDB(event)])
      .select()
      .single();
    if (error) throw error;
    return mapEventFromDB(data);
  },

  async updateEvent(id: string, updates: Partial<ChurchEvent>) {
    const { data, error } = await supabase
      .from('events')
      .update(mapEventToDB(updates))
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return mapEventFromDB(data);
  },

  async deleteEvent(id: string) {
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // Devotionals
  async getLatestDevotional() {
    const { data, error } = await supabase
      .from('devotionals')
      .select('*')
      .order('date', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    if (error) {
      console.error('Error fetching devotional:', error);
      return null;
    }
    return data ? mapDevotionalFromDB(data) : null;
  },

  async createDevotional(devotional: Omit<Devotional, 'id'>) {
    const { data, error } = await supabase
      .from('devotionals')
      .insert([mapDevotionalToDB(devotional)])
      .select()
      .single();
    if (error) throw error;
    return mapDevotionalFromDB(data);
  },

  async getDevotionals() {
    const { data, error } = await supabase
      .from('devotionals')
      .select('*')
      .order('date', { ascending: false });
    if (error) {
      console.error(error);
      return [];
    }
    return (data || []).map(mapDevotionalFromDB);
  },

  async deleteDevotional(id: string) {
    const { error } = await supabase
      .from('devotionals')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // Foundation
  async getFoundationProjects() {
    const { data, error } = await supabase
      .from('foundation_projects')
      .select('*');
    
    if (error) {
      console.error('Error fetching foundation projects:', error);
      return [];
    }
    return (data || []).map(mapProjectFromDB);
  },

  async updateFoundationProject(id: string, updates: Partial<FoundationProject>) {
    const { data, error } = await supabase
      .from('foundation_projects')
      .update(mapProjectToDB(updates))
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return mapProjectFromDB(data);
  },

  async createFoundationProject(project: Omit<FoundationProject, 'id'>) {
    const { data, error } = await supabase
      .from('foundation_projects')
      .insert([mapProjectToDB(project)])
      .select()
      .single();
    if (error) throw error;
    return mapProjectFromDB(data);
  },

  async deleteFoundationProject(id: string) {
    const { error } = await supabase
      .from('foundation_projects')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // Church Info
  async getChurchInfo() {
    const { data, error } = await supabase
      .from('church_info')
      .select('*')
      .limit(1)
      .maybeSingle();
    
    if (error) {
      console.error('Error fetching church info:', error);
      return null;
    }
    return data ? mapChurchInfoFromDB(data) : null;
  },

  async updateChurchInfo(updates: Partial<ChurchInfo>) {
    const existing = await this.getChurchInfo();
    const payload = mapChurchInfoToDB(updates);
    
    if (existing) {
      const { data, error } = await supabase
        .from('church_info')
        .update(payload)
        .eq('id', (existing as any).id)
        .select()
        .single();
      if (error) throw error;
      return mapChurchInfoFromDB(data);
    } else {
      const { data, error } = await supabase
        .from('church_info')
        .insert([payload])
        .select()
        .single();
      if (error) throw error;
      return mapChurchInfoFromDB(data);
    }
  },

  // Video Gallery
  async getVideos() {
    const { data, error } = await supabase
      .from('video_gallery')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapVideoFromDB);
  },

  async addVideo(video: Omit<VideoGalleryItem, 'id' | 'createdAt'>) {
    const payload = mapVideoToDB({ ...video, createdAt: new Date().toISOString() });
    const { data, error } = await supabase
      .from('video_gallery')
      .insert([payload])
      .select()
      .single();
    if (error) throw error;
    return mapVideoFromDB(data);
  },

  async deleteVideo(id: string) {
    const { error } = await supabase
      .from('video_gallery')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // Image Gallery
  async getGalleryImages() {
    const { data, error } = await supabase
      .from('image_gallery')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapImageGalleryFromDB);
  },

  async addGalleryImage(image: Omit<ImageGalleryItem, 'id' | 'createdAt'>) {
    const payload = mapImageGalleryToDB({ ...image, createdAt: new Date().toISOString() });
    const { data, error } = await supabase
      .from('image_gallery')
      .insert([payload])
      .select()
      .single();
    if (error) throw error;
    return mapImageGalleryFromDB(data);
  },

  async deleteGalleryImage(id: string) {
    const { error } = await supabase
      .from('image_gallery')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  // Storage
  async uploadFile(file: File, bucket: string = 'assets') {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.floor(Math.random() * 100000)}.${fileExt}`;
      const filePath = `${fileName}`;

      console.log(`Uploading to bucket ${bucket}, path: ${filePath}`);

      const { data, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Upload Error Details:', uploadError);
        // Fallback or retry logic if needed, or just throw
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      console.log('Upload successful, public URL:', publicUrl);
      return publicUrl;
    } catch (error: any) {
      console.error('File upload failed:', error);
      throw new Error(error.message || 'File upload failed');
    }
  },

  // YouTube Helper
  async getYouTubeMetadata(url: string) {
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[7].length === 11) ? match[7] : null;
    
    if (!videoId) return null;

    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    
    // If we had an API key, we could fetch title etc.
    // For now we return what we can derive
    return {
      videoId,
      thumbnailUrl,
      embedUrl: `https://www.youtube.com/embed/${videoId}`
    };
  }
};
