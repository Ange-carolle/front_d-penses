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