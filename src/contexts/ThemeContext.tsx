"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";
import type { TenantBranding } from "@/lib/types";

interface ThemeContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
  branding: TenantBranding;
}

const defaultBranding: TenantBranding = {
  app_name: "Gautami Connect",
  logo_url: null,
  primary_color: "#1e3a5f",
  secondary_color: "#F5A142",
  accent_color: "#A8C960",
  homepage_background_url: "/images/gautami-campus.png",
  institution_details: "Empowering students and alumni to connect, collaborate, and grow.",
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkMode] = useState(false);
  const [branding, setBranding] = useState<TenantBranding | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("gc_theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDarkMode(stored ? stored === "dark" : prefersDark);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("gc_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    api.getBranding()
      .then(({ branding }) => {
        setBranding(branding);
        document.documentElement.style.setProperty("--brand-primary", branding.primary_color);
        document.documentElement.style.setProperty("--brand-secondary", branding.secondary_color);
        document.documentElement.style.setProperty("--brand-accent", branding.accent_color || "#A8C960");
      })
      .catch(() => setBranding(defaultBranding));
  }, []);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode, branding: branding || defaultBranding }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
