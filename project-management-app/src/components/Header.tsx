import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "./LanguageSwitcher";

type HeaderProps = {
  username: string;
  onLogout: () => void;
};

export const Header = ({ username, onLogout }: HeaderProps) => {
  const { t } = useTranslation();
  return (
    <header className="flex items-center justify-between px-8 py-4 border-b-2 border-stone-300">
      <h1 className="text-xl font-bold text-stone-700">{t("app.appName")}</h1>
      <div className="flex items-center gap-4">
        <span className="text-stone-600">
          {t("app.welcome", { name: username })}
        </span>
        <LanguageSwitcher />
        <button
          className="text-stone-700 hover:text-stone-950"
          onClick={onLogout}
        >
          {t("app.logout")}
        </button>
      </div>
    </header>
  );
};
