// ============================================================================
// frontend/src/utils/exportExcel.js
// Rôle : Générer un classeur Excel (.xlsx) professionnel aux couleurs de
//        Nero Compta (en-têtes émeraude #0C8C45, bandeau titre #0B120E,
//        zébrage discret, formats monétaires, filtres auto, lignes figées
//        et vraies formules Excel =SUM(...)).
// ============================================================================

import ExcelJS from 'exceljs';
import api from '../services/api';

// Palette stricte Nero Compta (format ARGB pour ExcelJS)
const COLORS = {
  DARK_HEADER: 'FF0B120E',
  EMERALD: 'FF0C8C45',
  EMERALD_SOFT: 'FFE7F5ED',
  ZEBRA: 'FFF6F7F5',
  BORDER: 'FFDFE3DD',
  WHITE: 'FFFFFFFF',
  TEXT: 'FF0B120E',
  MUTED: 'FF5A655E',
  SUCCESS: 'FF0F7F5C',
  WARNING: 'FFA25B00',
  DANGER: 'FFC42B2B',
};

/**
 * Applique le bandeau titre Nero Compta + en-têtes de colonnes émeraude
 * et retourne l'index de la première ligne de données.
 */
function setupSheetHeader(sheet, title, subtitle, columns) {
  sheet.columns = columns.map((c) => ({ key: c.key, width: c.width || 18 }));

  // Ligne 1 : Titre principal
  sheet.mergeCells(1, 1, 1, columns.length);
  const titleCell = sheet.getCell(1, 1);
  titleCell.value = title;
  titleCell.font = { name: 'Calibri', size: 14, bold: true, color: { argb: COLORS.WHITE } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.DARK_HEADER } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(1).height = 30;

  // Ligne 2 : Sous-titre (date d'export + devise)
  sheet.mergeCells(2, 1, 2, columns.length);
  const subCell = sheet.getCell(2, 1);
  subCell.value = subtitle;
  subCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: COLORS.MUTED } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.EMERALD_SOFT } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(2).height = 20;

  // Ligne 3 : Espace respirant
  sheet.getRow(3).height = 8;

  // Ligne 4 : En-têtes de colonnes émeraude
  const headerRow = sheet.getRow(4);
  headerRow.height = 24;
  columns.forEach((col, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = col.header;
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: COLORS.WHITE } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.EMERALD } };
    cell.alignment = { vertical: 'middle', horizontal: col.align || 'left' };
    cell.border = {
      bottom: { style: 'medium', color: { argb: COLORS.DARK_HEADER } },
    };
  });

  // Fige les 4 premières lignes + active le filtre automatique sur les colonnes
  sheet.views = [{ state: 'frozen', ySplit: 4 }];
  sheet.autoFilter = {
    from: { row: 4, column: 1 },
    to: { row: 4, column: columns.length },
  };
}

/**
 * Stylise proprement les lignes de données (zébrage + bordures + format monétaire).
 */
function styleDataRows(sheet, startRow, endRow, columns, currency) {
  const moneyFmt = `#,##0 "${currency}"`;
  for (let r = startRow; r <= endRow; r++) {
    const row = sheet.getRow(r);
    row.height = 20;
    const isEven = (r - startRow) % 2 === 1;

    columns.forEach((col, idx) => {
      const cell = row.getCell(idx + 1);
      cell.font = { name: 'Calibri', size: 10, color: { argb: COLORS.TEXT } };
      if (isEven) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.ZEBRA } };
      }
      cell.alignment = { vertical: 'middle', horizontal: col.align || 'left' };
      cell.border = {
        bottom: { style: 'thin', color: { argb: COLORS.BORDER } },
      };
      if (col.isMoney) {
        cell.numFmt = moneyFmt;
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      }
      if (col.isStatus) {
        const val = String(cell.value || '').toUpperCase();
        if (val === 'ACTIVE' || val === 'PAID') {
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: COLORS.SUCCESS } };
        } else if (val === 'PARTIAL' || val === 'PAUSED') {
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: COLORS.WARNING } };
        } else if (val === 'EXPIRED' || val === 'PENDING' || val === 'CANCELLED') {
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: COLORS.DANGER } };
        }
      }
    });
  }
}

/**
 * Ajoute une ligne de TOTAL en bas du tableau avec vraies formules =SUM(...).
 */
function addTotalRow(sheet, startRow, endRow, columns, currency, label = 'TOTAL') {
  if (endRow < startRow) return;
  const totalRowIdx = endRow + 1;
  const row = sheet.getRow(totalRowIdx);
  row.height = 24;
  const moneyFmt = `#,##0 "${currency}"`;

  columns.forEach((col, idx) => {
    const cell = row.getCell(idx + 1);
    const colLetter = sheet.getColumn(idx + 1).letter;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.EMERALD_SOFT } };
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: COLORS.DARK_HEADER } };
    cell.border = {
      top: { style: 'medium', color: { argb: COLORS.EMERALD } },
      bottom: { style: 'double', color: { argb: COLORS.DARK_HEADER } },
    };

    if (idx === 0) {
      cell.value = label;
    } else if (col.sum) {
      cell.value = { formula: `SUM(${colLetter}${startRow}:${colLetter}${endRow})` };
      cell.numFmt = moneyFmt;
      cell.alignment = { vertical: 'middle', horizontal: 'right' };
    }
  });
}

