"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const storageKey = "pars-negar-admin-theme";

export default function AdminThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === "dark" || saved === "light") isDark = saved === "dark";
    } catch { /* The theme remains usable when browser storage is unavailable. */ }
    document.querySelector<HTMLElement>(".admin-workspace")?.setAttribute("data-theme", isDark ? "dark" : "light");
    setDark(isDark);
  }, []);

  function toggleTheme() {
    const nextIsDark = !dark;
    document.querySelector<HTMLElement>(".admin-workspace")?.setAttribute("data-theme", nextIsDark ? "dark" : "light");
    try { localStorage.setItem(storageKey, nextIsDark ? "dark" : "light"); } catch { /* Keep the current session theme. */ }
    setDark(nextIsDark);
  }

  return <button type="button" onClick={toggleTheme} className="admin-theme-toggle" aria-pressed={dark} aria-label={dark ? "فعال‌کردن حالت روشن" : "فعال‌کردن حالت شب"} title={dark ? "حالت روشن" : "حالت شب"}>
    {dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
    <span>{dark ? "روشن" : "حالت شب"}</span>
  </button>;
}
