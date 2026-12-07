import * as XLSX from 'xlsx';
import { supabase } from '@/lib/supabase';

export type ImportedContact = {
  first_name: string;
  last_name: string;
  service_name: string | null;
  position_title: string | null;
  phones: { number: string; label: string }[];
  emails: { email: string; label: string }[];
};

export type ImportResult = {
  success: number;
  errors: string[];
};

export async function parseExcelFile(file: File): Promise<ImportedContact[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  const contacts: ImportedContact[] = [];

  for (const row of rows) {
    const firstName = String(row['Prenom'] ?? row['first_name'] ?? row['Prénom'] ?? '').trim();
    const lastName = String(row['Nom'] ?? row['last_name'] ?? '').trim();
    if (!firstName && !lastName) continue;

    const serviceName = String(row['Service'] ?? row['service'] ?? '').trim() || null;
    const positionTitle = String(row['Poste'] ?? row['position'] ?? '').trim() || null;

    const phones: { number: string; label: string }[] = [];
    const telPro = String(row['Tel_Pro'] ?? row['phone_pro'] ?? '').trim();
    const telPerso = String(row['Tel_Perso'] ?? row['phone_perso'] ?? '').trim();
    if (telPro) phones.push({ number: telPro, label: 'pro' });
    if (telPerso) phones.push({ number: telPerso, label: 'perso' });

    const emails: { email: string; label: string }[] = [];
    const emailPro = String(row['Email_Pro'] ?? row['email_pro'] ?? '').trim();
    const emailPerso = String(row['Email_Perso'] ?? row['email_perso'] ?? '').trim();
    if (emailPro) emails.push({ email: emailPro, label: 'pro' });
    if (emailPerso) emails.push({ email: emailPerso, label: 'perso' });

    contacts.push({ first_name: firstName, last_name: lastName, service_name: serviceName, position_title: positionTitle, phones, emails });
  }

  return contacts;
}

export async function importContacts(
  contacts: ImportedContact[],
  existingServices: { id: string; name: string }[],
  existingPositions: { id: string; title: string }[]
): Promise<ImportResult> {
  let success = 0;
  const errors: string[] = [];

  for (const contact of contacts) {
    try {
      let serviceId: string | null = null;
      if (contact.service_name) {
        const existing = existingServices.find((s) => s.name.toLowerCase() === contact.service_name!.toLowerCase());
        if (existing) {
          serviceId = existing.id;
        } else {
          const { data: newService, error: serviceError } = await supabase
            .from('services')
            .insert({ name: contact.service_name })
            .select('id')
            .single();
          if (serviceError) throw new Error(`Service: ${serviceError.message}`);
          serviceId = newService.id;
          existingServices.push({ id: newService.id, name: contact.service_name });
        }
      }

      let positionId: string | null = null;
      if (contact.position_title) {
        const existing = existingPositions.find((p) => p.title.toLowerCase() === contact.position_title!.toLowerCase());
        if (existing) {
          positionId = existing.id;
        } else {
          const { data: newPosition, error: positionError } = await supabase
            .from('positions')
            .insert({ title: contact.position_title })
            .select('id')
            .single();
          if (positionError) throw new Error(`Poste: ${positionError.message}`);
          positionId = newPosition.id;
          existingPositions.push({ id: newPosition.id, title: contact.position_title });
        }
      }

      const { data: newContact, error: contactError } = await supabase
        .from('contacts')
        .insert({
          first_name: contact.first_name,
          last_name: contact.last_name,
          service_id: serviceId,
          position_id: positionId,
        })
        .select('id')
        .single();
      if (contactError) throw new Error(`Contact: ${contactError.message}`);

      if (contact.phones.length > 0) {
        const { error: phonesError } = await supabase
          .from('phones')
          .insert(contact.phones.map((p) => ({ contact_id: newContact.id, number: p.number, label: p.label })));
        if (phonesError) throw new Error(`Téléphones: ${phonesError.message}`);
      }

      if (contact.emails.length > 0) {
        const { error: emailsError } = await supabase
          .from('emails')
          .insert(contact.emails.map((e) => ({ contact_id: newContact.id, email: e.email, label: e.label })));
        if (emailsError) throw new Error(`Emails: ${emailsError.message}`);
      }

      success++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${contact.first_name} ${contact.last_name}: ${msg}`);
    }
  }

  return { success, errors };
}

export function downloadExcelTemplate() {
  const data = [
    { Nom: 'Dupont', Prenom: 'Jean', Service: 'Informatique', Poste: 'Développeur Backend', Tel_Pro: '01 23 45 67 89', Tel_Perso: '06 12 34 56 78', Email_Pro: 'j.dupont@entreprise.fr', Email_Perso: 'jean.dupont@email.fr' },
    { Nom: 'Martin', Prenom: 'Sophie', Service: 'Ressources Humaines', Poste: 'Assistant RH', Tel_Pro: '01 23 45 67 90', Tel_Perso: '', Email_Pro: 's.martin@entreprise.fr', Email_Perso: '' },
  ];
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Contacts');
  XLSX.writeFile(wb, 'modele_import_contacts.xlsx');
}
