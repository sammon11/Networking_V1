/*
  # Job Search CRM - Initial Schema

  ## Tables
  - `contacts` - People in the job search network with status, warmth, urgency tracking
  - `firms` - Companies/organizations being targeted
  - `emails` - Generated email drafts tied to contacts
  - `prep_kits` - Interview prep kits tied to contacts/firms
  - `debrief_notes` - Post-interview debrief notes

  ## Security
  - RLS enabled on all tables
  - All data scoped to authenticated user via user_id
*/

-- Firms table
CREATE TABLE IF NOT EXISTS firms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  industry text DEFAULT '',
  website text DEFAULT '',
  notes text DEFAULT '',
  target_roles text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE firms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own firms"
  ON firms FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own firms"
  ON firms FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own firms"
  ON firms FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own firms"
  ON firms FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  firm_id uuid REFERENCES firms(id) ON DELETE SET NULL,
  name text NOT NULL,
  title text DEFAULT '',
  email text DEFAULT '',
  linkedin_url text DEFAULT '',
  profile_text text DEFAULT '',
  status text NOT NULL DEFAULT 'identified'
    CHECK (status IN ('identified','reached_out','responded','met','introduced','offer','closed')),
  warmth text NOT NULL DEFAULT 'cold'
    CHECK (warmth IN ('cold','warm','hot')),
  urgency_score integer DEFAULT 0,
  last_contact_date timestamptz,
  next_action text DEFAULT '',
  next_action_date timestamptz,
  notes text DEFAULT '',
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own contacts"
  ON contacts FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own contacts"
  ON contacts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own contacts"
  ON contacts FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own contacts"
  ON contacts FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Emails table
CREATE TABLE IF NOT EXISTS emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  email_type text NOT NULL DEFAULT 'outreach'
    CHECK (email_type IN ('outreach','follow_up','thank_you','reconnect','intro_request')),
  tone text NOT NULL DEFAULT 'professional'
    CHECK (tone IN ('professional','casual','enthusiastic','concise')),
  subject text DEFAULT '',
  body text DEFAULT '',
  context_notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE emails ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own emails"
  ON emails FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own emails"
  ON emails FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own emails"
  ON emails FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own emails"
  ON emails FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Prep kits table
CREATE TABLE IF NOT EXISTS prep_kits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES contacts(id) ON DELETE SET NULL,
  firm_id uuid REFERENCES firms(id) ON DELETE SET NULL,
  role_title text DEFAULT '',
  interview_date timestamptz,
  content jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE prep_kits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own prep_kits"
  ON prep_kits FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own prep_kits"
  ON prep_kits FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own prep_kits"
  ON prep_kits FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own prep_kits"
  ON prep_kits FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Debrief notes table
CREATE TABLE IF NOT EXISTS debrief_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  prep_kit_id uuid REFERENCES prep_kits(id) ON DELETE SET NULL,
  what_went_well text DEFAULT '',
  what_to_improve text DEFAULT '',
  follow_up_actions text DEFAULT '',
  overall_rating integer DEFAULT 3 CHECK (overall_rating BETWEEN 1 AND 5),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE debrief_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select own debrief_notes"
  ON debrief_notes FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own debrief_notes"
  ON debrief_notes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own debrief_notes"
  ON debrief_notes FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own debrief_notes"
  ON debrief_notes FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS contacts_user_id_idx ON contacts(user_id);
CREATE INDEX IF NOT EXISTS contacts_firm_id_idx ON contacts(firm_id);
CREATE INDEX IF NOT EXISTS contacts_status_idx ON contacts(status);
CREATE INDEX IF NOT EXISTS firms_user_id_idx ON firms(user_id);
CREATE INDEX IF NOT EXISTS emails_contact_id_idx ON emails(contact_id);
CREATE INDEX IF NOT EXISTS prep_kits_contact_id_idx ON prep_kits(contact_id);
