// ============================================================================
// frontend/src/pages/Settings.jsx (V2.1)
// Rôle : Centre de contrôle des paramètres de Nero Compta (/app/parametres).
//        - Profil, Langue (synchronisée instantanément avec LanguageContext + DB),
//          Devise & Alertes Telegram chiffrées AES-256
//        - Modèles WhatsApp (variables dynamiques)
//        - Export Excel designé (exceljs) + Backup JSON complet
//        - Corbeille globale (restauration 1-clic) + Journal d'activité
// ============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  Sliders,
  MessageSquareText,
  Download,
  Trash2,
  History,
  Send,
  RotateCcw,
  Save,
  FileSpreadsheet,
  FileJson,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { exportNeroWorkbook } from '../utils/exportExcel';
import PageTabs from '../components/common/PageTabs';

const VARIABLES = ['{client}', '{service}', '{email}', '{password}', '{profile}', '{pin}', '{end_date}', '{remaining}'];

const Settings = () => {
  const { user, setUser, isDemo } = useAuth();
  const { lang, setLanguage, t } = useLanguage();
  const { toast } = useToast();

  const isEn = lang === 'en';
  const locale = isEn ? 'en-US' : 'fr-FR';

  const [tab, setTab] = useState('general'); // 'general' | 'templates' | 'exports' | 'trash' | 'audit'

  const [profile, setProfile] = useState({
    currency: user?.currency || 'FCFA',
    language: lang,
    alert_days_before: 3,
    telegram_chat_id: '',
    telegram_bot_token: '',
    has_telegram_token: false,
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [editingTpl, setEditingTpl] = useState(null);
  const [trash, setTrash] = useState({ services: [], accounts: [], clients: [], subscriptions: [], expenses: [] });
  const [logs, setLogs] = useState([]);
  const [exporting, setExporting] = useState(false);

  const loadTabData = useCallback(async () => {
    try {
      if (tab === 'general') {
        const res = await api.get('/settings/profile');
        setProfile((prev) => ({
          ...prev,
          currency: res.data.currency || 'FCFA',
          language: res.data.language || lang,
          alert_days_before: res.data.alert_days_before || 3,
          telegram_chat_id: res.data.telegram_chat_id || '',
          has_telegram_token: Boolean(res.data.has_telegram_token),
          telegram_bot_token: '',
        }));
      } else if (tab === 'templates') {
        const res = await api.get('/settings/templates');
        setTemplates(res.data || []);
      } else if (tab === 'trash') {
        const res = await api.get('/settings/trash');
        setTrash(res.data || { services: [], accounts: [], clients: [], subscriptions: [], expenses: [] });
      } else if (tab === 'audit') {
        const res = await api.get('/settings/activity?limit=60');
        setLogs(res.data || []);
      }
    } catch (err) {
      toast.error(t('common.errorGeneric'));
    }
  }, [tab, lang, t]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  // Sauvegarde du profil + bascule immédiate de la langue partout dans l'app
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (isDemo) return toast.warning(t('common.demoBlocked'));
    setSavingProfile(true);
    try {
      await api.put('/settings/profile', profile);
      setLanguage(profile.language);
      // Synchronise immédiatement la devise et la langue sur TOUTE l'application (Dashboard, Ventes, Inventaire, Finances, Sidebar)
      setUser((prev) =>
        prev
          ? { ...prev, currency: profile.currency, language: profile.language }
          : prev
      );
      toast.success(t('settings.profileSaved'));
      await loadTabData();
    } catch (err) {
      toast.error(err.response?.data?.error || t('common.errorGeneric'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTestTelegram = async () => {
    if (isDemo) return toast.warning(t('common.demoBlocked'));
    setTestingTelegram(true);
    try {
      const res = await api.post('/settings/telegram/test');
      toast.success(res.data.message || t('settings.telegramTestSuccess'));
    } catch (err) {
      toast.error(err.response?.data?.error || t('common.errorGeneric'));
    } finally {
      setTestingTelegram(false);
    }
  };

  const [sendingReport, setSendingReport] = useState(false);

  const handleSendTelegramReport = async () => {
    if (isDemo) return toast.warning(t('common.demoBlocked'));
    setSendingReport(true);
    try {
      const res = await api.post('/settings/telegram/send-now');
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.error || t('common.errorGeneric'));
    } finally {
      setSendingReport(false);
    }
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    if (isDemo) return toast.warning(t('common.demoBlocked'));
    try {
      await api.put(`/settings/templates/${editingTpl.id}`, {
        name: editingTpl.name,
        content: editingTpl.content,
      });
      setEditingTpl(null);
      loadTabData();
      toast.success(isEn ? 'Template saved!' : 'Modèle enregistré !');
    } catch (err) {
      toast.error(t('common.errorGeneric'));
    }
  };

  const handleRestore = async (endpoint, id) => {
    if (isDemo) return toast.warning(t('common.demoBlocked'));
    try {
      await api.post(`/${endpoint}/${id}/restore`);
      loadTabData();
      toast.success(t('settings.restoreSuccess'));
    } catch (err) {
      toast.error(t('common.errorGeneric'));
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      await exportNeroWorkbook({ lang, currency: profile.currency || user?.currency || 'FCFA' });
      toast.success(isEn ? 'Excel report downloaded!' : 'Rapport Excel téléchargé !');
    } catch (err) {
      toast.error(t('common.errorGeneric'));
    } finally {
      setExporting(false);
    }
  };

  const handleExportJson = async () => {
    setExporting(true);
    try {
      const [subsRes, accRes, expRes, cltRes, srvRes] = await Promise.all([
        api.get('/subscriptions'),
        api.get('/accounts'),
        api.get('/expenses'),
        api.get('/clients'),
        api.get('/services'),
      ]);
      const payload = {
        exported_at: new Date().toISOString(),
        services: srvRes.data,
        accounts: accRes.data,
        clients: cltRes.data,
        subscriptions: subsRes.data,
        expenses: expRes.data,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Nero_Compta_Backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(isEn ? 'JSON backup downloaded!' : 'Sauvegarde JSON téléchargée !');
    } catch (err) {
      toast.error(t('common.errorGeneric'));
    } finally {
      setExporting(false);
    }
  };

  const totalTrashCount =
    (trash.services?.length || 0) +
    (trash.accounts?.length || 0) +
    (trash.clients?.length || 0) +
    (trash.subscriptions?.length || 0) +
    (trash.expenses?.length || 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl">{t('settings.title')}</h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
          {t('settings.subtitle')}
        </p>
      </div>

      {/* Onglets */}
      <PageTabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: 'general', label: t('settings.tabProfile'), icon: Sliders },
          { id: 'templates', label: t('settings.tabTemplates'), icon: MessageSquareText },
          { id: 'exports', label: 'Exports & Backup', icon: Download },
          { id: 'trash', label: t('settings.tabTrash'), icon: Trash2 },
          { id: 'audit', label: t('settings.tabActivity'), icon: History },
        ]}
      />

      {/* ONGLET 1 : PROFIL, LANGUE & TELEGRAM */}
      {tab === 'general' && (
        <form onSubmit={handleSaveProfile} className="nc-card p-5 sm:p-6 max-w-2xl space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">{t('settings.language')}</label>
              <select
                className="nc-input"
                value={profile.language}
                onChange={(e) => setProfile({ ...profile, language: e.target.value })}
              >
                <option value="fr">Français (FR)</option>
                <option value="en">English (EN)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t('settings.currency')}</label>
              <select
                className="nc-input"
                value={profile.currency}
                onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
              >
                <option value="FCFA">FCFA (XAF)</option>
                <option value="XOF">CFA Ouest (XOF)</option>
                <option value="EUR">Euro (EUR)</option>
                <option value="USD">Dollar US (USD)</option>
                <option value="CAD">Dollar CA (CAD)</option>
                <option value="GBP">Livre (GBP)</option>
                <option value="MAD">Dirham (MAD)</option>
                <option value="NGN">Naira (NGN)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                {isEn ? 'Alert days before' : 'Jours avant alerte'}
              </label>
              <input
                type="number"
                min="1"
                max="30"
                className="nc-input"
                value={profile.alert_days_before}
                onChange={(e) => setProfile({ ...profile, alert_days_before: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border)' }}>
            <h2 className="font-display font-bold text-sm">{t('settings.tabTelegram')}</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">{t('settings.telegramBotToken')}</label>
              <input
                type="password"
                placeholder={profile.has_telegram_token ? '•••••••••••••••••••• (configuré)' : '123456:ABC-DEF...'}
                className="nc-input nc-mono"
                value={profile.telegram_bot_token}
                onChange={(e) => setProfile({ ...profile, telegram_bot_token: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t('settings.telegramChatId')}</label>
              <input
                type="text"
                className="nc-input nc-mono"
                value={profile.telegram_chat_id}
                onChange={(e) => setProfile({ ...profile, telegram_chat_id: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button type="submit" disabled={savingProfile || isDemo} className="nc-btn nc-btn-primary">
              <Save className="w-4 h-4" />
              {savingProfile ? t('common.saving') : t('settings.saveProfile')}
            </button>
            <button
              type="button"
              disabled={testingTelegram || isDemo}
              onClick={handleTestTelegram}
              className="nc-btn nc-btn-secondary"
            >
              <Send className="w-4 h-4" />
              {testingTelegram ? t('common.loading') : t('settings.telegramTest')}
            </button>
            <button
              type="button"
              disabled={sendingReport || isDemo}
              onClick={handleSendTelegramReport}
              className="nc-btn nc-btn-secondary"
            >
              <Send className="w-4 h-4" />
              {sendingReport
                ? t('common.loading')
                : isEn
                  ? 'Send daily report now'
                  : 'Recevoir le bilan maintenant'}
            </button>
          </div>
        </form>
      )}

      {/* ONGLET 2 : MODÈLES WHATSAPP */}
      {tab === 'templates' && (
        <div className="space-y-4 max-w-3xl">
          <div className="nc-card p-4 text-xs" style={{ color: 'var(--text-3)' }}>
            <p className="font-semibold mb-2" style={{ color: 'var(--text-2)' }}>
              {isEn
                ? 'Variables supported (Direct services automatically omit email/password/profile/PIN):'
                : 'Variables disponibles (les services directs omettent automatiquement email/mdp/profil/PIN) :'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {VARIABLES.map((v) => (
                <code
                  key={v}
                  className="px-2 py-0.5 rounded nc-mono text-[11px]"
                  style={{ backgroundColor: 'var(--surface-2)', color: 'var(--accent-text)' }}
                >
                  {v}
                </code>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {templates.map((tpl) => (
              <div key={tpl.id} className="nc-card p-4 space-y-2">
                {editingTpl?.id === tpl.id ? (
                  <form onSubmit={handleSaveTemplate} className="space-y-3">
                    <input
                      type="text"
                      className="nc-input font-semibold"
                      value={editingTpl.name}
                      onChange={(e) => setEditingTpl({ ...editingTpl, name: e.target.value })}
                    />
                    <textarea
                      rows={5}
                      className="nc-input nc-mono text-xs"
                      value={editingTpl.content}
                      onChange={(e) => setEditingTpl({ ...editingTpl, content: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <button type="submit" className="nc-btn nc-btn-primary text-xs">
                        {t('common.save')}
                      </button>
                      <button type="button" onClick={() => setEditingTpl(null)} className="nc-btn nc-btn-ghost text-xs">
                        {t('common.cancel')}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold text-sm">
                        {tpl.name}{' '}
                        <span className="text-[11px] font-normal" style={{ color: 'var(--text-3)' }}>
                          ({tpl.type})
                        </span>
                      </span>
                      <button
                        type="button"
                        disabled={isDemo}
                        onClick={() => setEditingTpl(tpl)}
                        className="nc-btn nc-btn-secondary h-8 px-2.5 text-xs"
                      >
                        {t('common.edit')}
                      </button>
                    </div>
                    <pre
                      className="text-xs p-3 rounded-xl whitespace-pre-wrap nc-mono"
                      style={{ backgroundColor: 'var(--surface-2)' }}
                    >
                      {tpl.content}
                    </pre>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ONGLET 3 : EXPORTS & BACKUP */}
      {tab === 'exports' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <div className="nc-card p-5 space-y-3 flex flex-col justify-between">
            <div>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
              >
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h2 className="font-display font-extrabold text-base">
                {isEn ? 'Designed Excel Report (.xlsx)' : 'Rapport Excel Designé (.xlsx)'}
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>
                {isEn
                  ? '5 formatted sheets (Summary, Sales, Accounts, Expenses, Clients) with totals, filters & formulas.'
                  : '5 onglets mis en page (Synthèse, Ventes, Comptes, Dépenses, Clients) avec totaux, filtres et formules.'}
              </p>
            </div>
            <button type="button" disabled={exporting} onClick={handleExportExcel} className="nc-btn nc-btn-primary w-full">
              <Download className="w-4 h-4" />
              {exporting ? t('common.loading') : t('finances.exportExcel')}
            </button>
          </div>

          <div className="nc-card p-5 space-y-3 flex flex-col justify-between">
            <div>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ backgroundColor: 'var(--info-soft)', color: 'var(--info)' }}
              >
                <FileJson className="w-5 h-5" />
              </div>
              <h2 className="font-display font-extrabold text-base">
                {isEn ? 'Full JSON Backup' : 'Sauvegarde Complète JSON'}
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>
                {isEn
                  ? 'Raw structured archive of all your services, accounts, clients, sales and expenses.'
                  : 'Archive structurée complète de vos services, comptes, clients, ventes et dépenses.'}
              </p>
            </div>
            <button type="button" disabled={exporting} onClick={handleExportJson} className="nc-btn nc-btn-secondary w-full">
              <Download className="w-4 h-4" />
              {isEn ? 'Download JSON' : 'Télécharger JSON'}
            </button>
          </div>
        </div>
      )}

      {/* ONGLET 4 : CORBEILLE GLOBALE */}
      {tab === 'trash' && (
        <div className="nc-card p-5 max-w-3xl space-y-4">
          {totalTrashCount === 0 ? (
            <p className="text-sm text-center py-8" style={{ color: 'var(--text-3)' }}>
              {t('settings.trashEmpty')}
            </p>
          ) : (
            [
              { key: 'services', endpoint: 'services', label: 'Services', getTitle: (x) => x.name },
              { key: 'accounts', endpoint: 'accounts', label: isEn ? 'Accounts' : 'Comptes', getTitle: (x) => x.label || x.email },
              { key: 'clients', endpoint: 'clients', label: 'Clients', getTitle: (x) => `${x.name} (${x.whatsapp_number})` },
              { key: 'subscriptions', endpoint: 'subscriptions', label: isEn ? 'Sales' : 'Ventes', getTitle: (x) => `${x.client?.name || 'Client'} — ${x.service?.name || 'Service'}` },
              { key: 'expenses', endpoint: 'expenses', label: isEn ? 'Expenses' : 'Dépenses', getTitle: (x) => `${x.category} (${x.amount})` },
            ].map(({ key, endpoint, label, getTitle }) =>
              (trash[key] || []).length > 0 ? (
                <div key={key} className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                    {label} ({trash[key].length})
                  </h3>
                  {trash[key].map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl border flex items-center justify-between gap-2"
                      style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                    >
                      <span className="text-xs sm:text-sm font-medium truncate">{getTitle(item)}</span>
                      <button
                        type="button"
                        disabled={isDemo}
                        onClick={() => handleRestore(endpoint, item.id)}
                        className="nc-btn nc-btn-secondary h-8 px-2.5 text-xs shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {t('common.restore')}
                      </button>
                    </div>
                  ))}
                </div>
              ) : null
            )
          )}
        </div>
      )}

      {/* ONGLET 5 : JOURNAL D'ACTIVITÉ */}
      {tab === 'audit' && (
        <div className="nc-card divide-y max-w-3xl overflow-hidden" style={{ borderColor: 'var(--border)' }}>
          {logs.length === 0 ? (
            <p className="p-8 text-center text-sm" style={{ color: 'var(--text-3)' }}>
              {t('common.none')}
            </p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <span className="font-bold nc-mono" style={{ color: 'var(--accent-text)' }}>
                    {log.entity_type}
                  </span>{' '}
                  <span className="font-semibold">{log.action}</span>
                </div>
                <span className="shrink-0 nc-mono" style={{ color: 'var(--text-3)' }}>
                  {new Date(log.created_at).toLocaleString(locale)}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Settings;