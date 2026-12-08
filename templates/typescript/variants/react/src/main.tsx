import { createRoot } from "react-dom/client";
import { useTranslation } from "react-i18next";
import { locales, ready } from "./i18n";

function Example() {
  const { i18n, t } = useTranslation();
  return <main>
    <h1>{t("demo.title")}</h1>
    <p>{t("demo.greeting", { name: "Sam" })}</p>
    <label>
      {t("demo.language")}
      <select value={i18n.language} onChange={(event) => { void i18n.changeLanguage(event.target.value); }}>
        {Object.entries(locales).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
      </select>
    </label>
  </main>;
}

const container = document.getElementById("root");
if (container === null) throw new Error("App root not found");
void ready.then(() => { createRoot(container).render(<Example />); });
