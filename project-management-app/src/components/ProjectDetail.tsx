import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { Project } from "../models/Project";

type ProjectDetailProps = {
  project: Project;
  tasksCount: number;
  onDelete: () => void;
  onUpdate: (p: Partial<Project>) => void;
};

// ProjectDetail renders the selected project's header (title, description, due
// date) with inline edit and delete actions.
//
// Note: App.tsx keys this component by `project-detail-${selected.id}`, so it
// remounts whenever the selected project changes. That resets the local
// `editing`/`title`/`description`/`dueDate` draft state and prevents stale
// draft input from leaking across project switches.
export const ProjectDetail = ({
  project,
  tasksCount,
  onDelete,
  onUpdate,
}: ProjectDetailProps) => {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description);
  const [dueDate, setDueDate] = useState(project.dueDate);

  const save = () => {
    onUpdate({ title, description, dueDate });
    setEditing(false);
  };

  return (
    <div className="w-140 mt-16">
      <header className="pb-4 mb-4 border-b-2 border-stone-300">
        <div className="flex items-center justify-between">
          {editing ? (
            <input
              className="text-3xl font-bold text-stone-600 mb-2 w-full p-1 border-b-2 rounded-sm border-stone-300 bg-stone-200 focus:outline-none focus:border-stone-600"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          ) : (
            <h1 className="text-3xl font-bold text-stone-600 mb-2">
              {project.title}
            </h1>
          )}
          <div className="flex gap-2">
            {editing ? (
              <button
                className="text-stone-600 hover:text-stone-950"
                onClick={save}
              >
                {t("app.save")}
              </button>
            ) : (
              <button
                className="text-stone-600 hover:text-stone-950"
                onClick={() => setEditing(true)}
              >
                {t("app.edit")}
              </button>
            )}
            <button
              className="text-stone-600 hover:text-red-500"
              onClick={onDelete}
            >
              {t("app.delete")}
            </button>
          </div>
        </div>
        {editing ? (
          <>
            <textarea
              className="mb-4 text-stone-400 w-full p-1 border-b-2 rounded-sm border-stone-300 bg-stone-200 focus:outline-none focus:border-stone-600"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <input
              type="date"
              className="mb-4 text-stone-400 w-full p-1 border-b-2 rounded-sm border-stone-300 bg-stone-200 focus:outline-none focus:border-stone-600"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </>
        ) : (
          <>
            <p className="mb-4 text-stone-400">{project.description}</p>
            <p className="mb-4 text-stone-400">{project.dueDate}</p>
          </>
        )}
      </header>
      <p className="text-stone-600 mb-4">{tasksCount} tasks</p>
    </div>
  );
};
