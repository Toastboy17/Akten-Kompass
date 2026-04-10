-- ============================================================
-- AktenKompass — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES
-- Extended user data beyond Supabase auth.users
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name       TEXT,
  email           TEXT,
  preferred_lang  TEXT NOT NULL DEFAULT 'de',  -- ISO 639-1
  street          TEXT,
  city            TEXT,
  postal_code     TEXT,
  country         TEXT DEFAULT 'Switzerland',
  phone           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- COMPANIES
-- Searchable directory of companies
-- ============================================================
CREATE TABLE IF NOT EXISTS public.companies (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  category        TEXT NOT NULL, -- 'telecom' | 'bank' | 'insurance' | 'retail' | 'utility' | 'other'
  street          TEXT,
  city            TEXT,
  postal_code     TEXT,
  country         TEXT DEFAULT 'Switzerland',
  email           TEXT,
  phone           TEXT,
  website         TEXT,
  complaint_email TEXT,
  notes           TEXT,
  is_verified     BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_companies_name ON public.companies USING gin(to_tsvector('simple', name));
CREATE INDEX idx_companies_category ON public.companies(category);

-- ============================================================
-- DOCUMENTS
-- Uploaded files and pasted text
-- ============================================================
CREATE TABLE IF NOT EXISTS public.documents (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           TEXT,
  source_type     TEXT NOT NULL CHECK (source_type IN ('pdf', 'image', 'text')),
  storage_path    TEXT,         -- path in Supabase Storage bucket
  raw_text        TEXT,         -- extracted text content
  file_size       INTEGER,      -- bytes
  mime_type       TEXT,
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'processing', 'done', 'error')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_documents_user ON public.documents(user_id);
CREATE INDEX idx_documents_created ON public.documents(created_at DESC);

-- ============================================================
-- DOCUMENT ANALYSES
-- AI-generated analysis results per document
-- ============================================================
CREATE TABLE IF NOT EXISTS public.document_analyses (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id       UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Classification
  detected_language TEXT,       -- ISO 639-1, e.g. 'de', 'fr', 'en'
  document_type     TEXT,       -- e.g. 'contract', 'invoice', 'cancellation_policy'
  document_type_label TEXT,     -- human-readable label

  -- AI outputs
  summary           TEXT,       -- simple-language summary
  summary_lang      TEXT,       -- language of summary
  translation       TEXT,       -- translation if applicable
  translation_lang  TEXT,       -- target translation language
  explanation       TEXT,       -- "what does this mean?"
  suggested_actions JSONB,      -- array of action objects
  key_info          JSONB,      -- extracted key facts (dates, amounts, etc.)

  -- Meta
  model_used        TEXT DEFAULT 'gpt-4o',
  processing_ms     INTEGER,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_analyses_document ON public.document_analyses(document_id);
CREATE INDEX idx_analyses_user ON public.document_analyses(user_id);

-- ============================================================
-- ACTION TEMPLATES
-- Pre-built formal letter templates
-- ============================================================
CREATE TABLE IF NOT EXISTS public.action_templates (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug            TEXT NOT NULL UNIQUE,
  name_de         TEXT NOT NULL,
  name_en         TEXT NOT NULL,
  name_fr         TEXT,
  name_it         TEXT,
  category        TEXT NOT NULL, -- e.g. 'cancellation', 'complaint', 'refund'
  subject_de      TEXT NOT NULL,
  subject_en      TEXT NOT NULL,
  subject_fr      TEXT,
  subject_it      TEXT,
  body_de         TEXT NOT NULL,
  body_en         TEXT NOT NULL,
  body_fr         TEXT,
  body_it         TEXT,
  is_active       BOOLEAN DEFAULT TRUE,
  sort_order      INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- GENERATED LETTERS
-- Letters created by users
-- ============================================================
CREATE TABLE IF NOT EXISTS public.generated_letters (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id       UUID REFERENCES public.documents(id) ON DELETE SET NULL,
  analysis_id       UUID REFERENCES public.document_analyses(id) ON DELETE SET NULL,
  template_id       UUID REFERENCES public.action_templates(id) ON DELETE SET NULL,

  -- Recipient
  company_id        UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  company_name      TEXT NOT NULL,
  company_street    TEXT,
  company_city      TEXT,
  company_postal    TEXT,
  company_country   TEXT,

  -- Letter content
  action_type       TEXT NOT NULL, -- e.g. 'cancellation', 'complaint'
  language          TEXT NOT NULL DEFAULT 'de',
  subject           TEXT NOT NULL,
  body              TEXT NOT NULL,
  sender_name       TEXT,
  sender_street     TEXT,
  sender_city       TEXT,
  sender_postal     TEXT,
  sender_country    TEXT,
  letter_date       DATE NOT NULL DEFAULT CURRENT_DATE,

  -- Export
  pdf_path          TEXT,        -- Supabase storage path for exported PDF
  email_copy        TEXT,        -- email-formatted version

  -- Meta
  status            TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'final', 'sent')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_letters_user ON public.generated_letters(user_id);
CREATE INDEX idx_letters_created ON public.generated_letters(created_at DESC);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Users can only access their own data
-- ============================================================

ALTER TABLE public.profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_templates  ENABLE ROW LEVEL SECURITY;

-- Profiles: own row only
CREATE POLICY "profiles_own" ON public.profiles
  FOR ALL USING (auth.uid() = id);

-- Documents: own rows only
CREATE POLICY "documents_own" ON public.documents
  FOR ALL USING (auth.uid() = user_id);

-- Analyses: own rows only
CREATE POLICY "analyses_own" ON public.document_analyses
  FOR ALL USING (auth.uid() = user_id);

-- Generated letters: own rows only
CREATE POLICY "letters_own" ON public.generated_letters
  FOR ALL USING (auth.uid() = user_id);

-- Companies: readable by all authenticated users
CREATE POLICY "companies_read" ON public.companies
  FOR SELECT USING (auth.role() = 'authenticated');

-- Action templates: readable by all authenticated users
CREATE POLICY "templates_read" ON public.action_templates
  FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================================
-- UPDATED_AT trigger helper
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER set_letters_updated_at
  BEFORE UPDATE ON public.generated_letters
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
