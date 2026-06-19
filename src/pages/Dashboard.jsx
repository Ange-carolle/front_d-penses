import { useState } from 'react';
import { useDashboard } from '../hooks/useStats';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';

const monthNames = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

function formatAmount(value, devise) {
  return new Intl.NumberFormat('fr-FR').format(value) + ' ' + (devise || 'XAF');
}

export default function Dashboard() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const { user } = useAuth();
  const { data, isLoading, isError } = useDashboard(month, year);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">Tableau de bord</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Vue d'ensemble de vos finances</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {monthNames.map((name, idx) => (
              <option key={idx} value={idx + 1}>{name}</option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {[year - 1, year, year + 1].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && <p className="text-sm text-zinc-500">Chargement...</p>}
      {isError && <p className="text-sm text-rose-600">Erreur lors du chargement des données.</p>}

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 sm:mb-8">
            <StatCard
              label="Dépenses du mois"
              value={formatAmount(data.summary.total_expenses, user?.devise)}
              tone="negative"
            />
            <StatCard
              label="Revenus du mois"
              value={formatAmount(data.summary.total_income, user?.devise)}
              tone="positive"
            />
            <StatCard
              label="Solde"
              value={formatAmount(data.summary.balance, user?.devise)}
              tone={data.summary.balance >= 0 ? 'positive' : 'negative'}
            />
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6">
            <h2 className="text-sm font-medium text-zinc-900 mb-4">Dépenses par catégorie</h2>
            {data.by_category.length === 0 ? (
              <p className="text-sm text-zinc-400">Aucune dépense ce mois-ci.</p>
            ) : (
              <div className="space-y-4">
                {data.by_category.map((cat) => {
                  const percent = (cat.total / data.summary.total_expenses) * 100;
                  return (
                    <div key={cat.category__id ?? cat.category__name}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="text-zinc-700 font-medium">{cat.category__name || 'Sans catégorie'}</span>
                        <span className="text-zinc-500">{formatAmount(cat.total, user?.devise)}</span>
                      </div>
                      <div className="h-2.5 bg-zinc-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${percent}%`,
                            backgroundColor: cat.category__color || '#4F46E5',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}