export function getYouTubeEmbedUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  
  // If it's already an embed URL, return it
  if (url.includes('youtube.com/embed/')) {
    return url;
  }

  // Handle Supabase/Direct video links
  if (url.includes('supabase') || url.includes('.mp4') || url.includes('.mov')) {
    return url;
  }

  let videoId: string | null = null;
  
  try {
    const urlObj = new URL(url);
    
    if (urlObj.hostname.includes('youtube.com') || urlObj.hostname.includes('youtu.be')) {
      // Handle youtube.com/watch?v=ID
      if (urlObj.searchParams.has('v')) {
        videoId = urlObj.searchParams.get('v');
      } 
      // Handle youtu.be/ID
      else if (urlObj.hostname === 'youtu.be') {
        videoId = urlObj.pathname.slice(1);
      } 
      // Handle youtube.com/embed/ID
      else if (urlObj.pathname.startsWith('/embed/')) {
        videoId = urlObj.pathname.split('/')[2];
      }
      // Handle youtube.com/shorts/ID
      else if (urlObj.pathname.startsWith('/shorts/')) {
        videoId = urlObj.pathname.split('/')[2];
      }
      // Handle youtube.com/v/ID
      else if (urlObj.pathname.startsWith('/v/')) {
        videoId = urlObj.pathname.split('/')[2];
      }
    }
  } catch (err) {
    // If URL parsing fails, fallback to regex
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    videoId = (match && match[7].length === 11) ? match[7] : null;

    if (!videoId) {
      const fallbackMatch = url.match(/(?:v=|\/)([0-9A-Za-z_-]{11})(?:[?&]|$|#)/);
      if (fallbackMatch) videoId = fallbackMatch[1];
    }
  }

  // Final check for ID validity (usually 11 chars)
  if (videoId && videoId.length > 11) {
    videoId = videoId.substring(0, 11);
  }

  // If we already have a 11-char ID but no embed URL was formed yet
  if (videoId && videoId.length === 11) {
    return `https://www.youtube.com/embed/${videoId}`;
  }

  // If the input itself is just a 11-char ID
  if (url && url.length === 11 && /^[0-9A-Za-z_-]{11}$/.test(url)) {
    return `https://www.youtube.com/embed/${url}`;
  }

  // Special case for channel live streams
  if (url.includes('youtube.com/') && url.includes('/live')) {
    const channelMatch = url.match(/channel\/([0-9A-Za-z_-]+)/);
    if (channelMatch) {
      return `https://www.youtube.com/embed/live_stream?channel=${channelMatch[1]}`;
    }
    const handleMatch = url.match(/@([0-9A-Za-z_-]+)/);
    if (handleMatch) {
      // For handles, the most reliable embed is often the custom channel URL
      // But for live stream embed API, we ideally need the UC ID.
      // We'll return a direct embed attempt or fallback to the live link
      return `https://www.youtube.com/embed/live_stream?channel=${handleMatch[1]}`;
    }
  }

  // If it looks like a youtube link but we couldn't get an ID, it's safer to return null 
  // than a link that will break the iframe
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return null;
  }

  return url;
}

export function getFacebookEmbedUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  
  if (url.includes('facebook.com/plugins/video.php')) {
    return url;
  }
  
  // Basic naive formating for Facebook videos
  // In a real app we might need the Facebook SDK or complex embedding
  // This is a naive attempt
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=0&width=560`;
}

export function getEmbedUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return getYouTubeEmbedUrl(url);
  }
  
  if (url.includes('facebook.com')) {
    return getFacebookEmbedUrl(url);
  }

  return url;
}

export function getYouTubeThumbnail(url: string | undefined | null): string | null {
  if (!url) return null;
  
  let videoId: string | null = null;
  
  try {
    const urlObj = new URL(url);
    if (urlObj.searchParams.has('v')) {
      videoId = urlObj.searchParams.get('v');
    } else if (urlObj.hostname === 'youtu.be') {
      videoId = urlObj.pathname.slice(1);
    } else if (urlObj.pathname.includes('/shorts/')) {
      videoId = urlObj.pathname.split('/shorts/')[1].split('/')[0];
    } else if (urlObj.pathname.includes('/embed/')) {
      videoId = urlObj.pathname.split('/embed/')[1].split('/')[0];
    }
  } catch (e) {
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    videoId = (match && match[7].length === 11) ? match[7] : null;
  }

  if (!videoId) {
    const fallbackMatch = url.match(/(?:v=|\/)([0-9A-Za-z_-]{11})(?:[?&]|$|#)/);
    if (fallbackMatch) videoId = fallbackMatch[1];
  }
  
  if (videoId) {
    if (videoId.length > 11) videoId = videoId.substring(0, 11);
    return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  }
  
  return null;
}
