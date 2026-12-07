import { Download, Mail, MapPin, Phone, Pencil, Building2, Briefcase, X } from 'lucide-react';
import type { ContactWithRelations } from '@/types/database';
import { contactToVCard, downloadVCard } from '@/lib/vcard';

type Props = {
  contact: ContactWithRelations;
  onClose: () => void;
  onEdit: () => void;
};

export function ContactDetail({ contact, onClose, onEdit }: Props) {
  const handleExport = () => {
    const vcf = contactToVCard(contact);
    downloadVCard(`${contact.first_name}_${contact.last_name}.vcf`, vcf);
  };

  const labelDisplay: Record<string, string> = { pro: 'Professionnel', perso: 'Personnel', secondaire: 'Secondaire' };

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm flex items-start sm:items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative h-28 bg-gradient-to-r from-slate-700 to-slate-900 rounded-t-2xl">
          <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6 -mt-12">
          <div className="flex items-end justify-between mb-4">
            {contact.photo_url ? (
              <img src={contact.photo_url} alt="" className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-md" />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-slate-100 border-4 border-white shadow-md flex items-center justify-center text-slate-400 font-bold text-3xl">
                {contact.first_name[0]?.toUpperCase()}{contact.last_name[0]?.toUpperCase()}
              </div>
            )}
            <div className="flex gap-2 mb-1">
              <button onClick={handleExport} className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition">
                <Download className="w-4 h-4" /> vCard
              </button>
              <button onClick={onEdit} className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-700 transition">
                <Pencil className="w-4 h-4" /> Modifier
              </button>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">{contact.first_name} {contact.last_name}</h2>

          <div className="flex flex-wrap gap-2 mt-2">
            {contact.position && (
              <span className="inline-flex items-center gap-1.5 text-sm bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                <Briefcase className="w-3.5 h-3.5" /> {contact.position.title}
              </span>
            )}
            {contact.service && (
              <span className="inline-flex items-center gap-1.5 text-sm bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                <Building2 className="w-3.5 h-3.5" /> {contact.service.name}
              </span>
            )}
          </div>

          {/* Service info */}
          {contact.service && (contact.service.locality || contact.service.building || contact.service.floor) && (
            <div className="mt-4 bg-slate-50 rounded-xl p-4 border border-slate-100">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Localisation</h3>
              <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                {contact.service.locality && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-400" /> {contact.service.locality}</span>}
                {contact.service.building && <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4 text-slate-400" /> {contact.service.building}</span>}
                {contact.service.floor && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-400" /> {contact.service.floor}</span>}
              </div>
            </div>
          )}

          {/* Phones */}
          <div className="mt-6">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Téléphones</h3>
            {contact.phones.length === 0 ? (
              <p className="text-sm text-slate-400">Aucun numéro</p>
            ) : (
              <div className="space-y-2">
                {contact.phones.map((p) => (
                  <div key={p.id} className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-2">
                    <span className="flex items-center gap-2 text-sm text-slate-700">
                      <Phone className="w-4 h-4 text-slate-400" /> {p.number}
                    </span>
                    <span className="text-xs text-slate-400">{labelDisplay[p.label] ?? p.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Emails */}
          <div className="mt-6">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Emails</h3>
            {contact.emails.length === 0 ? (
              <p className="text-sm text-slate-400">Aucun email</p>
            ) : (
              <div className="space-y-2">
                {contact.emails.map((e) => (
                  <div key={e.id} className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-2">
                    <span className="flex items-center gap-2 text-sm text-slate-700">
                      <Mail className="w-4 h-4 text-slate-400" /> {e.email}
                    </span>
                    <span className="text-xs text-slate-400">{labelDisplay[e.label] ?? e.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
