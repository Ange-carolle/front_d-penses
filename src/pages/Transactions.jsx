import { useState } from 'react';
import {
  useTransactions, useCreateTransaction, useUpdateTransaction, useDeleteTransaction,
} from '../hooks/useTransactions';
import { useCategories } from '../hooks/useCategories';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import CategoryBadge from '../components/CategoryBadge';

const emptyForm = {
  type: 'expense', amount: '', description: '', date: new Date().toISOString().slice(0, 10), category: '',
};

function formatAmount(value, devise) {
  return new Intl.NumberFormat('fr-FR').format(value) + ' ' + (devise || 'XAF');
}

export default function Transactions() {
  const [filters, setFilters] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const { user } = useAuth();
  const { data, isLoading } = useTransactions(filters);
  const { data: categories } = useCategories();
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();
  const deleteMutation = useDeleteTransaction();

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (tx) => {
    setEditingId(tx.id);
    setForm({
      type: tx.type, amount: tx.amount, description: tx.description,
      date: tx.date, category: tx.category || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, category: form.category || null };
    if (editingId) {
      await updateMutation.mutateAsync({ id: editingId, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    setModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (confirm('Supprimer cette transaction ?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">Transactions</h1>
          <p className="text-sm text-zinc-500 mt-0.5">{data?.count ?? 0} au total</p>
        </div>
        <button
          onClick={openCreate}
          className="bg-indigo-600 text-white text-sm font-medium rounded-lg px-4 py-2.5 hover:bg-indigo-700 transition shrink-0"
        >
          + Nouvelle transaction
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        <select
          value={filters.type || ''}
          onChange={(e) => setFilters({ ...filters, type: e.target.value || undefined })}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Tous types</option>
          <option value="expense">Dépenses</option>
          <option value="income">Revenus</option>
        </select>
        <select
          value={filters.category || ''}
          onChange={(e) => setFilters({ ...filters, category: e.target.value || undefined })}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Toutes catégories</option>
          {categories?.results?.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-zinc-500">Chargement...</p>
      ) : data?.results?.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200 p-10 text-center">
          <p className="text-sm text-zinc-400">Aucune transaction pour le moment.</p>
        </div>
      ) : (
        <>
          {/* Vue tableau — desktop */}
          <div className="hidden sm:block bg-white rounded-2xl border border-zinc-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-zinc-500 text-left">
                <tr>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Description</th>
                  <th className="px-5 py-3 font-medium">Catégorie</th>
                  <th className="px-5 py-3 font-medium text-right">Montant</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data?.results?.map((tx) => (
                  <tr key={tx.id} className="border-t border-zinc-100 hover:bg-zinc-50/60 transition">
                    <td className="px-5 py-3.5 text-zinc-500">{tx.date}</td>
                    <td className="px-5 py-3.5 text-zinc-900 font-medium">{tx.description || '—'}</td>
                    <td className="px-5 py-3.5"><CategoryBadge category={tx.category_detail} /></td>
                    <td className={`px-5 py-3.5 text-right font-semibold ${tx.type === 'expense' ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {tx.type === 'expense' ? '-' : '+'}{formatAmount(tx.amount, user?.devise)}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(tx)} className="text-zinc-400 hover:text-indigo-600 mr-3 text-xs font-medium">
                        Modifier
                      </button>
                      <button onClick={() => handleDelete(tx.id)} className="text-zinc-400 hover:text-rose-600 text-xs font-medium">
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Vue cartes — mobile */}
          <div className="sm:hidden space-y-3">
            {data?.results?.map((tx) => (
              <div key={tx.id} className="bg-white rounded-2xl border border-zinc-200 p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-900 truncate">{tx.description || '—'}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">{tx.date}</p>
                  </div>
                  <p className={`text-sm font-semibold shrink-0 ml-3 ${tx.type === 'expense' ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {tx.type === 'expense' ? '-' : '+'}{formatAmount(tx.amount, user?.devise)}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <CategoryBadge category={tx.category_detail} />
                  <div className="flex gap-3">
                    <button onClick={() => openEdit(tx)} className="text-zinc-400 text-xs font-medium">Modifier</button>
                    <button onClick={() => handleDelete(tx.id)} className="text-zinc-400 text-xs font-medium">Supprimer</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Modifier' : 'Nouvelle transaction'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="expense">Dépense</option>
                <option value="income">Revenu</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Montant</label>
              <input
                type="number" step="0.01" required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Date</label>
              <input
                type="date" required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Catégorie</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Aucune</option>
                {categories?.results?.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-700 transition"
          >
            {editingId ? 'Enregistrer' : 'Créer'}
          </button>
        </form>
      </Modal>
    </div>
  );
}