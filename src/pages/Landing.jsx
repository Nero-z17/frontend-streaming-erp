// ============================================================================
// frontend/src/pages/Landing.jsx
// Rôle : Page d'accueil éditoriale publique de Nero Compta (vitrine produit &
//        portfolio), 100 % bilingue FR/EN.
// ============================================================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Play,
  ShieldCheck,
  Layers,
  Wallet,
  BellRing,
  Sun,
  Moon,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const Landing = () => {
  const { user, loginDemo } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const isEn = lang === 'en';
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState('');

  const pillars = [
    {
      icon: Layers,
      title: isEn ? 'Multi-service & Controlled Overload' : 'Multi-services & Surcharge maîtrisée',
      desc: isEn
        ? 'Manage shared accounts (streaming, creative tools) with profiles and PIN codes as well as direct accountless services (data bundles, activations).'
        : 'Gérez aussi bien vos comptes partagés (streaming, outils créatifs) avec écrans et codes PIN que vos services directs sans compte (forfaits data, activations).',
    },
    {
      icon: ShieldCheck,
      title: isEn ? 'AES-256-GCM Encrypted Vault' : 'Coffre-fort chiffré AES-256-GCM',
      desc: isEn
        ? 'Provider passwords, Gmail credentials and payment card details are encrypted server-side before storage and can be masked on screen in one click.'
        : "Vos mots de passe fournisseurs, accès Gmail et informations de cartes sont chiffrés côté serveur avant stockage et masquables à l'écran en un clic.",
    },
    {
      icon: Wallet,
      title: isEn ? 'Exact Cash Flow Accounting' : 'Trésorerie exacte au franc près',
      desc: isEn
        ? 'Channel breakdown (MTN MoMo, Orange Money, Cash), unpaid tracking, per-account profitability and a full payment ledger with zero lost history.'
        : "Ventilation par canal (MTN MoMo, Orange Money, Cash), suivi des impayés, rentabilité par compte fournisseur et journal des paiements sans perte d'historique.",
    },
    {
      icon: BellRing,
      title: isEn ? 'WhatsApp Follow-ups & Telegram Alerts' : 'Relances WhatsApp & Alertes Telegram',
      desc: isEn
        ? '1-click formatted credential delivery, chained renewals with client LTV tracking, restorable trash bin and automated daily Telegram briefings.'
        : "Livraison d'accès formatée en un clic, renouvellement chaîné avec suivi de fidélité (LTV), corbeille restaurable et rapport quotidien automatisé.",
    },
  ];

  const handleTryDemo = async () => {
    try {
      setDemoLoading(true);
      setDemoError('');
      await loginDemo();
      navigate('/app');
    } catch {
      setDemoError(
        isEn
          ? 'Unable to launch the demo right now (make sure the backend is running).'
          : 'Impossible de lancer la démo pour le moment (vérifiez que le backend tourne).'
      );
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      <div className="nc-grid-backdrop" aria-hidden="true" />

      {/* BARRE DE NAVIGATION PUBLIQUE */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#090B0A] flex items-center justify-center p-1.5 border border-[#232A25]">
              <img src="/logo-nero.png" alt="Nero Compta" className="w-full h-full object-contain" />
            </div>
            <span className="font-display font-extrabold text-lg tracking-tight">
              Nero <span style={{ color: 'var(--accent-text)' }}>Compta</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage(lang === 'fr' ? 'en' : 'fr')}
              aria-label="Switch language"
              className="nc-btn nc-btn-ghost px-2.5 text-xs nc-mono font-bold"
            >
              {lang.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isEn ? 'Switch light / dark theme' : 'Basculer clair / sombre'}
              className="nc-btn nc-btn-ghost px-2.5"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <Link to="/app" className="nc-btn nc-btn-primary">
                {isEn ? 'Open Dashboard' : 'Ouvrir le Cockpit'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="nc-btn nc-btn-secondary hidden sm:inline-flex">
                  {isEn ? 'Sign in' : 'Connexion'}
                </Link>
                <button
                  type="button"
                  onClick={handleTryDemo}
                  disabled={demoLoading}
                  className="nc-btn nc-btn-primary"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {demoLoading ? (isEn ? 'Loading...' : 'Chargement...') : isEn ? 'Live demo' : 'Démo live'}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* SECTION HERO ÉDITORIALE */}
      <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-4 md:px-6 pt-14 md:pt-24 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-text)',
                borderColor: 'var(--border)',
              }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {isEn
                  ? 'Financial ERP built for digital services & subscriptions'
                  : 'ERP financier conçu pour les services numériques en FCFA'}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-[1.08] tracking-tight">
              {isEn ? (
                <>
                  Run your subscriptions, provider accounts and{' '}
                  <span style={{ color: 'var(--accent-text)' }}>net margin</span> without
                  spreadsheets.
                </>
              ) : (
                <>
                  Pilotez vos abonnements, vos comptes et votre{' '}
                  <span style={{ color: 'var(--accent-text)' }}>marge nette</span> sans tableur.
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg max-w-xl" style={{ color: 'var(--text-2)' }}>
              {isEn
                ? 'Centralize your clients, secure provider credentials, track every MTN MoMo or Orange Money payment and send WhatsApp renewals from one fast mobile-ready workspace.'
                : 'Centralisez vos clients, sécurisez vos accès fournisseurs, suivez chaque encaissement MTN MoMo ou Orange Money et relancez vos expirations sur WhatsApp depuis un seul cockpit rapide sur mobile comme sur ordinateur.'}
            </p>

            {demoError && (
              <div
                className="text-sm px-4 py-2.5 rounded-xl border"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  color: 'var(--danger)',
                  borderColor: 'var(--border)',
                }}
              >
                {demoError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleTryDemo}
                disabled={demoLoading}
                className="nc-btn nc-btn-primary h-12 px-6 text-[15px]"
              >
                <Play className="w-4 h-4 fill-current" />
                {demoLoading
                  ? isEn ? 'Opening demo...' : 'Ouverture de la démo...'
                  : isEn ? 'Try interactive demo' : 'Essayer la démo interactive'}
              </button>

              <Link to="/login" className="nc-btn nc-btn-secondary h-12 px-6 text-[15px]">
                {isEn ? 'Private workspace' : 'Accès espace privé'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Aperçu chiffré sobre */}
          <div className="lg:col-span-5">
            <div className="nc-card p-6 space-y-5">
              <div
                className="flex items-center justify-between border-b pb-4"
                style={{ borderColor: 'var(--border)' }}
              >
                <div>
                  <p className="text-xs font-medium" style={{ color: 'var(--text-3)' }}>
                    {isEn ? 'Treasury Preview — Current month' : 'Aperçu Trésorerie — Mois en cours'}
                  </p>
                  <p className="nc-num text-3xl font-bold mt-1" style={{ color: 'var(--success)' }}>
                    + 184 500 FCFA
                  </p>
                </div>
                <span
                  className="px-2.5 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
                >
                  {isEn ? 'Net profit' : 'Bénéfice net'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--surface-2)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                    {isEn ? 'Cash collected' : 'Cash encaissé'}
                  </p>
                  <p className="nc-num font-semibold text-base mt-0.5">245 000 FCFA</p>
                </div>
                <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--surface-2)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                    {isEn ? 'To collect' : 'À recouvrer'}
                  </p>
                  <p className="nc-num font-semibold text-base mt-0.5" style={{ color: 'var(--warning)' }}>
                    12 500 FCFA
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div
                  className="flex items-center justify-between p-2.5 rounded-xl border"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E50914]" />
                    <span className="font-medium">Netflix #1</span>
                    <span className="text-xs nc-mono" style={{ color: 'var(--text-3)' }}>
                      {isEn ? '4/4 screens' : '4/4 écrans'}
                    </span>
                  </div>
                  <span className="nc-num font-semibold text-xs" style={{ color: 'var(--success)' }}>
                    + 14 500 F
                  </span>
                </div>

                <div
                  className="flex items-center justify-between p-2.5 rounded-xl border"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF7900]" />
                    <span className="font-medium">
                      {isEn ? 'Orange Data Bundle' : 'Forfait Orange Data'}
                    </span>
                    <span
                      className="text-[11px] px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--surface-3)', color: 'var(--text-2)' }}
                    >
                      Direct
                    </span>
                  </div>
                  <span className="nc-num font-semibold text-xs" style={{ color: 'var(--success)' }}>
                    + 8 400 F
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* LES 4 PILIERS PRODUIT */}
        <section className="mt-20 md:mt-28">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
              {isEn
                ? 'Built for daily operations, structured like real accounting software.'
                : 'Pensé pour le terrain, structuré comme un vrai logiciel comptable.'}
            </h2>
            <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--text-2)' }}>
              {isEn
                ? 'Every detail solves a real operational problem: zero lost history, server-side calculations and fast one-tap actions.'
                : "Chaque détail répond à un vrai problème opérationnel : zéro perte d'historique, calculs côté serveur et actions rapides en un tap."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pillars.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="nc-card p-6 flex gap-4 items-start">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base">{title}</h3>
                  <p className="text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-2)' }}>
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer
        className="relative z-10 border-t py-6 text-center text-xs"
        style={{ borderColor: 'var(--border)', color: 'var(--text-3)' }}
      >
        {isEn
          ? 'Nero Compta — Financial & digital services management'
          : 'Nero Compta — Gestion financière & services numériques'}
      </footer>
    </div>
  );
};

export default Landing;