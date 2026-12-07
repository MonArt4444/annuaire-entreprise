import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft, ChevronRight, Download, FileUp, Loader2, Mail, Phone,
  Plus, Search, Trash2, UserPlus, Eye, Pencil,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { ContactWithRelations, Service } from '@/types/database';
import { contactsToVCardFile, downloadVCard } from '@/lib/vcard';
import { parseExcelFile, importContacts, downloadExcelTemplate, type ImportResult } from '@/lib/excel';

type Props = {
  onAdd: () => void;
  onEdit: (contact: ContactWithRelations) => void;
  onView: (contact: ContactWithRelations) => void;
};

const PAGE_SIZE = 9;

export function ContactsPage({ onAdd, onEdit, onView }: Props) {
  const [contacts, setContacts] = useState<ContactWithRelations[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [positionFilter, setPositionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [importLoading, setImportLoading] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [exportLoading, setExportLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadContacts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('contacts')
      .select('*, service:services(*), position:positions(*), phones(*), emails(*)')
      .order('last_name', { ascending: true })
      .order('first_name', { ascending: true });

    if (error) {
      console.error('Erreur chargement contacts:', error.message);
    } else {
      setContacts((data ?? []) as unknown as ContactWithRelations[]);
    }
    setLoading(false);
  };

  const loadServices = async () => {
    const { data } = await supabase.from('services').select('*').order('name');
    setServices(data ?? []);
  };

  useEffect(() => {
    loadContacts();
    loadServices();
  }, []);

  const positions = useMemo(() => {
    const seen = new Map<string, string>();
    contacts.forEach((c) => {
      if (c.position) seen.set(c.position.id, c.position.title);
    });
    return Array.from(seen.entries()).map(([id, title]) => ({ id, title }));
  }, [contacts]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return contacts.filter((c) => {
      if (serviceFilter && c.service_id !== serviceFilter) return false;
      if (positionFilter && c.position_id !== positionFilter) return false;
      if (!q) return true;
      const fullName = `${c.first_name} ${c.last_name}`.toLowerCase();
      const serviceName = c.service?.name.toLowerCase() ?? '';
      const positionTitle = c.position?.title.toLowerCase() ?? '';
      return fullName.includes(q) || serviceName.includes(q) || positionTitle.includes(q);
    });
  }, [contacts, search, serviceFilter, positionFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [search, serviceFilter, positionFilter]);

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce contact ? Cette action est définitive.')) return;
    const { error } = await supabase.from('contacts').delete().eq('id', id);
    if (error) { alert(`Erreur: ${error.message}`); return; }
    loadContacts();
  };

  const handleExportAll = async () => {
    setExportLoading(true);
    const vcf = contactsToVCardFile(filtered);
    downloadVCard('annuaire_contacts.vcf', vcf);
    setExportLoading(false);
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportLoading(true);
    setImportResult(null);
    try {
      const parsed = await parseExcelFile(file);
      const { data: posData } = await supabase.from('positions').select('id, title');
      const result = await importContacts(parsed, services.map((s) => ({ id: s.id, name: s.name })), posData ?? []);
      setImportResult(result);
      loadContacts();
      loadServices();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setImportResult({ success: 0, errors: [msg] });
    }
    setImportLoading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Contacts</h1>
          <p className="text-slate-500 text-sm mt-1">{filtered.length} collaborateur{filtered.length > 1 ? 's' : ''}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={downloadExcelTemplate}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
          >
            <FileUp className="w-4 h-4" />
            <span className="hidden sm:inline">Modèle Excel</span>
          </button>
          <button
            onClick={handleImportClick}
            disabled={importLoading}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition disabled:opacity-60"
          >
            {importLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
            Importer
          </button>
          <button
            onClick={handleExportAll}
            disabled={exportLoading || filtered.length === 0}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition disabled:opacity-60"
          >
            {exportLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Exporter vCard
          </button>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-700 transition"
          >
            <Plus className="w-4 h-4" />
            Ajouter
          </button>
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleFileChange} className="hidden" />
        </div>
      </div>

      {/* Import result banner */}
      {importResult && (
        <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${importResult.errors.length > 0 ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          <p className="font-medium">{importResult.success} contact{importResult.success > 1 ? 's' : ''} importé{importResult.success > 1 ? 's' : ''} avec succès.</p>
          {importResult.errors.length > 0 && (
            <details className="mt-1">
              <summary className="cursor-pointer">{importResult.errors.length} erreur{importResult.errors.length > 1 ? 's' : ''}</summary>
              <ul className="mt-1 list-disc list-inside space-y-0.5">
                {importResult.errors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </details>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par nom, service ou poste..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
          />
        </div>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
        >
          <option value="">Tous les services</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select
          value={positionFilter}
          onChange={(e) => setPositionFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-slate-800/10 focus:border-slate-800 transition"
        >
          <option value="">Tous les postes</option>
          {positions.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      </div>

      {/* Contacts grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
        </div>
      ) : pageItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 py-20 text-center">
          <UserPlus className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 mb-4">Aucun contact trouvé</p>
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-700 transition"
          >
            <Plus className="w-4 h-4" />
            Ajouter un contact
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pageItems.map((contact) => (
              <div
                key={contact.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition group"
              >
                <div className="flex items-start gap-4">
                  {contact.photo_url ? (
                    <img src={contact.photo_url} alt="" className="w-14 h-14 rounded-full object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-semibold text-lg">
                      {contact.first_name[0]?.toUpperCase()}{contact.last_name[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">
                      {contact.first_name} {contact.last_name}
                    </h3>
                    <p className="text-sm text-slate-500 truncate">{contact.position?.title ?? '—'}</p>
                    <p className="text-xs text-slate-400 truncate">{contact.service?.name ?? '—'}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-sm">
                  {contact.phones[0] && (
                    <div className="flex items-center gap-2 text-slate-600">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{contact.phones[0].number}</span>
                    </div>
                  )}
                  {contact.emails[0] && (
                    <div className="flex items-center gap-2 text-slate-600">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{contact.emails[0].email}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-1 border-t border-slate-100 pt-3">
                  <button onClick={() => onView(contact)} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md transition">
                    <Eye className="w-3.5 h-3.5" /> Voir
                  </button>
                  <button onClick={() => onEdit(contact)} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md transition">
                    <Pencil className="w-3.5 h-3.5" /> Modifier
                  </button>
                  <button onClick={() => handleDelete(contact.id)} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-md transition ml-auto">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-slate-600 px-3">
                Page {currentPage} sur {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 transition disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
