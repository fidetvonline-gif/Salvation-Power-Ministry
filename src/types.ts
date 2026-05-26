export interface Sermon {
  id: string;
  title: string;
  speaker: string;
  date: string;
  videoUrl?: string;
  audioUrl?: string;
  summary?: string;
  category?: string;
}

export interface ChurchEvent {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  imageUrl?: string;
  registrationLink?: string;
}

export interface Devotional {
  id: string;
  title: string;
  body: string;
  date: string;
  bibleVerse: string;
}

export interface FoundationProject {
  id: string;
  title: string;
  description: string;
  targetGoal: number;
  currentAmount: number;
  imageUrl?: string;
  images?: string[];
  videoUrl?: string;
  videoTitle?: string;
  videoThumbnail?: string;
}

export interface ChurchInfo {
  id?: string;
  name: string;
  logoUrl?: string;
  address: string;
  phone: string;
  email: string;
  googleMapUrl: string;
  serviceTimes: string[];
  liveStreamUrl?: string;
  youtubeApiKey?: string;
  accountDetails: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    swiftCode?: string;
  };
  socialLinks?: {
    facebook?: string;
    youtube?: string;
    instagram?: string;
    twitter?: string;
  };
  founderImageUrl?: string;
}

export interface VideoGalleryItem {
  id: string;
  title: string;
  description?: string;
  url: string;
  type: 'youtube' | 'upload';
  thumbnailUrl?: string;
  createdAt: string;
}

export interface ImageGalleryItem {
  id: string;
  title?: string;
  description?: string;
  url: string;
  createdAt: string;
}

export interface PrayerRequest {
  id?: string;
  name: string;
  email: string;
  request: string;
  createdAt: string;
}

export interface Testimony {
  id?: string;
  name: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface DonationGoal {
  id?: string;
  title: string;
  currentAmount: number;
  targetAmount: number;
}
