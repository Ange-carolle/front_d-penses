
import { useState } from 'react';
import {
  useBudgets, useCreateBudget, useUpdateBudget, useDeleteBudget,
} from '../hooks/useBudgets';
import { useCategories } from '../hooks/useCategories';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';

const today = new Date();
const emptyForm = {
  category: '', amount: '', period: 'monthly', month: today.getMonth() + 1, year: today.getFullYear(),
};

function formatAmount(value, devise) {
  return new Intl.NumberFormat('fr-FR').format(value) + ' ' + (devise || 'XAF');
}

export default function Budgets() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const { user } = useAuth();
  const { data, isLoading } = useBudgets({ month: today.getMonth() + 1, year: today.getFullYear() });
  const { data: categories } = useCategories({ is_income: false });
  const createMutation = useCreateBudget();
  const updateMutation = useUpdateBudget();
  const deleteMutation = useDeleteBudget();

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditingId(b.id);
    setForm({ category: b.category, amount: b.amount, period: b.period, month: b.month, year: b.year });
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
    if (confirm('Supprimer ce budget ?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const progressColor = (percent) => {
    if (percent >= 100) return 'bg-red-500';
    if (percent >= 80) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">Budgets</h1>
            <p className="text-sm text-zinc-500 mt-0.5">Suivez vos plafonds par catégorie</p>
            </div>
            <button
            onClick={openCreate}
            className="bg-indigo-600 text-white text-sm font-medium rounded-lg px-4 py-2.5 hover:bg-indigo-700 transition shrink-0"
            >
            + Nouveau budget
            </button>
        </div>

      {isLoading ? (
        <p className="text-sm text-gray-500">Chargement...</p>
      ) : data?.results?.length === 0 ? (
        <p className="text-sm text-gray-400">Aucun budget défini pour ce mois.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {data?.results?.map((b) => (
            <div key={b.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.category_detail?.color }} />
                  <p className="text-sm font-medium text-gray-900">{b.category_detail?.name}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(b)} className="text-gray-400 hover:text-indigo-600 text-xs">
                    Modifier
                  </button>
                  <button onClick={() => handleDelete(b.id)} className="text-gray-400 hover:text-red-600 text-xs">
                    Supprimer
                  </button>
                </div>
              </div>

              <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                <div
                  className={`h-full rounded-full ${progressColor(b.percent)}`}
                  style={{ width: `${Math.min(b.percent, 100)}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{formatAmount(b.spent, user?.devise)} dépensé</span>
                <span>{b.percent}% de {formatAmount(b.amount, user?.devise)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Modifier' : 'Nouveau budget'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Catégorie</label>
            <select
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">Sélectionner...</option>
              {categories?.results?.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Montant</label>
            <input
              type="number" step="0.01" required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Mois</label>
              <input
                type="number" min="1" max="12" required
                value={form.month}
                onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Année</label>
              <input
                type="number" required
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700"
          >
            {editingId ? 'Enregistrer' : 'Créer'}
          </button>
        </form>
      </Modal>
    </div>
  );
}