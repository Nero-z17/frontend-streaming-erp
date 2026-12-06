// ============================================================================
// frontend/src/context/ThemeContext.jsx
// Rôle : Gérer globalement :
//        1. Le thème Clair / Sombre (synchronisé sur .dark, data-theme ET
//           la balise meta theme-color pour la barre de statut mobile PWA)
//        2. Le Mode Discret (privacyMode) qui floute les montants FCFA et
//           les secrets quand tu ouvres Nero Compta en public ou en démo.
// ============================================================================

import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // Initialisation du thème depuis localStorage, sinon préférence OS
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('nc_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Mode discret (floutage des chiffres & secrets)
  const [privacyMode, setPrivacyMode] = useState(() => {
    return localStorage.getItem('nc_privacy') === 'true';
  });

  // Synchronisation DOM + balise meta theme-color à chaque changement de thème
  useEffect(() => {
    const root = document.documentElement;
    const isDark = theme === 'dark';

    // On met à jour BOTH .dark (Tailwind) et data-theme (tokens designer)
    root.classList.toggle('dark', isDark);
    root.dataset.theme = theme;
    localStorage.setItem('nc_theme', theme);

    // Mise à jour dynamique de la couleur de barre de statut mobile (OLED vs Clair)
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#090B0A' : '#F6F7F5');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('nc_privacy', String(privacyMode));
  }, [privacyMode]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  const togglePrivacy = () => setPrivacyMode((prev) => !prev);

  return (
    <ThemeContext.Provider
      value={{ theme, toggleTheme, privacyMode, togglePrivacy }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);