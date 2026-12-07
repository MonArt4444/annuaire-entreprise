import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AuthPage } from '@/pages/AuthPage';
import { Layout } from '@/components/Layout';
import { ContactsPage } from '@/pages/ContactsPage';
import { ContactDetail } from '@/pages/ContactDetail';
import { ContactForm } from '@/pages/ContactForm';
import { ServicesPage } from '@/pages/ServicesPage';
import { PositionsPage } from '@/pages/PositionsPage';
import type { ContactWithRelations } from '@/types/database';

type Page = 'contacts' | 'services' | 'positions';

function AppContent() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState<Page>('contacts');
  const [viewing, setViewing] = useState<ContactWithRelations | null>(null);
  const [editing, setEditing] = useState<ContactWithRelations | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const handleAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = (contact: ContactWithRelations) => {
    setViewing(null);
    setEditing(contact);
    setShowForm(true);
  };

  const handleView = (contact: ContactWithRelations) => {
    setViewing(contact);
  };

  const handleSaved = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <Layout currentPage={page} onNavigate={(p) => { setPage(p); setViewing(null); }}>
      {page === 'contacts' && (
        <ContactsPage
          key={refreshKey}
          onAdd={handleAdd}
          onEdit={handleEdit}
          onView={handleView}
        />
      )}
      {page === 'services' && <ServicesPage key={refreshKey} />}
      {page === 'positions' && <PositionsPage key={refreshKey} />}

      {viewing && (
        <ContactDetail
          contact={viewing}
          onClose={() => setViewing(null)}
          onEdit={() => handleEdit(viewing)}
        />
      )}

      {showForm && (
        <ContactForm
          contact={editing}
          onClose={() => setShowForm(false)}
          onSaved={handleSaved}
        />
      )}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
