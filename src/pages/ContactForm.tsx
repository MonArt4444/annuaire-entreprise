import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { ContactWithRelations, Position, Service } from '@/types/database';

type Props = {
  contact: ContactWithRelations | null;
  onClose: () => void;
  onSaved: () => void;
};

type PhoneEntry = { id?: string; number: string; label: string };
type EmailEntry = { id?: string; email: string; label: string };

const LABELS = [
  { value: 'pro', label: 'Professionnel' },
  { value: 'perso', label: 'Personnel' },
  { value: 'secondaire', label: 'Secondaire' },
];

export function ContactForm({ contact, onClose, onSaved }: Props) {
  const isEdit = !!contact;
  const [services, setServices] = useState<Service[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [positionId, setPositionId] = useState('');
  const [phones, setPhones] = useState<PhoneEntry[]>([{ number: '', label: 'pro' }]);
  const [emails, setEmails] = useState<EmailEntry[]>([{ email: '', label: 'pro' }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('services').select('*').order('name').then(({ data }) => setServices(data ?? []));
    supabase.from('positions').select('*').order('title').then(({ data }) => setPositions(data ?? []));

    if (contact) {
      setFirstName(contact.first_name);
      setLastName(contact.last_name);
      setPhotoUrl(contact.photo_url ?? '');
      setServiceId(contact.service_id ?? '');
      setPositionId(contact.position_id ?? '');
      setPhones(contact.phones.length > 0 ? contact.phones.map((p) => ({ id: p.id, number: p.number, label: p.label })) : [{ number: '', label: 'pro' }]);
      setEmails(contact.emails.length > 0 ? contact.emails.map((e) => ({ id: e.id, email: e.email, label: e.label })) : [{ email: '', label: 'pro' }]);
    }
  }, [contact]);

  const addPhone = () => setPhones([...phones, { number: '', label: 'pro' }]);
  const removePhone = (i: number) => setPhones(phones.filter((_, idx) => idx !== i));
  const updatePhone = (i: number, field: keyof PhoneEntry, value: string) => {
    setPhones(phones.map((p, idx) => idx === i ? { ...p, [field]: value } : p));
  };

  const addEmail = () => setEmails([...emails, { email: '', label: 'pro' }]);
  const removeEmail = (i: number) => setEmails(emails.filter((_, idx) => idx !== i));
  const updateEmail = (i: number, field: keyof EmailEntry, value: string) => {
    setEmails(emails.map((e, idx) => idx === i ? { ...e, [field]: value } : e));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    if (!firstName.trim() || !lastName.trim()) {
      setError('Le prénom et le nom sont obligatoires.');
      setSaving(false);
      return;
    }

    const contactData = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      photo_url: photoUrl.trim() || null,
      service_id: serviceId || null,
      position_id: positionId || null,
    };

    try {
      let contactId: string;

      if (isEdit && contact) {
        const { error: updateError } = await supabase
          .from('contacts')
          .update(contactData)
          .eq('id', contact.id);
        if (updateError) throw new Error(updateError.message);
        contactId = contact.id;

        // Replace phones
        const existingPhoneIds = contact.phones.map((p) => p.id);
        if (existingPhoneIds.length > 0) {
          await supabase.from('phones').delete().in('id', existingPhoneIds);
        }
        // Replace emails
        const existingEmailIds = contact.emails.map((e) => e.id);
        if (existingEmailIds.length > 0) {
          await supabase.from('emails').delete().in('id', existingEmailIds);
        }
      } else {
        const { data: newContact, error: insertError } = await supabase
          .from('contacts')
          .insert(contactData)
          .select('id')
          .single();
        if (insertError) throw new Error(insertError.message);
        contactId = newContact.id;
      }

      // Insert phones
      const validPhones = phones.filter((p) => p.number.trim());
      if (validPhones.length > 0) {
        const { error: phonesError } = await supabase
          .from('phones')
          .insert(validPhones.map((p) => ({ contact_id: contactId, number: p.number.trim(), label: p.label })));
        if (phonesError) throw new Error(`Téléphones: ${phonesError.message}`);
      }

      // Insert emails
      const validEmails = emails.filter((e) => e.email.trim());
      if (validEmails.length > 0) {
        const { error: emailsError } = await supabase
          .from('emails')
          .insert(validEmails.map((e) => ({ contact_id: contactId, email: e.email.trim(), label: e.label })));
        if (emailsError) throw new Error(`Emails: ${emailsError.message}`);
      }

      onSaved();
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? 'Modifier le contact' : 'Nouveau contact'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Prénom *</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Nom *</label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Photo (URL)</label>
            <input
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Service</label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
              >
                <option value="">— Aucun —</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Poste</label>
              <select
                value={positionId}
                onChange={(e) => setPositionId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
              >
                <option value="">— Aucun —</option>
                {positions.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
          </div>

          {/* Phones */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">Téléphones</label>
              <button type="button" onClick={addPhone} className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900">
                <Plus className="w-4 h-4" /> Ajouter
              </button>
            </div>
            <div className="space-y-2">
              {phones.map((phone, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="tel"
                    placeholder="Numéro"
                    value={phone.number}
                    onChange={(e) => updatePhone(i, 'number', e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
                  />
                  <select
                    value={phone.label}
                    onChange={(e) => updatePhone(i, 'label', e.target.value)}
                    className="px-2 py-2 rounded-lg border border-slate-300 text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
                  >
                    {LABELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                  </select>
                  {phones.length > 1 && (
                    <button type="button" onClick={() => removePhone(i)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Emails */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">Emails</label>
              <button type="button" onClick={addEmail} className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900">
                <Plus className="w-4 h-4" /> Ajouter
              </button>
            </div>
            <div className="space-y-2">
              {emails.map((email, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="email"
                    placeholder="email@exemple.fr"
                    value={email.email}
                    onChange={(e) => updateEmail(i, 'email', e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
                  />
                  <select
                    value={email.label}
                    onChange={(e) => updateEmail(i, 'label', e.target.value)}
                    className="px-2 py-2 rounded-lg border border-slate-300 text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
                  >
                    {LABELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                  </select>
                  {emails.length > 1 && (
                    <button type="button" onClick={() => removeEmail(i)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">{error}</div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition">
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-700 transition disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isEdit ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
