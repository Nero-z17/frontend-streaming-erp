// ============================================================================
// frontend/src/pages/Welcome.jsx
// Rôle : Présentation interactive et animée (/welcome) de Nero Compta V2.
//        - 5 slides scénarisées avec de vrais aperçus UI animés (KPIs, Ventes
//          WhatsApp, Coffre-fort AES-256 interactif, Assistante Nira, Excel +
//          Telegram)
//        - Navigation clavier (Flèches gauche/droite, Entrée), auto-play doux
//          avec pause au survol, 100 % bilingue FR/EN.
// ============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Send,
  TrendingUp,
  FileSpreadsheet,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  Bell,
  MessageCircle,
  ArrowUpRight,
  Pause,
  Play,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import ServiceLogo from '../components/common/ServiceLogo';

const AUTOPLAY_MS = 7500;

const Welcome = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { lang, setLanguage } = useLanguage();

  const isEn = lang === 'en';
  const currency = user?.currency || 'FCFA';
  const firstName = user?.username || (isEn ? 'there' : 'à vous');

  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  // État interactif utilisé dans la slide 3 (Coffre-fort AES-256)
  const [demoSecretOpen, setDemoSecretOpen] = useState(false);

  const slides = [
    {
      id: 'finance',
      tag: isEn ? 'EXACT ACCOUNTING' : 'COMPTABILITÉ EXACTE',
      title: isEn
        ? 'Your real net profit, down to the last franc.'
        : 'Votre vrai bénéfice net, au franc près.',
      subtitle: isEn
        ? 'Every client payment, provider renewal, direct bundle cost, and fixed expense is calculated automatically in real time.'
        : 'Chaque encaissement client, renouvellement fournisseur, coût direct et dépense fixe est consolidé automatiquement en temps réel.',
      bullets: isEn
        ? [
            'Live split by payment channel (MTN MoMo, Orange Money, Cash)',
            'Automatic detection of unprofitable provider accounts',
            'Instant Privacy Mode to blur amounts in public',
          ]
        : [
            'Ventilation automatique par canal (MTN MoMo, Orange Money, Espèces)',
            'Détection immédiate des comptes fournisseurs déficitaires',
            'Mode Discret 1-clic pour flouter vos montants en public',
          ],
    },
    {
      id: 'sales',
      tag: isEn ? 'SALES & WHATSAPP' : 'VENTES & WHATSAPP',
      title: isEn
        ? 'Deliver credentials & follow up in one click.'
        : 'Envoyez les accès et relancez en 1 clic.',
      subtitle: isEn
        ? 'Subscriptions are cleanly grouped by client. Share credentials or unpaid reminders via WhatsApp using your own custom templates.'
        : 'Vos abonnements sont regroupés par client. Envoyez les identifiants ou relancez un impayé sur WhatsApp avec vos propres modèles.',
      bullets: isEn
        ? [
            'Smart messages tailored for Accounts (PIN/profile) vs Direct bundles',
            '1-click client migration to another active screen',
            'Dedicated "To collect" view so zero unpaid balance slips through',
          ]
        : [
            'Messages adaptés automatiquement : Comptes avec PIN vs Services directs',
            'Migration individuelle d’un client vers un autre écran en 1 clic',
            'Onglet « À encaisser » dédié pour ne plus oublier aucun impayé',
          ],
    },
    {
      id: 'vault',
      tag: isEn ? 'AES-256 VAULT' : 'COFFRE-FORT AES-256',
      title: isEn
        ? 'Your provider accounts, encrypted and monitored.'
        : 'Vos comptes fournisseurs, chiffrés et sous contrôle.',
      subtitle: isEn
        ? 'Passwords and payment cards are encrypted server-side with AES-256-GCM. Unpaid accounts stay locked until activated.'
        : 'Mots de passe et cartes bancaires sont chiffrés côté serveur en AES-256-GCM. Un compte non payé reste verrouillé jusqu’à son activation.',
      bullets: isEn
        ? [
            'Screen overload alerts & instant screen-to-screen Swap',
            '1-click renewal or batch renewal for all due accounts',
            'Universal Trash Bin: restore any deleted item safely',
          ]
        : [
            'Suivi de charge par écran et Swap express en cas de blocage',
            'Renouvellement 1-clic ou groupé pour tous les comptes à échéance',
            'Corbeille universelle : restaurez n’importe quel élément supprimé',
          ],
    },
    {
      id: 'nira',
      tag: isEn ? 'MEET NIRA AI' : 'ASSISTANTE IA NIRA',
      title: isEn
        ? 'Nira analyzes your live numbers, never your secrets.'
        : 'Nira analyse vos chiffres réels, jamais vos secrets.',
      subtitle: isEn
        ? 'Ask Nira who to follow up with today, which accounts lose money, or how to use any feature — in French or English.'
        : 'Demandez à Nira qui relancer aujourd’hui, quels comptes perdent de l’argent ou où trouver une option — en français comme en anglais.',
      bullets: isEn
        ? [
            '100% grounded on exact SQL metrics from your database',
            'Zero passwords or encrypted vault data ever leave your server',
            'Clickable navigation shortcuts directly inside every answer',
          ]
        : [
            '100 % basée sur vos chiffres exacts calculés en base de données',
            'Aucun mot de passe ni secret chiffré n’est jamais transmis à l’IA',
            'Liens cliquables directs vers les bons écrans dans chaque réponse',
          ],
    },
    {
      id: 'automation',
      tag: isEn ? 'REPORTS & ALERTS' : 'EXPORTS & ALERTES',
      title: isEn
        ? 'Boardroom Excel reports & daily Telegram alerts.'
        : 'Rapports Excel designés & alertes Telegram.',
      subtitle: isEn
        ? 'Export a formatted 5-sheet Excel workbook with live formulas anytime, and get your daily priority summary straight on Telegram.'
        : 'Exportez un classeur Excel 5 onglets mis en page avec formules à tout moment, et recevez votre bilan d’urgences directement sur Telegram.',
      bullets: isEn
        ? [
            '5 formatted Excel tabs: Summary, Sales, Accounts, Expenses, Clients',
            'Instant or scheduled daily Telegram briefings for expirations & unpaid dues',
            'Ready to scale with your business from day one',
          ]
        : [
            '5 onglets Excel formatés : Synthèse, Ventes, Comptes, Dépenses, Clients',
            'Bilan Telegram instantané ou automatique chaque matin à 8h',
            'Conçu pour grandir avec votre activité dès le premier jour',
          ],
    },
  ];

  const total = slides.length;
  const current = slides[step];

  const goNext = useCallback(() => {
    if (step < total - 1) setStep((s) => s + 1);
    else navigate('/app');
  }, [step, total, navigate]);

  const goPrev = useCallback(() => {
    if (step > 0) setStep((s) => s - 1);
  }, [step]);

  // Auto-play doux (mis en pause si l'utilisateur survole ou clique)
  useEffect(() => {
    if (paused || step === total - 1) return undefined;
    const timer = setTimeout(() => setStep((s) => Math.min(total - 1, s + 1)), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [step, paused, total]);

  // Navigation au clavier (Flèches + Entrée)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'Enter' && step === total - 1) navigate('/app');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev, step, total, navigate]);

  /**
   * Rend la scène visuelle animée correspondant à la slide active.
   */
  const renderVisualScene = () => {
    // SLIDE 1 : Cockpit financier animé
    if (step === 0) {
      const bars = [
        { label: 'Jul', inH: 58, outH: 32 },
        { label: 'Aug', inH: 72, outH: 38 },
        { label: 'Sep', inH: 66, outH: 35 },
        { label: 'Oct', inH: 84, outH: 41 },
        { label: 'Nov', inH: 92, outH: 44 },
        { label: 'Dec', inH: 100, outH: 40 },
      ];
      return (
        <div key="vis-0" className="nc-welcome-enter space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div
              className="p-4 rounded-2xl border"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                borderLeft: '4px solid var(--accent)',
              }}
            >
              <p className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-3)' }}>
                {isEn ? 'Net Profit' : 'Bénéfice Net'}
              </p>
              <p className="text-xl sm:text-2xl font-display font-extrabold nc-num mt-1" style={{ color: 'var(--accent-text)' }}>
                +418 500 <span className="text-xs">{currency}</span>
              </p>
              <span
                className="inline-flex items-center gap-1 text-[10px] font-semibold mt-1.5 px-2 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
              >
                <TrendingUp className="w-3 h-3" /> +24.8%
              </span>
            </div>

            <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
              <p className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-3)' }}>
                {isEn ? 'Cash Collected' : 'Cash Encaissé'}
              </p>
              <p className="text-xl sm:text-2xl font-display font-extrabold nc-num mt-1">
                625 000 <span className="text-xs">{currency}</span>
              </p>
              <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-3)' }}>
                MTN MoMo · Orange Money
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold">{isEn ? 'Monthly Cash Flow' : 'Flux financiers mensuels'}</span>
              <div className="flex items-center gap-3 text-[10px]" style={{ color: 'var(--text-3)' }}>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: 'var(--chart-1)' }} />
                  {isEn ? 'Cash in' : 'Entrées'}
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: 'var(--chart-5)' }} />
                  {isEn ? 'Outflows' : 'Sorties'}
                </span>
              </div>
            </div>
            <div className="h-36 flex items-end justify-between gap-2.5 pt-2">
              {bars.map((b, i) => (
                <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-1 h-28">
                    <div
                      className="w-3 sm:w-4 rounded-t-md nc-welcome-bar"
                      style={{
                        height: `${b.inH}%`,
                        backgroundColor: 'var(--chart-1)',
                        animationDelay: `${i * 70}ms`,
                      }}
                    />
                    <div
                      className="w-3 sm:w-4 rounded-t-md nc-welcome-bar"
                      style={{
                        height: `${b.outH}%`,
                        backgroundColor: 'var(--chart-5)',
                        animationDelay: `${i * 70 + 80}ms`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] nc-mono" style={{ color: 'var(--text-3)' }}>
                    {b.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // SLIDE 2 : Ventes regroupées & WhatsApp 1-clic
    if (step === 1) {
      const demoRows = [
        {
          client: 'Kevin M.',
          service: 'Netflix',
          meta: isEn ? 'Profile 2 • PIN 4820' : 'Profil 2 • PIN 4820',
          badge: isEn ? 'Access sent' : 'Accès envoyés',
          badgeBg: 'var(--accent-soft)',
          badgeColor: 'var(--accent-text)',
        },
        {
          client: 'Sarah N.',
          service: 'Spotify',
          meta: isEn ? 'Ends in 2 days' : 'Expire dans 2 jours',
          badge: isEn ? 'Remind' : 'Relancer',
          badgeBg: 'var(--warning-soft)',
          badgeColor: 'var(--warning)',
        },
        {
          client: 'Junior T.',
          service: 'Orange',
          meta: isEn ? 'Direct bundle • Activated' : 'Service direct • Activé',
          badge: isEn ? 'Paid' : 'Payé',
          badgeBg: 'var(--success-soft)',
          badgeColor: 'var(--success)',
        },
      ];
      return (
        <div key="vis-1" className="nc-welcome-enter space-y-3">
          {demoRows.map((row, i) => (
            <div
              key={row.client}
              className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 nc-welcome-toast"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                animationDelay: `${i * 110}ms`,
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <ServiceLogo name={row.service} size="md" />
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm truncate">
                    {row.client} <span className="font-normal text-xs" style={{ color: 'var(--text-3)' }}>· {row.service}</span>
                  </p>
                  <p className="text-[11px] nc-mono truncate" style={{ color: 'var(--text-3)' }}>
                    {row.meta}
                  </p>
                </div>
              </div>
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0"
                style={{ backgroundColor: row.badgeBg, color: row.badgeColor }}
              >
                {i === 0 ? <Send className="w-3 h-3" /> : i === 1 ? <MessageCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                {row.badge}
              </span>
            </div>
          ))}
        </div>
      );
    }

    // SLIDE 3 : Coffre-fort AES-256 interactif (cliquable en direct !)
    if (step === 2) {
      return (
        <div key="vis-2" className="nc-welcome-enter space-y-3">
          <div className="p-5 rounded-2xl border space-y-4" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ServiceLogo name="Netflix" size="lg" />
                <div>
                  <p className="font-display font-extrabold text-sm">Netflix Premium #04</p>
                  <p className="text-[11px] nc-mono" style={{ color: 'var(--text-3)' }}>
                    stream.pro04@nero.app
                  </p>
                </div>
              </div>
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold"
                style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
              >
                <ShieldCheck className="w-3.5 h-3.5" /> AES-256
              </span>
            </div>

            <div
              className="p-3.5 rounded-xl border flex items-center justify-between gap-3"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
            >
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider font-semibold flex items-center gap-1" style={{ color: 'var(--text-3)' }}>
                  <Lock className="w-3 h-3" /> {isEn ? 'Vault password (click to test)' : 'Mot de passe chiffré (cliquez pour tester)'}
                </p>
                <p className="text-sm nc-mono font-bold mt-1">
                  {demoSecretOpen ? 'Nero#Stream2026!' : '••••••••••••••••'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDemoSecretOpen((v) => !v)}
                className="nc-btn nc-btn-secondary h-8 px-2.5 text-xs shrink-0"
              >
                {demoSecretOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{demoSecretOpen ? (isEn ? 'Hide' : 'Masquer') : (isEn ? 'Reveal' : 'Voir')}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: 'var(--text-3)' }}>{isEn ? 'Screens occupancy' : 'Occupation des écrans'}</span>
                <span className="font-bold nc-num">4 / 5</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-3)' }}>
                <div className="h-full rounded-full transition-all duration-700" style={{ width: '80%', backgroundColor: 'var(--accent)' }} />
              </div>
            </div>
          </div>
        </div>
      );
    }

    // SLIDE 4 : Assistante IA Nira
    if (step === 3) {
      return (
        <div key="vis-3" className="nc-welcome-enter p-5 rounded-2xl border space-y-3" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
              >
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="font-display font-extrabold text-sm leading-none">Nira</p>
                <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                  {isEn ? 'Live metrics • Zero secrets shared' : 'Chiffres temps réel • Zéro secret'}
                </p>
              </div>
            </div>
            <span className="text-[10px] nc-mono px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}>
              LIVE
            </span>
          </div>

          <div
            className="ml-auto max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs font-medium"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            {isEn ? 'Who should I follow up with today?' : "Qui dois-je relancer en priorité aujourd'hui ?"}
          </div>

          <div
            className="mr-auto max-w-[92%] rounded-2xl px-3.5 py-3 text-xs leading-relaxed border space-y-2 nc-welcome-toast"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
          >
            <p>
              {isEn
                ? `You have 2 unpaid balances totaling 15 000 ${currency} (Sarah N. and Marc D.) and 1 Netflix account due in 3 days.`
                : `Vous avez 2 impayés pour un total de 15 000 ${currency} (Sarah N. et Marc D.) et 1 compte Netflix à renouveler dans 3 jours.`}
            </p>
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
            >
              /app/ventes?tab=unpaid <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      );
    }

    // SLIDE 5 : Export Excel designé + Notification Telegram
    return (
      <div key="vis-4" className="nc-welcome-enter space-y-3">
        <div className="p-4 rounded-2xl border space-y-3" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
              >
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <p className="font-display font-bold text-xs sm:text-sm">Nero_Compta_Rapport.xlsx</p>
                <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>
                  {isEn ? '5 formatted tabs • Live =SUM() formulas' : '5 onglets mis en page • Formules =SUM()'}
                </p>
              </div>
            </div>
            <span className="text-[10px] nc-mono px-2 py-0.5 rounded-md font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
              XLSX
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(isEn
              ? ['Summary', 'Sales', 'Accounts', 'Expenses', 'Clients']
              : ['Synthèse', 'Ventes', 'Comptes', 'Dépenses', 'Clients']
            ).map((sheet, idx) => (
              <span
                key={sheet}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border"
                style={{
                  backgroundColor: idx === 0 ? 'var(--accent-soft)' : 'var(--surface-2)',
                  borderColor: idx === 0 ? 'var(--accent)' : 'var(--border)',
                  color: idx === 0 ? 'var(--accent-text)' : 'var(--text-2)',
                }}
              >
                {sheet}
              </span>
            ))}
          </div>
        </div>

        <div
          className="p-4 rounded-2xl border flex items-start gap-3 nc-welcome-toast"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            borderLeft: '4px solid var(--info)',
          }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--info-soft)', color: 'var(--info)' }}
          >
            <Bell className="w-4 h-4" />
          </div>
          <div className="text-xs space-y-1">
            <p className="font-display font-bold">
              Telegram · {isEn ? 'Daily 08:00 Alert' : 'Alerte quotidienne 08:00'}
            </p>
            <p style={{ color: 'var(--text-2)' }}>
              {isEn
                ? `2 subscriptions expiring soon · 15 000 ${currency} to collect · 1 provider renewal.`
                : `2 abonnements expirent bientôt · 15 000 ${currency} à encaisser · 1 compte à renouveler.`}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen relative flex flex-col justify-between px-4 sm:px-8 py-6">
      {/* Fond quadrillé signature Nero Compta */}
      <div className="nc-grid-backdrop" aria-hidden="true" />

      {/* ====================================================================
          BARRE SUPÉRIEURE : Logo + Progression + Switch FR/EN + Passer
         ==================================================================== */}
      <header className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#090B0A] border border-[#232A25] p-1.5 flex items-center justify-center">
            <img src="/logo-nero.png" alt="Nero Compta" className="w-full h-full object-contain" />
          </div>
          <span className="font-display font-extrabold text-base tracking-tight">
            Nero <span style={{ color: 'var(--accent-text)' }}>Compta</span>
          </span>
        </div>

        {/* Indicateur de progression segmenté (desktop) */}
        <div className="hidden md:flex items-center gap-2 flex-1 max-w-xs">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Slide ${idx + 1}`}
              className="h-1.5 flex-1 rounded-full transition-all duration-300"
              style={{
                backgroundColor: idx <= step ? 'var(--accent)' : 'var(--border-strong)',
                opacity: idx === step ? 1 : idx < step ? 0.55 : 0.4,
              }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguage(lang === 'fr' ? 'en' : 'fr')}
            className="nc-btn nc-btn-ghost h-9 px-2.5 text-xs nc-mono font-bold"
          >
            {lang.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={() => navigate('/app')}
            className="nc-btn nc-btn-ghost h-9 px-3 text-xs font-semibold"
          >
            {isEn ? 'Skip tour' : 'Passer'}
          </button>
        </div>
      </header>

      {/* ====================================================================
          SCÈNE PRINCIPALE DU CARROUSEL (2 colonnes équilibrées)
         ==================================================================== */}
      <main
        className="relative z-10 w-full max-w-5xl mx-auto my-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="nc-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Colonne gauche : Message & valeur métier */}
          <div key={`txt-${step}`} className="lg:col-span-6 space-y-5 nc-welcome-enter">
            <div className="flex items-center gap-2.5">
              <span
                className="text-[11px] nc-mono font-bold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
              >
                0{step + 1} / 0{total}
              </span>
              <span className="text-[11px] nc-mono uppercase tracking-wider font-semibold" style={{ color: 'var(--text-3)' }}>
                {current.tag}
              </span>
            </div>

            <div className="space-y-3">
              {step === 0 && (
                <p className="text-xs font-semibold" style={{ color: 'var(--accent-text)' }}>
                  {isEn ? `Welcome, ${firstName}` : `Bienvenue, ${firstName}`}
                </p>
              )}
              <h1 className="font-display font-extrabold text-2xl sm:text-4xl leading-[1.12]">
                {current.title}
              </h1>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-2)' }}>
                {current.subtitle}
              </p>
            </div>

            <ul className="space-y-2.5 pt-1">
              {current.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-xs sm:text-sm" style={{ color: 'var(--text-2)' }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-text)' }} />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Colonne droite : Aperçu produit animé */}
          <div
            className="lg:col-span-6 p-4 sm:p-5 rounded-2xl border"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
          >
            {renderVisualScene()}
          </div>
        </div>
      </main>

      {/* ====================================================================
          BARRE DE CONTRÔLES INFÉRIEURE
         ==================================================================== */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={step === 0}
            onClick={goPrev}
            className="nc-btn nc-btn-secondary h-10 px-3.5 text-xs sm:text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{isEn ? 'Previous' : 'Précédent'}</span>
          </button>

          {step < total - 1 && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              title={paused ? 'Play' : 'Pause'}
              className="nc-btn nc-btn-ghost h-10 px-2.5 text-xs"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Points de pagination mobile */}
        <div className="flex md:hidden items-center gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(idx)}
              className="h-2 rounded-full transition-all"
              style={{
                width: idx === step ? '20px' : '8px',
                backgroundColor: idx === step ? 'var(--accent)' : 'var(--border-strong)',
              }}
            />
          ))}
        </div>

        <button type="button" onClick={goNext} className="nc-btn nc-btn-primary h-10 px-5 text-xs sm:text-sm">
          <span>
            {step === total - 1
              ? isEn
                ? 'Open my Dashboard'
                : 'Accéder à mon Tableau de bord'
              : isEn
                ? 'Next'
                : 'Suivant'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
};

export default Welcome;