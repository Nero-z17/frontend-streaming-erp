// ============================================================================
// frontend/src/context/ToastContext.jsx
// Rôle : Remplacer 100 % des alert() et window.confirm() natifs du navigateur
//        par :
//        1. Des notifications Toast empilables fidèles à la palette designer
//        2. Une vraie modale de confirmation centrée et floutée (Promise)
// Utilisation :
//   const { toast, confirm } = useToast();
//   toast.success("Compte créé !");
//   const ok = await confirm({ title: "Supprimer ?", message: "...", danger: true });
// ============================================================================

import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext();

const TOAST_STYLES = {
  success: { color: 'var(--success)', icon: CheckCircle2 },
  warning: { color: 'var(--warning)', icon: AlertTriangle },
  error: { color: 'var(--danger)', icon: XCircle },
  info: { color: 'var(--info)', icon: Info },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  // Ajoute un toast et le supprime automatiquement après 3.8 secondes
  const pushToast = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // API ergonomique : toast.success(...), toast.error(...), toast.warning(...), toast.info(...)
  const toast = {
    success: (msg) => pushToast('success', msg),
    error: (msg) => pushToast('error', msg),
    warning: (msg) => pushToast('warning', msg),
    info: (msg) => pushToast('info', msg),
  };

  /**
   * Ouvre une modale de confirmation designée et renvoie true/false via Promise.
   */
  const confirm = useCallback(
    ({ title = 'Confirmation', message = '', confirmLabel = 'Confirmer', cancelLabel = 'Annuler', danger = false }) => {
      return new Promise((resolve) => {
        setConfirmState({
          title,
          message,
          confirmLabel,
          cancelLabel,
          danger,
          resolve,
        });
      });
    },
    []
  );

  const handleConfirmChoice = (accepted) => {
    if (confirmState?.resolve) confirmState.resolve(accepted);
    setConfirmState(null);
  };

  return (
    <ToastContext.Provider value={{ toast, confirm }}>
      {children}

      {/* ====================================================================
          PILE DE NOTIFICATIONS TOAST (haut droite, au-dessus de tout)
         ==================================================================== */}
      <div className="fixed top-4 right-4 z-[120] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none">
        {toasts.map((t) => {
          const meta = TOAST_STYLES[t.type] || TOAST_STYLES.info;
          const Icon = meta.icon;
          return (
            <div
              key={t.id}
              className="pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border text-sm nc-animate-pop"
              style={{
                backgroundColor: 'var(--surface-raised)',
                borderColor: 'var(--border)',
                borderLeft: `4px solid ${meta.color}`,
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              <Icon className="w-4 h-4 shrink-0 mt-0.5" style={{ color: meta.color }} />
              <p className="flex-1 text-xs sm:text-sm font-medium leading-snug">{t.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                style={{ color: 'var(--text-3)' }}
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* ====================================================================
          MODALE DE CONFIRMATION DESIGNÉE (remplace window.confirm)
         ==================================================================== */}
      {confirmState && (
        <div className="nc-modal-backdrop z-[110]" onClick={() => handleConfirmChoice(false)}>
          <div
            className="nc-card w-full max-w-md p-6 space-y-4 nc-animate-pop"
            style={{ backgroundColor: 'var(--surface-raised)', boxShadow: 'var(--shadow-lg)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: confirmState.danger ? 'var(--danger-soft)' : 'var(--accent-soft)',
                  color: confirmState.danger ? 'var(--danger)' : 'var(--accent-text)',
                }}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg">{confirmState.title}</h3>
                {confirmState.message && (
                  <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--text-2)' }}>
                    {confirmState.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleConfirmChoice(false)}
                className="nc-btn nc-btn-secondary h-9 px-4 text-xs"
              >
                {confirmState.cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmChoice(true)}
                className={`nc-btn h-9 px-4 text-xs ${
                  confirmState.danger ? 'nc-btn-danger' : 'nc-btn-primary'
                }`}
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);