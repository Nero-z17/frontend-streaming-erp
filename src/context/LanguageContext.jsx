// ============================================================================
// frontend/src/context/LanguageContext.jsx
// Rôle : Moteur i18n centralisé de Nero Compta (FR / EN).
//        - Charge les dictionnaires depuis src/locales/fr.js et src/locales/en.js
//        - Supporte les variables dynamiques : t('sales.subsCount', { count: 3 })
//        - Persiste en localStorage (nc_lang) + synchronise en base de données
//          (/api/settings/profile) pour que le serveur et l'IA soient toujours
//          alignés avec la langue choisie dans l'interface.
// ============================================================================

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import fr from '../locales/fr';
import en from '../locales/en';
import api from '../services/api';

const LanguageContext = createContext();

const DICTIONARIES = { fr, en };

/**
 * Résout une clé pointée (ex: "sales.sendAccess") dans un objet imbriqué.
 */
const resolvePath = (obj, path) => {
  if (!obj || !path) return undefined;
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('nc_lang');
    return saved === 'en' ? 'en' : 'fr';
  });

  // Met à jour localStorage et l'attribut <html lang="..."> à chaque changement
  useEffect(() => {
    localStorage.setItem('nc_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  /**
   * Change la langue immédiatement côté UI.
   * Si `syncServer` est vrai et qu'un utilisateur réel est connecté,
   * enregistre aussi le choix dans son profil PostgreSQL (sans bloquer l'UI).
   */
  const setLanguage = useCallback((code, { syncServer = false } = {}) => {
    const normalized = code === 'en' ? 'en' : 'fr';
    setLangState(normalized);

    if (syncServer && localStorage.getItem('token')) {
      api.put('/settings/profile', { language: normalized }).catch(() => {
        // Silencieux en mode Démo (403) ou si hors ligne
      });
    }
  }, []);

  /**
   * Traduit une clé pointée avec fallback automatique sur le français
   * et interpolation des variables {{var}}.
   * Exemple : t('inventory.slotsUsed', { used: 4, max: 5 }) -> "4/5 écrans"
   */
  const t = useCallback(
    (path, vars = null) => {
      let value = resolvePath(DICTIONARIES[lang], path);
      if (value === undefined) {
        value = resolvePath(DICTIONARIES.fr, path);
      }
      if (value === undefined) return path;

      // Si la valeur est une chaîne et qu'on a des variables à injecter
      if (typeof value === 'string' && vars && typeof vars === 'object') {
        return value.replace(/\{\{(\w+)\}\}/g, (_, key) =>
          vars[key] !== undefined && vars[key] !== null ? String(vars[key]) : ''
        );
      }

      return value;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);