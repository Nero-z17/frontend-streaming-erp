// ============================================================================
// frontend/src/components/common/AiCopilotDrawer.jsx
// Rôle : Tiroir latéral de l'Assistante IA Nira.
//        - Persiste la conversation dans localStorage (par utilisateur) pour
//          ne plus jamais perdre l'historique au rechargement de la page (F5).
//        - Bouton discret pour effacer / démarrer une nouvelle conversation.
//        - Envoie la langue active (`lang`) à /api/ai/chat.
// ============================================================================

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Send, X, RefreshCw, ArrowUpRight, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const FormattedAiText = ({ text, onNavigate }) => {
  const cleaned = String(text || '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/`/g, '');

  const parts = cleaned.split(/(\/app(?:\/[a-zA-Z0-9_-]+)?(?:\?[a-zA-Z0-9_=&-]+)?)/g);

  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith('/app')) {
          return (
            <button
              key={i}
              type="button"
              onClick={() => onNavigate(part)}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 mx-0.5 rounded-md text-xs font-semibold underline underline-offset-2"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
            >
              {part}
              <ArrowUpRight className="w-3 h-3" />
            </button>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </span>
  );
};

const AiCopilotDrawer = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const quickPrompts = t('ai.quickPrompts');

  // Clé de persistance isolée par compte utilisateur
  const storageKey = `nc_nira_chat_${user?.id || 'guest'}`;

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore un localStorage corrompu
    }
    return [{ role: 'model', text: t('ai.welcome') }];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  // Recharge la bonne conversation si l'utilisateur change de compte
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch {
      // Ignore
    }
    setMessages([{ role: 'model', text: t('ai.welcome') }]);
  }, [storageKey]);

  // Sauvegarde automatique dans localStorage à chaque nouveau message (limite aux 40 derniers)
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages.slice(-40)));
    } catch {
      // Ignore si quota localStorage plein
    }
  }, [messages, storageKey]);

  // Met à jour le message d'accueil si on change de langue avant d'avoir discuté
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'model') {
        return [{ role: 'model', text: t('ai.welcome') }];
      }
      return prev;
    });
  }, [lang, t]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  if (!open) return null;

  const handleResetChat = () => {
    const fresh = [{ role: 'model', text: t('ai.welcome') }];
    setMessages(fresh);
    localStorage.setItem(storageKey, JSON.stringify(fresh));
  };

  const handleNavigateFromAi = (path) => {
    onClose();
    navigate(path);
  };

  const sendMessage = async (textToSend) => {
    const clean = (textToSend || input).trim();
    if (!clean || loading) return;

    const nextHistory = [...messages, { role: 'user', text: clean }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', {
        message: clean,
        history: messages,
        language: lang,
      });
      setMessages((prev) => [...prev, { role: 'model', text: res.data.reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'model', text: t('ai.error') }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nc-drawer-backdrop fixed inset-0 z-[95] flex justify-end" onClick={onClose}>
      <div
        className="nc-drawer-panel w-full max-w-md h-full flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête Nira */}
        <div className="p-4 sm:p-5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
            >
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-base leading-none">{t('ai.title')}</h2>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                {t('ai.subtitle')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleResetChat}
                title={lang === 'en' ? 'Clear conversation' : 'Effacer la conversation'}
                className="p-1.5 rounded-lg transition hover:opacity-80"
                style={{ color: 'var(--text-3)' }}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button type="button" onClick={onClose} style={{ color: 'var(--text-3)' }}>
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Fil de conversation */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap leading-relaxed ${
                m.role === 'user' ? 'ml-auto' : 'mr-auto border'
              }`}
              style={
                m.role === 'user'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }
                  : { backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }
              }
            >
              {m.role === 'user' ? (
                m.text
              ) : (
                <FormattedAiText text={m.text} onNavigate={handleNavigateFromAi} />
              )}
            </div>
          ))}

          {loading && (
            <div
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs border"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text-3)' }}
            >
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              {t('ai.thinking')}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Questions rapides */}
        <div className="px-4 pb-2 flex flex-wrap gap-1.5">
          {Array.isArray(quickPrompts) &&
            quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="text-[11px] px-2.5 py-1 rounded-full border transition hover:border-[var(--accent)]"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-2)' }}
              >
                {q}
              </button>
            ))}
        </div>

        {/* Zone de saisie */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t flex items-center gap-2"
          style={{ borderColor: 'var(--border)' }}
        >
          <input
            type="text"
            placeholder={t('ai.placeholder')}
            className="nc-input flex-1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={loading || !input.trim()} className="nc-btn nc-btn-primary px-3.5">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AiCopilotDrawer;