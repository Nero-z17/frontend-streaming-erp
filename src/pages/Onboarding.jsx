// ============================================================================
// frontend/src/pages/Onboarding.jsx
// Rôle : Étape obligatoire juste après la validation email (OTP) ou Google.
//        Synchronise immédiatement la langue dans LanguageContext et en base.
// ============================================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, Globe, Coins, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const CURRENCIES = ['FCFA', 'XOF', 'EUR', 'USD'];

const Onboarding = () => {
  const { user, completeOnboarding } = useAuth();
  const { lang, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const suggestedName = user?.email ? user.email.split('@')[0] : '';

  const [username, setUsername] = useState(user?.username || suggestedName);
  const [language, setLocalLanguage] = useState(user?.language || lang || 'fr');
  const [currency, setCurrency] = useState(user?.currency || 'FCFA');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEn = language === 'en';

  // Applique la langue immédiatement dans toute l'app dès le clic
  const handleSelectLanguage = (code) => {
    setLocalLanguage(code);
    setLanguage(code);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      setLanguage(language);
      await completeOnboarding({ username, language, currency });
      navigate('/welcome');
    } catch (err) {
      setError(
        err.response?.data?.error ||
          (isEn ? 'Unable to save your profile.' : "Impossible d'enregistrer votre profil.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10">
      <div className="nc-grid-backdrop" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-lg nc-card p-7 sm:p-9 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#090B0A] border border-[#232A25] p-1.5 flex items-center justify-center">
            <img src="/logo-nero.png" alt="Nero Compta" className="w-full h-full object-contain" />
          </div>
          <div>
            <p className="text-[11px] nc-mono uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
              {isEn ? 'Initial setup' : 'Configuration initiale'}
            </p>
            <h1 className="font-display font-extrabold text-2xl">
              {isEn ? 'Customize your workspace' : 'Personnalisez votre espace'}
            </h1>
          </div>
        </div>

        {error && (
          <div
            className="px-3.5 py-2.5 rounded-xl text-sm font-medium border"
            style={{
              backgroundColor: 'var(--danger-soft)',
              color: 'var(--danger)',
              borderColor: 'var(--border)',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 1. Nom d'utilisateur */}
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold mb-1.5" style={{ color: 'var(--text-2)' }}>
              <UserCheck className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
              {isEn ? 'Username' : "Nom d'utilisateur"}
            </label>
            <input
              type="text"
              required
              minLength={3}
              placeholder={isEn ? 'e.g. Nero, AlexPro...' : 'Ex: Nero, AlexPro...'}
              className="nc-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          {/* 2. Langue par défaut */}
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold mb-2" style={{ color: 'var(--text-2)' }}>
              <Globe className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
              {isEn ? 'Default application language' : "Langue par défaut de l'application"}
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { code: 'fr', label: 'Français', sub: 'Interface & modèles FR' },
                { code: 'en', label: 'English', sub: 'Interface & templates EN' },
              ].map((item) => {
                const active = language === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelectLanguage(item.code)}
                    className="p-3.5 rounded-xl border text-left transition"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--surface-2)',
                      borderColor: active ? 'var(--accent)' : 'var(--border)',
                    }}
                  >
                    <p className="font-semibold text-sm">{item.label}</p>
                    <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                      {item.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Devise principale */}
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold mb-2" style={{ color: 'var(--text-2)' }}>
              <Coins className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
              {isEn ? 'Primary currency' : 'Devise principale'}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {CURRENCIES.map((cur) => {
                const active = currency === cur;
                return (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className="py-2 rounded-xl border text-xs font-bold nc-mono transition"
                    style={{
                      backgroundColor: active ? 'var(--accent)' : 'var(--surface-2)',
                      color: active ? 'var(--on-accent)' : 'var(--text)',
                      borderColor: active ? 'var(--accent)' : 'var(--border)',
                    }}
                  >
                    {cur}
                  </button>
                );
              })}
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full nc-btn nc-btn-primary h-11 mt-2">
            {loading
              ? isEn ? 'Saving...' : 'Enregistrement...'
              : isEn ? 'Continue to the tour' : 'Continuer vers la découverte'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;