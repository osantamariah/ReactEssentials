import { useState } from "react";
import { useTranslation } from "react-i18next";

type ProjectFormProps = {
  onSave: (p: { title: string; description: string; dueDate: string }) => void;
  onCancel: () => void;
};

export const ProjectForm = ({ onSave, onCancel }: ProjectFormProps) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) await onSave({ title, description, dueDate });
  };

  return (
    <form className="w-140 mt-16" onSubmit={submit}>
      <menu className="flex items-center justify-end gap-4 my-4">
        <button
          type="button"
          className="text-stone-800 hover:text-stone-950"
          onClick={onCancel}
        >
          {t("app.cancel")}
        </button>
        <button
          type="submit"
          className="px-6 py-2 rounded-md bg-stone-800 text-stone-50 hover:bg-stone-950"
        >
          {t("app.save")}
        </button>
      </menu>
      <p className="flex flex-col gap-1 my-4">
        <label className="text-sm font-bold uppercase text-stone-500">
          {t("app.title")}
        </label>
        <input
          className="w-full p-1 border-b-2 rounded-sm border-stone-300 bg-stone-200 text-stone-600 focus:outline-none focus:border-stone-600"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </p>
      <p className="flex flex-col gap-1 my-4">
        <label className="text-sm font-bold uppercase text-stone-500">
          {t("app.description")}
        </label>
        <textarea
          className="w-full p-1 border-b-2 rounded-sm border-stone-300 bg-stone-200 text-stone-600 focus:outline-none focus:border-stone-600"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </p>
      <p className="flex flex-col gap-1 my-4">
        <label className="text-sm font-bold uppercase text-stone-500">
          {t("app.dueDate")}
        </label>
        <input
          type="date"
          className="w-full p-1 border-b-2 rounded-sm border-stone-300 bg-stone-200 text-stone-600 focus:outline-none focus:border-stone-600"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </p>
    </form>
  );
};
