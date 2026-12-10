// ============================================================================
// frontend/src/components/common/CommandPalette.jsx
// Rôle : Palette de commandes globale (Ctrl+K) pour naviguer instantanément
//        ou rechercher un client / un compte fournisseur depuis n'importe quel écran.
// ============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  Receipt,
  Layers,
  Wallet,
  Settings,
  Users,
  KeyRound,
  X,
} from 'lucide-react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

const CommandPalette = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [query, setQuery] = useState('');
  const [clients, setClients] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const quickRoutes = useMemo(
    () => [
      { label: t('nav.dashboard'), path: '/app', icon: LayoutDashboard },
      { label: t('nav.sales'), path: '/app/ventes', icon: Receipt },
      { label: t('sales.tabUnpaid'), path: '/app/ventes?tab=unpaid', icon: Receipt },
      { label: t('nav.inventory'), path: '/app/inventaire', icon: Layers },
      { label: t('nav.finances'), path: '/app/finances', icon: Wallet },
      { label: t('nav.settings'), path: '/app/parametres', icon: Settings },
    ],
    [t]
  );

  // Charge clients + comptes à l'ouverture pour une recherche instantanée
  useEffect(() => {
    if (!open) return;
    setQuery('');
    Promise.all([
      api.get('/clients').catch(() => ({ data: [] })),
      api.get('/accounts').catch(() => ({ data: [] })),
    ]).then(([cltRes, accRes]) => {
      setClients(cltRes.data || []);
      setAccounts(accRes.data || []);
    });
  }, [open]);

  // Fermeture avec la touche Échap
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const qCompact = q.replace(/\s+/g, '');

  const matchedRoutes = quickRoutes.filter((r) => r.label.toLowerCase().includes(q));

  const matchedClients = q
    ? clients
        .filter(
          (c) =>
            (c.name || '').toLowerCase().includes(q) ||
            (c.whatsapp_number || '').replace(/\s+/g, '').toLowerCase().includes(qCompact)
        )
        .slice(0, 5)
    : [];

  const matchedAccounts = q
    ? accounts
        .filter(
          (a) =>
            (a.label || '').toLowerCase().includes(q) ||
            (a.email || '').toLowerCase().includes(q) ||
            (a.service?.name || '').toLowerCase().includes(q)
        )
        .slice(0, 5)
    : [];

  const hasResults =
    matchedRoutes.length > 0 || matchedClients.length > 0 || matchedAccounts.length > 0;

  const go = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center pt-20 px-4 backdrop-blur-sm"
      style={{ backgroundColor: 'var(--scrim)' }}
      onClick={onClose}
    >
      <div
        className="nc-card w-full max-w-lg overflow-hidden"
        style={{ backgroundColor: 'var(--surface-raised)', boxShadow: 'var(--shadow-lg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barre de recherche */}
        <div
          className="flex items-center gap-3 px-4 h-13 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-3)' }} />
          <input
            type="text"
            autoFocus
            placeholder={t('commandPalette.placeholder')}
            className="w-full bg-transparent outline-none text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span
            className="hidden sm:inline text-[10px] nc-mono px-1.5 py-0.5 rounded border shrink-0"
            style={{ borderColor: 'var(--border)', color: 'var(--text-3)' }}
          >
            {t('commandPalette.hint')}
          </span>
          <button type="button" onClick={onClose} style={{ color: 'var(--text-3)' }}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Résultats */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-2">
          {!hasResults ? (
            <p className="text-center text-xs py-6" style={{ color: 'var(--text-3)' }}>
              {t('commandPalette.empty')}
            </p>
          ) : (
            <>
              {matchedClients.length > 0 && (
                <div>
                  <p
                    className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--text-3)' }}
                  >
                    {t('commandPalette.sectionClients')}
                  </p>
                  {matchedClients.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => go('/app/ventes')}
                      className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-left text-sm transition hover:bg-[var(--hover)]"
                    >
                      <span className="flex items-center gap-2.5 font-medium truncate">
                        <Users className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-text)' }} />
                        <span className="truncate">{c.name}</span>
                      </span>
                      <span className="text-xs nc-mono shrink-0 ml-2" style={{ color: 'var(--text-3)' }}>
                        {c.whatsapp_number}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {matchedAccounts.length > 0 && (
                <div>
                  <p
                    className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--text-3)' }}
                  >
                    {t('commandPalette.sectionAccounts')}
                  </p>
                  {matchedAccounts.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => go('/app/inventaire')}
                      className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-left text-sm transition hover:bg-[var(--hover)]"
                    >
                      <span className="flex items-center gap-2.5 font-medium truncate">
                        <KeyRound className="w-4 h-4 shrink-0" style={{ color: 'var(--info)' }} />
                        <span className="truncate">{a.label || a.email}</span>
                      </span>
                      <span className="text-xs nc-mono shrink-0 ml-2" style={{ color: 'var(--text-3)' }}>
                        {a.service?.name || a.email}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {matchedRoutes.length > 0 && (
                <div>
                  <p
                    className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--text-3)' }}
                  >
                    {t('commandPalette.sectionPages')}
                  </p>
                  {matchedRoutes.map(({ label, path, icon: Icon }) => (
                    <button
                      key={path}
                      type="button"
                      onClick={() => go(path)}
                      className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-sm transition hover:bg-[var(--hover)]"
                    >
                      <Icon className="w-4 h-4 shrink-0" style={{ color: 'var(--text-3)' }} />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;