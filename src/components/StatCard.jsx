export default function StatCard({ label, value, tone = 'default' }) {
  const tones = {
    default: 'text-zinc-900',
    positive: 'text-emerald-600',
    negative: 'text-rose-600',
  };

  const dots = {
    default: 'bg-indigo-500',
    positive: 'bg-emerald-500',
    negative: 'bg-rose-500',
  };

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-2">
        <span className={`w-2 h-2 rounded-full ${dots[tone]}`} />
        <p className="text-sm text-zinc-500">{label}</p>
      </div>
      <p className={`text-2xl sm:text-3xl font-semibold tracking-tight ${tones[tone]}`}>{value}</p>
    </div>
  );
}