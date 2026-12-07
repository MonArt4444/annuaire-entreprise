/*
# Annuaire interne — création du schéma

1. Tables créées
- `services` : départements de l'entreprise (nom, localité, bâtiment, étage)
- `positions` : intitulés de postes référencés (évite les doublons)
- `contacts` : collaborateurs (nom, prénom, photo, service, poste)
- `phones` : numéros de téléphone multiples par contact (numéro, étiquette)
- `emails` : adresses email multiples par contact (email, étiquette)

2. Relations
- contacts.service_id → services.id (FK)
- contacts.position_id → positions.id (FK)
- phones.contact_id → contacts.id (FK, cascade)
- emails.contact_id → contacts.id (FK, cascade)

3. Sécurité
- RLS activée sur toutes les tables
- Politiques CRUD pour `authenticated` (l'appli nécessite une connexion)
- Grants SELECT/INSERT/UPDATE/DELETE vers `authenticated`

4. Notes
- Les emails et téléphones sont stockés dans des tables relationnelles séparées
  conformément aux recommandations du cahier de charge (normalisation).
- Les services et postes sont dans des tables dédiées pour éviter les doublons.
*/

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  locality text,
  building text,
  floor text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS positions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  photo_url text,
  service_id uuid REFERENCES services(id) ON DELETE SET NULL,
  position_id uuid REFERENCES positions(id) ON DELETE SET NULL,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS phones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  number text NOT NULL,
  label text NOT NULL DEFAULT 'pro',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  email text NOT NULL,
  label text NOT NULL DEFAULT 'pro',
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_contacts_service ON contacts(service_id);
CREATE INDEX IF NOT EXISTS idx_contacts_position ON contacts(position_id);
CREATE INDEX IF NOT EXISTS idx_contacts_user ON contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_contacts_name ON contacts(last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_phones_contact ON phones(contact_id);
CREATE INDEX IF NOT EXISTS idx_emails_contact ON emails(contact_id);

-- RLS
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE phones ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails ENABLE ROW LEVEL SECURITY;

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON services TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON positions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON contacts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON phones TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON emails TO authenticated;

-- Services policies (shared directory data, all authenticated users)
DROP POLICY IF EXISTS "auth_select_services" ON services;
CREATE POLICY "auth_select_services" ON services FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_services" ON services;
CREATE POLICY "auth_insert_services" ON services FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_services" ON services;
CREATE POLICY "auth_update_services" ON services FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_services" ON services;
CREATE POLICY "auth_delete_services" ON services FOR DELETE TO authenticated USING (true);

-- Positions policies (shared directory data)
DROP POLICY IF EXISTS "auth_select_positions" ON positions;
CREATE POLICY "auth_select_positions" ON positions FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_positions" ON positions;
CREATE POLICY "auth_insert_positions" ON positions FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_positions" ON positions;
CREATE POLICY "auth_update_positions" ON positions FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_positions" ON positions;
CREATE POLICY "auth_delete_positions" ON positions FOR DELETE TO authenticated USING (true);

-- Contacts policies (owner-scoped)
DROP POLICY IF EXISTS "auth_select_contacts" ON contacts;
CREATE POLICY "auth_select_contacts" ON contacts FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_insert_contacts" ON contacts;
CREATE POLICY "auth_insert_contacts" ON contacts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_update_contacts" ON contacts;
CREATE POLICY "auth_update_contacts" ON contacts FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_delete_contacts" ON contacts;
CREATE POLICY "auth_delete_contacts" ON contacts FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Phones policies (owner-scoped via parent contact)
DROP POLICY IF EXISTS "auth_select_phones" ON phones;
CREATE POLICY "auth_select_phones" ON phones FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM contacts WHERE contacts.id = phones.contact_id AND contacts.user_id = auth.uid())
);

DROP POLICY IF EXISTS "auth_insert_phones" ON phones;
CREATE POLICY "auth_insert_phones" ON phones FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM contacts WHERE contacts.id = phones.contact_id AND contacts.user_id = auth.uid())
);

DROP POLICY IF EXISTS "auth_update_phones" ON phones;
CREATE POLICY "auth_update_phones" ON phones FOR UPDATE TO authenticated USING (
  EXISTS (SELECT 1 FROM contacts WHERE contacts.id = phones.contact_id AND contacts.user_id = auth.uid())
) WITH CHECK (
  EXISTS (SELECT 1 FROM contacts WHERE contacts.id = phones.contact_id AND contacts.user_id = auth.uid())
);

DROP POLICY IF EXISTS "auth_delete_phones" ON phones;
CREATE POLICY "auth_delete_phones" ON phones FOR DELETE TO authenticated USING (
  EXISTS (SELECT 1 FROM contacts WHERE contacts.id = phones.contact_id AND contacts.user_id = auth.uid())
);

-- Emails policies (owner-scoped via parent contact)
DROP POLICY IF EXISTS "auth_select_emails" ON emails;
CREATE POLICY "auth_select_emails" ON emails FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM contacts WHERE contacts.id = emails.contact_id AND contacts.user_id = auth.uid())
);

DROP POLICY IF EXISTS "auth_insert_emails" ON emails;
CREATE POLICY "auth_insert_emails" ON emails FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM contacts WHERE contacts.id = emails.contact_id AND contacts.user_id = auth.uid())
);

DROP POLICY IF EXISTS "auth_update_emails" ON emails;
CREATE POLICY "auth_update_emails" ON emails FOR UPDATE TO authenticated USING (
  EXISTS (SELECT 1 FROM contacts WHERE contacts.id = emails.contact_id AND contacts.user_id = auth.uid())
) WITH CHECK (
  EXISTS (SELECT 1 FROM contacts WHERE contacts.id = emails.contact_id AND contacts.user_id = auth.uid())
);

DROP POLICY IF EXISTS "auth_delete_emails" ON emails;
CREATE POLICY "auth_delete_emails" ON emails FOR DELETE TO authenticated USING (
  EXISTS (SELECT 1 FROM contacts WHERE contacts.id = emails.contact_id AND contacts.user_id = auth.uid())
);

-- updated_at trigger for contacts
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS contacts_updated_at ON contacts;
CREATE TRIGGER contacts_updated_at BEFORE UPDATE ON contacts
FOR EACH ROW EXECUTE FUNCTION update_updated_at();