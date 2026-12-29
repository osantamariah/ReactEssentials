import { useTranslation } from "react-i18next";

export const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const current = i18n.language === "es" ? "es" : "en";

  const setLang = (lang: "en" | "es") => {
    i18n.changeLanguage(lang);
    localStorage.setItem("lang", lang);
  };

  return (
    <div className="flex items-center gap-1 text-xs">
      <button
        className={
          current === "en"
            ? "font-bold text-stone-100"
            : "text-stone-400 hover:text-stone-200"
        }
        onClick={() => setLang("en")}
      >
        EN
      </button>
      <span className="text-stone-500">|</span>
      <button
        className={
          current === "es"
            ? "font-bold text-stone-100"
            : "text-stone-400 hover:text-stone-200"
        }
        onClick={() => setLang("es")}
      >
        ES
      </button>
    </div>
  );
};
