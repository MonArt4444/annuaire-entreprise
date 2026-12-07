import type { ContactWithRelations } from '@/types/database';

function escapeVCard(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function buildVCard(contact: ContactWithRelations): string {
  const lines: string[] = ['BEGIN:VCARD', 'VERSION:3.0'];

  lines.push(`N:${escapeVCard(contact.last_name)};${escapeVCard(contact.first_name)};;;`);
  lines.push(`FN:${escapeVCard(`${contact.first_name} ${contact.last_name}`)}`);

  if (contact.position) {
    lines.push(`TITLE:${escapeVCard(contact.position.title)}`);
  }

  if (contact.service) {
    const orgParts = [contact.service.name];
    if (contact.service.building) orgParts.push(contact.service.building);
    lines.push(`ORG:${escapeVCard(orgParts.join(';'))}`);
  }

  for (const phone of contact.phones) {
    const type = phone.label === 'perso' ? 'HOME' : phone.label === 'secondaire' ? 'OTHER' : 'WORK';
    lines.push(`TEL;TYPE=${type}:${escapeVCard(phone.number)}`);
  }

  for (const email of contact.emails) {
    const type = email.label === 'perso' ? 'HOME' : email.label === 'secondaire' ? 'OTHER' : 'WORK';
    lines.push(`EMAIL;TYPE=${type}:${escapeVCard(email.email)}`);
  }

  if (contact.photo_url) {
    lines.push(`PHOTO;VALUE=URI:${contact.photo_url}`);
  }

  lines.push('END:VCARD');
  return lines.join('\r\n');
}

export function contactToVCard(contact: ContactWithRelations): string {
  return buildVCard(contact);
}

export function contactsToVCardFile(contacts: ContactWithRelations[]): string {
  return contacts.map(buildVCard).join('\r\n');
}

export function downloadVCard(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
