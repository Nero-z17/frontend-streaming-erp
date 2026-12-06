// ============================================================================
// frontend/src/components/common/PageTabs.jsx
// Rôle : Sélecteur d'onglets interne adaptatif pour les pages de Nero Compta.
//        - Desktop (>= sm) : barre d'onglets horizontale classique
//        - Mobile (< sm)   : bouton compact 3 traits (Menu) en haut à gauche
//                            qui ouvre un menu déroulant propre des onglets
// ============================================================================

import React, { useState, useRef, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const PageTabs = ({ tabs = [], activeTab, onChange }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const current = tabs.find((item) => item.id === activeTab) || tabs[0];
  const CurrentIcon = current?.icon;

  // Ferme automatiquement le menu si l'utilisateur clique en dehors
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative self-start">
      {/* ====================================================================
          VERSION MOBILE (< sm) : Bouton 3 traits en haut à gauche + dropdown
         ==================================================================== */}
      <div className="sm:hidden">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs font-semibold transition"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: open ? 'var(--accent)' : 'var(--border)',
            color: 'var(--text)',
          }}
        >
          {open ? (
            <X className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
          ) : (
            <Menu className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
          )}
          {CurrentIcon && <CurrentIcon className="w-3.5 h-3.5" style={{ color: 'var(--text-3)' }} />}
          <span>{current?.label}</span>
          {current?.count !== undefined && (
            <span
              className="text-[11px] px-1.5 py-0.5 rounded-full nc-num"
              style={{
                backgroundColor: current.warn ? 'var(--warning-soft)' : 'var(--surface-2)',
                color: current.warn ? 'var(--warning)' : 'var(--text-3)',
              }}
            >
              {current.count}
            </span>
          )}
        </button>

        {open && (
          <div
            className="absolute left-0 mt-2 w-60 rounded-xl border p-1.5 space-y-1 z-40"
            style={{
              backgroundColor: 'var(--surface-raised)',
              borderColor: 'var(--border)',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            {tabs.map(({ id, label, count, icon: Icon, warn }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onChange(id);
                    setOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition text-left"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent-text)' : 'var(--text-2)',
                  }}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {Icon && <Icon className="w-4 h-4 shrink-0" />}
                    <span className="truncate">{label}</span>
                  </span>
                  {count !== undefined && (
                    <span
                      className="text-[11px] px-1.5 py-0.5 rounded-full nc-num shrink-0"
                      style={{
                        backgroundColor: warn ? 'var(--warning-soft)' : 'var(--surface-2)',
                        color: warn ? 'var(--warning)' : 'var(--text-3)',
                      }}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ====================================================================
          VERSION DESKTOP (>= sm) : Barre d'onglets horizontale classique
         ==================================================================== */}
      <div
        className="hidden sm:inline-flex flex-wrap p-1 rounded-xl gap-1 border"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {tabs.map(({ id, label, count, icon: Icon, warn }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                color: active ? 'var(--accent-text)' : 'var(--text-2)',
              }}
            >
              {Icon && <Icon className="w-4 h-4" />}
              <span>{label}</span>
              {count !== undefined && (
                <span
                  className="text-[11px] px-1.5 py-0.5 rounded-full nc-num"
                  style={{
                    backgroundColor: warn ? 'var(--warning-soft)' : 'var(--surface-2)',
                    color: warn ? 'var(--warning)' : 'var(--text-3)',
                  }}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PageTabs;