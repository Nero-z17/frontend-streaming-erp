// ============================================================================
// frontend/src/pages/Dashboard.jsx (V2.1)
// Rôle : Tableau de bord financier et opérationnel de Nero Compta (/app).
//        - Bento KPIs exacts (Bénéfice net, Cash encaissé, Sorties, Impayés)
//        - Briefing IA du jour connecté à GET /api/ai/briefing?lang=...
//        - Graphique ComposedChart (Barres Cash/Sorties + Courbe Bénéfice Net)
//        - Graphique Donut (Répartition des encaissements par canal)
//        - Urgences 7 jours, Rentabilité par service & par compte (<ServiceLogo />)
// ============================================================================

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowDownRight,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  ArrowUpRight,
  CalendarClock,
  Server,
  Layers,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import ServiceLogo from '../components/common/ServiceLogo';

// Palette stricte issue des tokens designer (aucun violet / néon générique)
const CHANNEL_COLORS = {
  MTN_MOMO: 'var(--chart-3)',
  ORANGE_MONEY: 'var(--chart-5)',
  CASH: 'var(--chart-1)',
  CARD: 'var(--chart-2)',
  OTHER: 'var(--chart-4)',
};

/**
 * Supprime les symboles Markdown résiduels (** ou ### ou `) du briefing IA.
 */
