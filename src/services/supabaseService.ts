import { supabase } from '../lib/supabase';
import { Sermon, ChurchEvent, Devotional, FoundationProject, ChurchInfo } from '../types';

export const supabaseService = {
  // Sermons
  async getSermons(limitCount = 10) {
    const { data, error } = await supabase
      .from('sermons')
      .select('*')
      .order('date', { ascending: false })
      .limit(limitCount);
    
    if (error) throw error;
    return data as Sermon[];
  },

  // Events
  async getEvents() {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });
    
    if (error) throw error;
    return data as ChurchEvent[];
  },

  // Devotionals
  async getLatestDevotional() {
    const { data, error } = await supabase
      .from('devotionals')
      .select('*')
      .order('date', { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is code for "no rows found"
    return data as Devotional | null;
  },

  // Foundation
  async getFoundationProjects() {
    const { data, error } = await supabase
      .from('foundation_projects')
      .select('*');
    
    if (error) throw error;
    return data as FoundationProject[];
  },

  // Church Info
  async getChurchInfo() {
    const { data, error } = await supabase
      .from('church_info')
      .select('*')
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data as ChurchInfo | null;
  }
};
