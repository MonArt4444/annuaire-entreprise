export type Service = {
  id: string;
  name: string;
  locality: string | null;
  building: string | null;
  floor: string | null;
  created_at: string;
};

export type Position = {
  id: string;
  title: string;
  created_at: string;
};

export type Phone = {
  id: string;
  contact_id: string;
  number: string;
  label: string;
  created_at: string;
};

export type Email = {
  id: string;
  contact_id: string;
  email: string;
  label: string;
  created_at: string;
};

export type Contact = {
  id: string;
  first_name: string;
  last_name: string;
  photo_url: string | null;
  service_id: string | null;
  position_id: string | null;
  user_id: string;
  created_at: string;
  updated_at: string;
};

export type ContactWithRelations = Contact & {
  service: Service | null;
  position: Position | null;
  phones: Phone[];
  emails: Email[];
};
