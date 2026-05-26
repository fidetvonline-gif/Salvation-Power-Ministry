CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Ensure foundation_projects table and all columns exist
CREATE TABLE IF NOT EXISTS foundation_projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    target_goal NUMERIC DEFAULT 0,
    current_amount NUMERIC DEFAULT 0,
    image_url TEXT,
    images JSONB DEFAULT '[]'::jsonb,
    video_url TEXT,
    video_title TEXT,
    video_thumbnail TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual column checks (in case table already existed without these)
ALTER TABLE foundation_projects ADD COLUMN IF NOT EXISTS target_goal NUMERIC DEFAULT 0;
ALTER TABLE foundation_projects ADD COLUMN IF NOT EXISTS current_amount NUMERIC DEFAULT 0;
ALTER TABLE foundation_projects ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE foundation_projects ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]'::jsonb;
ALTER TABLE foundation_projects ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE foundation_projects ADD COLUMN IF NOT EXISTS video_title TEXT;
ALTER TABLE foundation_projects ADD COLUMN IF NOT EXISTS video_thumbnail TEXT;

-- church_info table setup
CREATE TABLE IF NOT EXISTS church_info (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    logo_url TEXT,
    address TEXT,
    phone TEXT,
    email TEXT,
    google_map_url TEXT,
    service_times JSONB DEFAULT '[]'::jsonb,
    live_stream_url TEXT,
    youtube_api_key TEXT,
    account_details JSONB DEFAULT '{"bankName": "", "accountNumber": "", "accountName": ""}'::jsonb,
    social_links JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE church_info ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE church_info ADD COLUMN IF NOT EXISTS founder_image_url TEXT;
ALTER TABLE church_info ADD COLUMN IF NOT EXISTS google_map_url TEXT;
ALTER TABLE church_info ADD COLUMN IF NOT EXISTS live_stream_url TEXT;
ALTER TABLE church_info ADD COLUMN IF NOT EXISTS youtube_api_key TEXT;
ALTER TABLE church_info ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}'::jsonb;
ALTER TABLE church_info ADD COLUMN IF NOT EXISTS service_times JSONB DEFAULT '[]'::jsonb;
ALTER TABLE church_info ADD COLUMN IF NOT EXISTS account_details JSONB DEFAULT '{"bankName": "", "accountNumber": "", "accountName": ""}'::jsonb;

-- sermons table setup
CREATE TABLE IF NOT EXISTS sermons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    speaker TEXT,
    date DATE DEFAULT CURRENT_DATE,
    video_url TEXT,
    audio_url TEXT,
    summary TEXT,
    category TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE sermons ADD COLUMN IF NOT EXISTS audio_url TEXT;
ALTER TABLE sermons ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE sermons ADD COLUMN IF NOT EXISTS summary TEXT;
ALTER TABLE sermons ADD COLUMN IF NOT EXISTS category TEXT;

-- events table setup
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    date TIMESTAMPTZ NOT NULL,
    location TEXT,
    description TEXT,
    image_url TEXT,
    registration_link TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- devotionals table setup
CREATE TABLE IF NOT EXISTS devotionals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    bible_verse TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- video_gallery table setup
CREATE TABLE IF NOT EXISTS video_gallery (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    url TEXT NOT NULL,
    type TEXT CHECK (type IN ('youtube', 'upload')),
    thumbnail_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE video_gallery ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;
ALTER TABLE video_gallery ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- image_gallery table setup
CREATE TABLE IF NOT EXISTS image_gallery (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT,
    description TEXT,
    url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE image_gallery ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- Enable RLS for everything
ALTER TABLE foundation_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE church_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE sermons ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE devotionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE image_gallery ENABLE ROW LEVEL SECURITY;

-- Global Policies helper (Run these to reset/ensure access)
DO $$ 
BEGIN
    -- sermons
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Read Access' AND tablename = 'sermons') THEN
        CREATE POLICY "Public Read Access" ON sermons FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin Write' AND tablename = 'sermons') THEN
        CREATE POLICY "Admin Write" ON sermons FOR ALL WITH CHECK (auth.role() = 'authenticated');
    END IF;

    -- events
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Read Access' AND tablename = 'events') THEN
        CREATE POLICY "Public Read Access" ON events FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin Write' AND tablename = 'events') THEN
        CREATE POLICY "Admin Write" ON events FOR ALL WITH CHECK (auth.role() = 'authenticated');
    END IF;

    -- devotionals
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Read Access' AND tablename = 'devotionals') THEN
        CREATE POLICY "Public Read Access" ON devotionals FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin Write' AND tablename = 'devotionals') THEN
        CREATE POLICY "Admin Write" ON devotionals FOR ALL WITH CHECK (auth.role() = 'authenticated');
    END IF;

    -- foundation_projects
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Read Access' AND tablename = 'foundation_projects') THEN
        CREATE POLICY "Public Read Access" ON foundation_projects FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin Write' AND tablename = 'foundation_projects') THEN
        CREATE POLICY "Admin Write" ON foundation_projects FOR ALL WITH CHECK (auth.role() = 'authenticated');
    END IF;

    -- church_info
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Read Access' AND tablename = 'church_info') THEN
        CREATE POLICY "Public Read Access" ON church_info FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin Write' AND tablename = 'church_info') THEN
        CREATE POLICY "Admin Write" ON church_info FOR ALL WITH CHECK (auth.role() = 'authenticated');
    END IF;

    -- video_gallery
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Read Access' AND tablename = 'video_gallery') THEN
        CREATE POLICY "Public Read Access" ON video_gallery FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin Write' AND tablename = 'video_gallery') THEN
        CREATE POLICY "Admin Write" ON video_gallery FOR ALL WITH CHECK (auth.role() = 'authenticated');
    END IF;
    
    -- image_gallery
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Read Access' AND tablename = 'image_gallery') THEN
        CREATE POLICY "Public Read Access" ON image_gallery FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin Write' AND tablename = 'image_gallery') THEN
        CREATE POLICY "Admin Write" ON image_gallery FOR ALL WITH CHECK (auth.role() = 'authenticated');
    END IF;
END $$;

/* 
STORAGE BUCKET SETUP:
1. Go to your Supabase Dashboard -> Storage
2. Create a new bucket named "assets"
3. Set the bucket to "Public"
4. Add the following RLS policies for the "assets" bucket:
   - SELECT: Allow for ALL users (public)
   - INSERT: Allow for AUTHENTICATED users
   - UPDATE: Allow for AUTHENTICATED users
   - DELETE: Allow for AUTHENTICATED users
*/