/**
 * Point d'entrée principal : télécharge un classeur Excel 5 onglets proprement designé.
 */
export async function exportNeroWorkbook({ lang = 'fr', currency = 'FCFA' } = {}) {
  const isEn = lang === 'en';
  const locale = isEn ? 'en-US' : 'fr-FR';
  const exportDate = new Date().toLocaleDateString(locale);
  const subtitle = isEn
    ? `Exported on ${exportDate} — Currency: ${currency}`
    : `Exporté le ${exportDate} — Devise : ${currency}`;

  // Récupération parallèle des données fraîches
  const [overviewRes, subsRes, accRes, expRes, cltRes] = await Promise.all([
    api.get('/dashboard/overview?period=global'),
    api.get('/subscriptions'),
    api.get('/accounts'),
    api.get('/expenses'),
    api.get('/clients'),
  ]);

  const overview = overviewRes.data || {};
  const kpis = overview.kpis || {};
  const subs = subsRes.data || [];
  const accounts = accRes.data || [];
  const expenses = expRes.data || [];
  const clients = cltRes.data || [];

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Nero Compta';
  wb.created = new Date();

  // ==========================================================================
  // ONGLET 1 : SYNTHÈSE FINANCIÈRE
  // ==========================================================================
  const summarySheet = wb.addWorksheet(isEn ? 'Summary' : 'Synthèse');
  const summaryCols = [
    { key: 'metric', header: isEn ? 'Indicator' : 'Indicateur', width: 34 },
    { key: 'value', header: isEn ? 'Amount / Value' : 'Montant / Valeur', width: 24, align: 'right', isMoney: true },
  ];
  setupSheetHeader(
    summarySheet,
    isEn ? 'NERO COMPTA — FINANCIAL SUMMARY' : 'NERO COMPTA — SYNTHÈSE FINANCIÈRE',
    subtitle,
    summaryCols
  );

  const summaryRows = [
    { metric: isEn ? 'Cash collected (All time)' : 'Cash encaissé (Global)', value: kpis.cash_collected || 0 },
    { metric: isEn ? 'Provider account costs' : 'Coûts comptes fournisseurs', value: kpis.provider_costs || 0 },
    { metric: isEn ? 'Direct service unit costs' : 'Coûts directs (sans compte)', value: kpis.direct_costs || 0 },
    { metric: isEn ? 'Fixed operating expenses' : 'Dépenses fixes & annexes', value: kpis.operating_expenses || 0 },
    { metric: isEn ? 'Total outflows' : 'Sorties totales', value: kpis.total_expenses || 0 },
    { metric: isEn ? 'NET PROFIT' : 'BÉNÉFICE NET', value: kpis.net_profit || 0 },
    { metric: isEn ? 'Unpaid balance to collect' : 'Créances à encaisser (impayés)', value: kpis.unpaid_total || 0 },
  ];
  summaryRows.forEach((r) => summarySheet.addRow(r));
  styleDataRows(summarySheet, 5, 4 + summaryRows.length, summaryCols, currency);

  // Mise en valeur de la ligne BÉNÉFICE NET (ligne 10)
  const profitRow = summarySheet.getRow(10);
  profitRow.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.EMERALD_SOFT } };
    cell.font = {
      name: 'Calibri',
      size: 11,
      bold: true,
      color: { argb: (kpis.net_profit || 0) >= 0 ? COLORS.SUCCESS : COLORS.DANGER },
    };
  });

  // ==========================================================================
  // ONGLET 2 : VENTES & ABONNEMENTS
  // ==========================================================================
  const salesSheet = wb.addWorksheet(isEn ? 'Sales' : 'Ventes');
  const salesCols = [
    { key: 'client', header: 'Client', width: 22 },
    { key: 'phone', header: 'WhatsApp', width: 17 },
    { key: 'service', header: 'Service', width: 18 },
    { key: 'account', header: isEn ? 'Account / Profile' : 'Compte / Écran', width: 28 },
    { key: 'status', header: isEn ? 'Status' : 'Statut', width: 12, align: 'center', isStatus: true },
    { key: 'start', header: isEn ? 'Start' : 'Début', width: 13, align: 'center' },
    { key: 'end', header: isEn ? 'End' : 'Fin', width: 13, align: 'center' },
    { key: 'price', header: isEn ? 'Price' : 'Prix vendu', width: 16, isMoney: true, sum: true },
    { key: 'paid', header: isEn ? 'Paid' : 'Encaissé', width: 16, isMoney: true, sum: true },
    { key: 'due', header: isEn ? 'Balance Due' : 'Reste à payer', width: 16, isMoney: true, sum: true },
    { key: 'payStatus', header: isEn ? 'Payment' : 'Paiement', width: 13, align: 'center', isStatus: true },
  ];
  setupSheetHeader(
    salesSheet,
    isEn ? 'NERO COMPTA — SALES & SUBSCRIPTIONS' : 'NERO COMPTA — VENTES & ABONNEMENTS',
    subtitle,
    salesCols
  );
  subs.forEach((s) => {
    salesSheet.addRow({
      client: s.client?.name || '-',
      phone: s.client?.whatsapp_number || '-',
      service: s.service?.name || '-',
      account: s.profile ? `${s.profile.account?.label || s.profile.account?.email} (${s.profile.name})` : 'Direct',
      status: s.status,
      start: new Date(s.start_date).toLocaleDateString(locale),
      end: new Date(s.end_date).toLocaleDateString(locale),
      price: s.agreed_price || 0,
      paid: s.amount_paid || 0,
      due: Math.max(0, (s.agreed_price || 0) - (s.amount_paid || 0)),
      payStatus: s.payment_status,
    });
  });
  styleDataRows(salesSheet, 5, 4 + subs.length, salesCols, currency);
  addTotalRow(salesSheet, 5, 4 + subs.length, salesCols, currency);

  // ==========================================================================
  // ONGLET 3 : COMPTES FOURNISSEURS
  // ==========================================================================
  const accSheet = wb.addWorksheet(isEn ? 'Accounts' : 'Comptes');
  const accCols = [
    { key: 'service', header: 'Service', width: 18 },
    { key: 'label', header: isEn ? 'Label' : 'Libellé', width: 22 },
    { key: 'email', header: 'Email', width: 28 },
    { key: 'status', header: isEn ? 'Status' : 'Statut', width: 12, align: 'center', isStatus: true },
    { key: 'cost', header: isEn ? 'Monthly Cost' : 'Coût mensuel', width: 16, isMoney: true, sum: true },
    { key: 'renewal', header: isEn ? 'Next Renewal' : 'Prochain renouv.', width: 18, align: 'center' },
  ];
  setupSheetHeader(
    accSheet,
    isEn ? 'NERO COMPTA — PROVIDER ACCOUNTS' : 'NERO COMPTA — COMPTES FOURNISSEURS',
    subtitle,
    accCols
  );
  accounts.forEach((a) => {
    accSheet.addRow({
      service: a.service?.name || '-',
      label: a.label || '-',
      email: a.email,
      status: a.status,
      cost: a.default_cost || 0,
      renewal: a.next_renewal_date ? new Date(a.next_renewal_date).toLocaleDateString(locale) : '-',
    });
  });
  styleDataRows(accSheet, 5, 4 + accounts.length, accCols, currency);
  addTotalRow(accSheet, 5, 4 + accounts.length, accCols, currency);

  // ==========================================================================
  // ONGLET 4 : DÉPENSES FIXES & ANNEXES
  // ==========================================================================
  const expSheet = wb.addWorksheet(isEn ? 'Expenses' : 'Dépenses');
  const expCols = [
    { key: 'date', header: 'Date', width: 14, align: 'center' },
    { key: 'category', header: isEn ? 'Category' : 'Catégorie', width: 24 },
    { key: 'description', header: 'Description', width: 38 },
    { key: 'amount', header: isEn ? 'Amount' : 'Montant', width: 18, isMoney: true, sum: true },
  ];
  setupSheetHeader(
    expSheet,
    isEn ? 'NERO COMPTA — OPERATING EXPENSES' : 'NERO COMPTA — DÉPENSES FIXES & ANNEXES',
    subtitle,
    expCols
  );
  expenses.forEach((e) => {
    expSheet.addRow({
      date: new Date(e.date).toLocaleDateString(locale),
      category: e.category,
      description: e.description || '-',
      amount: e.amount || 0,
    });
  });
  styleDataRows(expSheet, 5, 4 + expenses.length, expCols, currency);
  addTotalRow(expSheet, 5, 4 + expenses.length, expCols, currency);

  // ==========================================================================
  // ONGLET 5 : ANNUAIRE CLIENTS
  // ==========================================================================
  const cltSheet = wb.addWorksheet('Clients');
  const cltCols = [
    { key: 'name', header: isEn ? 'Client Name' : 'Nom du client', width: 26 },
    { key: 'phone', header: 'WhatsApp', width: 18 },
    { key: 'note', header: 'Notes', width: 38 },
  ];
  setupSheetHeader(
    cltSheet,
    isEn ? 'NERO COMPTA — CLIENT DIRECTORY' : 'NERO COMPTA — ANNUAIRE CLIENTS',
    subtitle,
    cltCols
  );
  clients.forEach((c) => {
    cltSheet.addRow({
      name: c.name,
      phone: c.whatsapp_number,
      note: c.note || '-',
    });
  });
  styleDataRows(cltSheet, 5, 4 + clients.length, cltCols, currency);

  // Génération du fichier binaire et déclenchement du téléchargement navigateur
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const isoDate = new Date().toISOString().split('T')[0];
  link.href = url;
  link.download = `Nero_Compta_Rapport_${isoDate}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}