function cleanAiText(text = '') {
  return String(text)
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/`/g, '')
    .trim();
}

/**
 * Formate un libellé de mois "2026-12" -> "Déc 26" ou "Dec 26".
 */
function formatMonthLabel(monthKey, locale) {
  if (!monthKey || !monthKey.includes('-')) return monthKey;
  const [year, month] = monthKey.split('-');
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString(locale, { month: 'short', year: '2-digit' });
}

/**
 * Formate un grand montant de manière compacte pour l'axe Y ("150k").
 */
function formatAxisAmount(val) {
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1_000) return `${Math.round(val / 1_000)}k`;
  return String(val);
}

const Dashboard = () => {
  const { user } = useAuth();
  const { privacyMode } = useTheme();
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const isEn = lang === 'en';
  const locale = isEn ? 'en-US' : 'fr-FR';
  const currency = user?.currency || 'FCFA';
  const blurClass = privacyMode ? 'nc-secret-blur' : '';

  const [period, setPeriod] = useState('month'); // 'month' | 'global'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // État du Briefing IA du jour
  const [briefing, setBriefing] = useState(null);
  const [briefingLoading, setBriefingLoading] = useState(false);

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      const query = period === 'global' ? '?period=global' : '';
      const res = await api.get(`/dashboard/overview${query}`);
      setData(res.data);
    } catch (err) {
      console.error('Erreur chargement dashboard :', err);
      toast.error(t('common.errorGeneric'));
    } finally {
      setLoading(false);
    }
  }, [period, t]);

  const fetchBriefing = useCallback(
    async (forceRefresh = false) => {
      try {
        setBriefingLoading(true);
        const params = new URLSearchParams({ lang });
        if (forceRefresh) params.set('refresh', 'true');
        const res = await api.get(`/ai/briefing?${params.toString()}`);
        setBriefing(res.data);
      } catch (err) {
        // On ne bloque pas le dashboard si le briefing IA échoue (ex: quota ou clé absente)
        setBriefing(null);
      } finally {
        setBriefingLoading(false);
      }
    },
    [lang]
  );

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    fetchBriefing(false);
  }, [fetchBriefing]);

  const kpis = data?.kpis || {};
  const evolution = useMemo(() => {
    const raw = data?.evolution || [];
    return raw.slice(-6).map((row) => ({
      ...row,
      label: formatMonthLabel(row.month, locale),
    }));
  }, [data, locale]);

  // Données du Donut par canal de paiement
  const channelData = useMemo(() => {
    const raw = data?.cash_by_method || {};
    const labels = {
      MTN_MOMO: 'MTN MoMo',
      ORANGE_MONEY: 'Orange Money',
      CASH: isEn ? 'Cash' : 'Espèces',
      CARD: isEn ? 'Card' : 'Carte',
      OTHER: isEn ? 'Other' : 'Autre',
    };
    return Object.entries(raw)
      .filter(([, amount]) => amount > 0)
      .map(([key, value]) => ({
        key,
        name: labels[key] || key,
        value,
        color: CHANNEL_COLORS[key] || 'var(--chart-4)',
      }))
      .sort((a, b) => b.value - a.value);
  }, [data, isEn]);

  const totalChannelsCash = useMemo(
    () => channelData.reduce((sum, c) => sum + c.value, 0),
    [channelData]
  );

  const netProfitPositive = (kpis.net_profit || 0) >= 0;

  return (
    <div className="space-y-6">
      {/* ====================================================================
          EN-TÊTE + SÉLECTEUR DE PÉRIODE
         ==================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl">{t('dashboard.title')}</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
            {t('dashboard.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div
            className="inline-flex p-1 rounded-xl border"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <button
              type="button"
              onClick={() => setPeriod('month')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition"
              style={{
                backgroundColor: period === 'month' ? 'var(--accent-soft)' : 'transparent',
                color: period === 'month' ? 'var(--accent-text)' : 'var(--text-2)',
              }}
            >
              {t('dashboard.currentMonth')}
            </button>
            <button
              type="button"
              onClick={() => setPeriod('global')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition"
              style={{
                backgroundColor: period === 'global' ? 'var(--accent-soft)' : 'transparent',
                color: period === 'global' ? 'var(--accent-text)' : 'var(--text-2)',
              }}
            >
              {t('dashboard.globalView')}
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================================
          1. BENTO KPIs FINANCIERS (4 CARTES)
         ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Bénéfice Net */}
        <div
          className="nc-card p-5 flex flex-col justify-between"
          style={{
            borderLeft: `4px solid ${netProfitPositive ? 'var(--accent)' : 'var(--danger)'}`,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              {t('dashboard.netProfit')}
            </span>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: netProfitPositive ? 'var(--accent-soft)' : 'var(--danger-soft)',
                color: netProfitPositive ? 'var(--accent-text)' : 'var(--danger)',
              }}
            >
              {netProfitPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            </div>
          </div>
          <div className="mt-3">
            <p
              className={`text-2xl font-display font-extrabold nc-num ${blurClass}`}
              style={{ color: netProfitPositive ? 'var(--accent-text)' : 'var(--danger)' }}
            >
              {loading ? '—' : `${(kpis.net_profit || 0).toLocaleString(locale)} ${currency}`}
            </p>
            <p className="text-[11px] mt-1" style={{ color: 'var(--text-3)' }}>
              {kpis.active_subscriptions_count || 0} {t('dashboard.activeSubs').toLowerCase()} •{' '}
              {kpis.renewal_rate || 0}% {isEn ? 'renewals' : 'renouvelés'}
            </p>
          </div>
        </div>

        {/* Cash encaissé */}
        <div className="nc-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              {t('dashboard.cashCollected')}
            </span>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
            >
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className={`text-2xl font-display font-extrabold nc-num ${blurClass}`}>
              {loading ? '—' : `${(kpis.cash_collected || 0).toLocaleString(locale)} ${currency}`}
            </p>
            <p className={`text-[11px] mt-1 nc-num ${blurClass}`} style={{ color: 'var(--text-3)' }}>
              {isEn ? 'Billed' : 'Facturé'}: {(kpis.billed_revenue || 0).toLocaleString(locale)} {currency}
            </p>
          </div>
        </div>

        {/* Sorties totales */}
        <div className="nc-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              {t('dashboard.totalExpenses')}
            </span>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
            >
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className={`text-2xl font-display font-extrabold nc-num ${blurClass}`}>
              {loading ? '—' : `${(kpis.total_expenses || 0).toLocaleString(locale)} ${currency}`}
            </p>
            <p className={`text-[11px] mt-1 nc-num truncate ${blurClass}`} style={{ color: 'var(--text-3)' }}>
              {t('dashboard.accountsCost')}: {(kpis.provider_costs || 0).toLocaleString(locale)} •{' '}
              {t('dashboard.operatingExpenses')}: {(kpis.operating_expenses || 0).toLocaleString(locale)}
            </p>
          </div>
        </div>

        {/* À encaisser (lien direct vers Ventes > À encaisser) */}
        <Link
          to="/app/ventes?tab=unpaid"
          className="nc-card p-5 flex flex-col justify-between transition hover:border-[var(--warning)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              {t('dashboard.toCollect')}
            </span>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'var(--warning-soft)', color: 'var(--warning)' }}
            >
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p
              className={`text-2xl font-display font-extrabold nc-num ${blurClass}`}
              style={{ color: (kpis.unpaid_total || 0) > 0 ? 'var(--warning)' : 'var(--text)' }}
            >
              {loading ? '—' : `${(kpis.unpaid_total || 0).toLocaleString(locale)} ${currency}`}
            </p>
            <p className="text-[11px] mt-1 inline-flex items-center gap-1" style={{ color: 'var(--warning)' }}>
              <span>{t('sales.unpaidCount', { count: kpis.unpaid_count || 0 })}</span>
              <ArrowUpRight className="w-3 h-3" />
            </p>
          </div>
        </Link>
      </div>

      {/* ====================================================================
          2. BRIEFING IA DU JOUR (Connecté à lang + bouton Actualiser)
         ==================================================================== */}
      <div className="nc-card p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
            >
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-sm sm:text-base">{t('dashboard.briefingTitle')}</h2>
            </div>
          </div>
          <button
            type="button"
            disabled={briefingLoading}
            onClick={() => fetchBriefing(true)}
            className="nc-btn nc-btn-ghost h-8 px-2.5 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${briefingLoading ? 'animate-spin' : ''}`} />
            <span>{t('dashboard.refreshBriefing')}</span>
          </button>
        </div>

        {briefingLoading ? (
          <p className="text-xs" style={{ color: 'var(--text-3)' }}>
            {t('dashboard.briefingLoading')}
          </p>
        ) : briefing?.briefing?.summary_markdown || briefing?.content ? (
          <div
            className={`text-xs sm:text-sm leading-relaxed whitespace-pre-wrap p-3.5 rounded-xl border ${blurClass}`}
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text-2)' }}
          >
            {cleanAiText(briefing?.briefing?.summary_markdown || briefing?.content)}
          </div>
        ) : (
          <p className="text-xs" style={{ color: 'var(--text-3)' }}>
            {t('dashboard.briefingEmpty')}
          </p>
        )}
      </div>

      {/* ====================================================================
          3. GRAPHIQUES : FLUX FINANCIERS (2/3) + DONUT CANAUX (1/3)
         ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* ComposedChart : Cash encaissé + Sorties + Courbe Bénéfice Net */}
        <div className="nc-card p-5 lg:col-span-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display font-extrabold text-base">{t('dashboard.evolutionTitle')}</h2>
            <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--text-3)' }}>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--chart-1)' }} />
                {t('dashboard.cashLabel')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--chart-5)' }} />
                {t('dashboard.outflowsLabel')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 rounded-full" style={{ backgroundColor: 'var(--chart-2)' }} />
                {t('dashboard.profitLabel')}
              </span>
            </div>
          </div>

          <div className={`h-64 w-full ${blurClass}`}>
            {evolution.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-3)' }}>
                {t('common.none')}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={evolution} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={formatAxisAmount}
                    tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--surface-raised)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: 'var(--text)',
                    }}
                    formatter={(val, name) => [`${Number(val).toLocaleString(locale)} ${currency}`, name]}
                  />
                  <Bar
                    dataKey="cash_collected"
                    name={t('dashboard.cashLabel')}
                    fill="var(--chart-1)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                  />
                  <Bar
                    dataKey="total_expenses"
                    name={t('dashboard.outflowsLabel')}
                    fill="var(--chart-5)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                  />
                  <Line
                    type="monotone"
                    dataKey="net_profit"
                    name={t('dashboard.profitLabel')}
                    stroke="var(--chart-2)"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: 'var(--chart-2)' }}
                    activeDot={{ r: 5 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Donut : Encaissements par canal */}
        <div className="nc-card p-5 flex flex-col">
          <h2 className="font-display font-extrabold text-base mb-4">{t('dashboard.channelsTitle')}</h2>

          {channelData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs" style={{ color: 'var(--text-3)' }}>
              {t('common.none')}
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-4">
              <div className={`h-44 w-full ${blurClass}`}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={channelData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {channelData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface-raised)',
                        border: '1px solid var(--border)',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                      formatter={(val) => `${Number(val).toLocaleString(locale)} ${currency}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2">
                {channelData.map((c) => {
                  const pct = totalChannelsCash > 0 ? Math.round((c.value / totalChannelsCash) * 100) : 0;
                  return (
                    <div key={c.key} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                        <span className="truncate font-medium">{c.name}</span>
                      </span>
                      <span className={`nc-num font-semibold shrink-0 ${blurClass}`}>
                        {c.value.toLocaleString(locale)} {currency}{' '}
                        <span style={{ color: 'var(--text-3)' }}>({pct}%)</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ====================================================================
          4. ACTIONS PRIORITAIRES (7 JOURS) + RENTABILITÉ SERVICES & COMPTES
         ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Actions prioritaires */}
        <div className="nc-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-sm sm:text-base flex items-center gap-2">
              <CalendarClock className="w-4 h-4" style={{ color: 'var(--warning)' }} />
              {t('dashboard.urgentActions')}
            </h2>
          </div>

          {(data?.expiring_soon?.length || 0) === 0 && (data?.accounts_to_renew?.length || 0) === 0 ? (
            <p className="text-xs py-6 text-center" style={{ color: 'var(--text-3)' }}>
              {t('dashboard.noUrgentActions')}
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {(data?.accounts_to_renew || []).map((acc) => (
                <Link
                  key={`acc-${acc.id}`}
                  to="/app/inventaire"
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs transition hover:border-[var(--warning)]"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ServiceLogo name={acc.service?.name} size="sm" />
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{acc.label || acc.email}</p>
                      <p className="text-[11px]" style={{ color: 'var(--warning)' }}>
                        {t('dashboard.expiringAccountBadge')} •{' '}
                        {new Date(acc.next_renewal_date).toLocaleDateString(locale)}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-3)' }} />
                </Link>
              ))}

              {(data?.expiring_soon || []).map((sub) => (
                <Link
                  key={`sub-${sub.id}`}
                  to="/app/ventes"
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs transition hover:border-[var(--accent)]"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ServiceLogo name={sub.service?.name} size="sm" />
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{sub.client?.name}</p>
                      <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>
                        {sub.service?.name} • {new Date(sub.end_date).toLocaleDateString(locale)}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-3)' }} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Rentabilité par service */}
        <div className="nc-card p-5 space-y-3">
          <h2 className="font-display font-extrabold text-sm sm:text-base flex items-center gap-2">
            <Layers className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
            {t('dashboard.profitByService')}
          </h2>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {(data?.by_service || []).map((srv) => {
              const positive = srv.profit >= 0;
              return (
                <div
                  key={srv.service_id}
                  className="p-3 rounded-xl border flex items-center justify-between gap-2"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ServiceLogo name={srv.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{srv.name}</p>
                      <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>
                        {srv.active_subscriptions} {isEn ? 'active' : 'actif(s)'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-xs font-bold nc-num ${blurClass}`}
                      style={{ color: positive ? 'var(--success)' : 'var(--danger)' }}
                    >
                      {positive ? '+' : ''}
                      {srv.profit.toLocaleString(locale)} {currency}
                    </p>
                    <p className={`text-[10px] nc-num ${blurClass}`} style={{ color: 'var(--text-3)' }}>
                      {srv.revenue.toLocaleString(locale)} / -{srv.cost.toLocaleString(locale)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rentabilité par compte fournisseur (déficitaires en premier) */}
        <div className="nc-card p-5 space-y-3">
          <h2 className="font-display font-extrabold text-sm sm:text-base flex items-center gap-2">
            <Server className="w-4 h-4" style={{ color: 'var(--info)' }} />
            {t('dashboard.profitByAccount')}
          </h2>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {(data?.by_account || []).map((acc) => {
              const positive = acc.profit >= 0;
              return (
                <div
                  key={acc.account_id}
                  className="p-3 rounded-xl border flex items-center justify-between gap-2"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ServiceLogo name={acc.service_name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{acc.label}</p>
                      <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>
                        {acc.active_subscriptions}
                        {acc.total_capacity ? `/${acc.total_capacity}` : ''} {isEn ? 'screens' : 'écrans'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-xs font-bold nc-num ${blurClass}`}
                      style={{ color: positive ? 'var(--success)' : 'var(--danger)' }}
                    >
                      {positive ? '+' : ''}
                      {acc.profit.toLocaleString(locale)} {currency}
                    </p>
                    <p className={`text-[10px] nc-num ${blurClass}`} style={{ color: 'var(--text-3)' }}>
                      {acc.revenue.toLocaleString(locale)} / -{acc.cost.toLocaleString(locale)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;