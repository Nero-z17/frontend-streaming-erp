// ============================================================================
// frontend/src/components/common/CommandPalette.jsx
// Rôle : Palette de commandes globale (Ctrl+K) pour naviguer instantanément
//        ou rechercher un client / compte depuis n'importe quel écran.
// ============================================================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, LayoutDashboard, Receipt, Layers, Wallet, Settings, Users, X } from 'lucide-react';
import api from '../../services/api';

const QUICK_ROUTES = [
  { label: 'Aller au Cockpit', path: '/app', icon: LayoutDashboard },
  { label: 'Ventes & Clients', path: '/app/ventes', icon: Receipt },
  { label: 'Impayés / À encaisser', path: '/app/ventes?tab=unpaid', icon: Receipt },
  { label: 'Services & Comptes (Coffre-fort)', path: '/app/inventaire', icon: Layers },
  { label: 'Trésorerie & Dépenses', path: '/app/finances', icon: Wallet },
  { label: 'Paramètres, Corbeille & Exports', path: '/app/parametres', icon: Settings },
];

const CommandPalette = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [clients, setClients] = useState([]);

  // Charge la liste des clients à l'ouverture pour une recherche instantanée
  useEffect(() => {
    if (!open) return;
    setQuery('');
    api
      .get('/clients')
      .then((res) => setClients(res.data || []))
      .catch(() => {});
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
  const matchedRoutes = QUICK_ROUTES.filter((r) => r.label.toLowerCase().includes(q));
  const matchedClients = q
    ? clients
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.whatsapp_number.replace(/\s+/g, '').toLowerCase().includes(q.replace(/\s+/g, ''))
        )
        .slice(0, 5)
    : [];

  const go = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center pt-20 px-4"
      style={{ backgroundColor: 'var(--scrim)' }}
      onClick={onClose}
    >
      <div
        className="nc-card w-full max-w-lg overflow-hidden"
        style={{ backgroundColor: 'var(--surface-raised)', boxShadow: 'var(--shadow-lg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 h-13 border-b" style={{ borderColor: 'var(--border)' }}>
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-3)' }} />
          <input
            type="text"
            autoFocus
            placeholder="Rechercher un client, un numéro ou une page..."
            className="w-full bg-transparent outline-none text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" onClick={onClose} style={{ color: 'var(--text-3)' }}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-2">
          {matchedClients.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                Clients
              </p>
              {matchedClients.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => go('/app/ventes')}
                  className="w-full px-3 py-2 rounded-xl flex items-center justify-between text-left text-sm transition hover:bg-[var(--hover)]"
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    <Users className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
                    {c.name}
                  </span>
                  <span className="text-xs nc-mono" style={{ color: 'var(--text-3)' }}>
                    {c.whatsapp_number}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div>
            <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              Navigation rapide
            </p>
            {matchedRoutes.map(({ label, path, icon: Icon }) => (
              <button
                key={path}
                type="button"
                onClick={() => go(path)}
                className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-sm transition hover:bg-[var(--hover)]"
              >
                <Icon className="w-4 h-4" style={{ color: 'var(--text-3)' }} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;