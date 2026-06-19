import { useState } from 'react';
import {
  useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory,
} from '../hooks/useCategories';
import Modal from '../components/Modal';

const emptyForm = { name: '', color: '#4F46E5', is_income: false };

export default function Categories() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const { data, isLoading } = useCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({ name: cat.name, color: cat.color, is_income: cat.is_income });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await updateMutation.mutateAsync({ id: editingId, payload: form });
    } else {
      await createMutation.mutateAsync(form);
    }
    setModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (confirm('Supprimer cette catégorie ?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">Catégories</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Organisez vos dépenses et revenus</p>
        </div>
        <button
          onClick={openCreate}
          className="bg-indigo-600 text-white text-sm font-medium rounded-lg px-4 py-2.5 hover:bg-indigo-700 transition shrink-0"
        >
          + Nouvelle catégorie
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-zinc-500">Chargement...</p>
      ) : data?.results?.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200 p-10 text-center">
          <p className="text-sm text-zinc-400">Aucune catégorie pour le moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.results?.map((cat) => (
            <div key={cat.id} className="bg-white rounded-2xl border border-zinc-200 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-900 truncate">{cat.name}</p>
                  <p className="text-xs text-zinc-400">
                    {cat.is_income ? 'Revenu' : 'Dépense'} · {cat.transaction_count} transaction(s)
                  </p>
                </div>
              </div>
              <div className="flex gap-3 shrink-0 ml-3">
                <button onClick={() => openEdit(cat)} className="text-zinc-400 hover:text-indigo-600 text-xs font-medium">
                  Modifier
                </button>
                <button onClick={() => handleDelete(cat.id)} className="text-zinc-400 hover:text-rose-600 text-xs font-medium">
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Modifier' : 'Nouvelle catégorie'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Nom</label>
            <input
              type="text" required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Couleur</label>
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-12 h-9 rounded-lg border border-zinc-200"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-zinc-700 mt-5">
              <input
                type="checkbox"
                checked={form.is_income}
                onChange={(e) => setForm({ ...form, is_income: e.target.checked })}
                className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
              />
              Catégorie de revenu
            </label>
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