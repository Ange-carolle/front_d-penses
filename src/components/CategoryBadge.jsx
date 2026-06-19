export default function CategoryBadge({ category }) {
  if (!category) {
    return <span className="text-xs text-zinc-400">Sans catégorie</span>;
  }
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
      style={{ backgroundColor: `${category.color}18`, color: category.color }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: category.color }} />
      {category.name}
    </span>
  );
}