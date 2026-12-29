import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { Task } from "../models/Task";
import { Pagination } from "./Pagination";
import { EmptyState } from "./EmptyState";

type ProjectTaskProps = {
  tasks: Task[];
  onAdd: (t: string) => void;
  onUpdate: (id: number, p: Partial<Task>) => void;
  onDelete: (id: number) => void;
};

// ProjectTask renders the task list for the selected project: add, toggle done,
// and delete tasks, with client-side pagination.
//
// Note: App.tsx keys this component by `project-tasks-${selected.id}`, so it
// remounts whenever the selected project changes. That resets the local
// `text` input and `page` state and prevents stale draft/input from leaking
// across project switches.
export const ProjectTask = ({
  tasks,
  onAdd,
  onUpdate,
  onDelete,
}: ProjectTaskProps) => {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const totalPages = Math.ceil(tasks.length / pageSize);
  const paged = tasks.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="w-140 mt-4">
      <h2 className="text-2xl font-bold text-stone-700 mb-4">
        {t("app.tasks")}
      </h2>
      <div className="flex items-center gap-4">
        <input
          className="w-64 px-2 py-1 rounded-sm bg-stone-200"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("app.addTask")}
        />
        <button
          type="button"
          className="text-stone-700 hover:text-stone-950"
          onClick={() => {
            if (text.trim()) {
              onAdd(text);
              setText("");
            }
          }}
        >
          {t("app.addTask")}
        </button>
      </div>
      {tasks.length === 0 ? (
        <EmptyState title={t("app.noTasks")} message="" />
      ) : (
        <>
          <ul className="p-4 mt-8 rounded-md bg-stone-100">
            {paged.map((task) => (
              <li
                key={task.id}
                className="flex justify-between my-4 items-center"
              >
                <span
                  className={
                    task.done ? "line-through text-stone-400" : "text-stone-800"
                  }
                  onClick={() => onUpdate(task.id, { done: !task.done })}
                  style={{ cursor: "pointer" }}
                >
                  {task.text}
                </span>
                <button
                  className="text-stone-700 hover:text-red-500"
                  onClick={() => onDelete(task.id)}
                >
                  {t("app.delete")}
                </button>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
};
