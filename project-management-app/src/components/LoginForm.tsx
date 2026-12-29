import { useState } from "react";
import { useTranslation } from "react-i18next";

type LoginFormProps = {
  onLogin: (u: string, p: string) => Promise<boolean>;
};

export const LoginForm = ({ onLogin }: LoginFormProps) => {
  const { t } = useTranslation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onLogin(username, password);
    setLoading(false);
  };

  return (
    <form className="mt-4 text-right max-w-sm mx-auto" onSubmit={submit}>
      <p className="flex flex-col gap-1 my-4">
        <label className="text-sm font-bold uppercase text-stone-500">
          {t("app.username")}
        </label>
        <input
          className="w-full p-1 border-b-2 rounded-sm border-stone-300 bg-stone-200 text-stone-600 focus:outline-none focus:border-stone-600"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </p>
      <p className="flex flex-col gap-1 my-4">
        <label className="text-sm font-bold uppercase text-stone-500">
          {t("app.password")}
        </label>
        <input
          type="password"
          className="w-full p-1 border-b-2 rounded-sm border-stone-300 bg-stone-200 text-stone-600 focus:outline-none focus:border-stone-600"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </p>
      <menu className="flex items-center justify-end gap-4 my-4">
        <button
          type="submit"
          className="px-6 py-2 rounded-md bg-stone-800 text-stone-50 hover:bg-stone-950"
          disabled={loading}
        >
          {t("app.login")}
        </button>
      </menu>
    </form>
  );
};
