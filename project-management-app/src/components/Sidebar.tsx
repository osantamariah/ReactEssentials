import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pagination } from "./Pagination";

type SidebarProps = {
  projects: { id: number; title: string }[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onCreate: () => void;
};

export const Sidebar = ({
  projects,
  selectedId,
  onSelect,
  onCreate,
}: SidebarProps) => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const totalPages = Math.ceil(projects.length / pageSize);
  const paged = projects.slice((page - 1) * pageSize, page * pageSize);

  return (
    <aside className="w-1/3 px-8 py-16 bg-stone-900 text-stone-50 md:w-72 rounded-r-xl flex flex-col">
      <h2 className="mb-8 font-bold uppercase md:text-xl text-stone-200">
        {t("app.yourProjects")}
      </h2>
      <button
        className="px-4 py-2 text-xs md:text-base rounded-md bg-stone-700 text-stone-400 hover:bg-stone-600 hover:text-stone-100 mb-4"
        onClick={onCreate}
      >
        {t("app.createProject")}
      </button>
      <ul className="mt-4 flex-1 overflow-y-auto max-h-[60vh]">
        {paged.map((p) => (
          <li key={p.id}>
            <button
              className={`w-full text-left px-2 py-1 rounded-sm my-1 hover:text-stone-200 hover:bg-stone-800 ${selectedId === p.id ? "bg-stone-800 text-stone-200" : ""}`}
              onClick={() => onSelect(p.id)}
            >
              {p.title}
            </button>
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </aside>
  );
};
