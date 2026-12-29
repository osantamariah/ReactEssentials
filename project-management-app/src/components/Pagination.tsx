type PaginationProps = {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
};

export const Pagination = ({ page, totalPages, onChange }: PaginationProps) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 my-4">
      <button
        className="px-2 py-1 text-xs rounded-md bg-stone-700 text-stone-400 hover:bg-stone-600 hover:text-stone-100 disabled:opacity-40"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Prev
      </button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          className={`px-2 py-1 text-xs rounded-md ${n === page ? "bg-stone-800 text-stone-50" : "bg-stone-200 text-stone-600 hover:bg-stone-300"}`}
          onClick={() => onChange(n)}
        >
          {n}
        </button>
      ))}
      <button
        className="px-2 py-1 text-xs rounded-md bg-stone-700 text-stone-400 hover:bg-stone-600 hover:text-stone-100 disabled:opacity-40"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
};
