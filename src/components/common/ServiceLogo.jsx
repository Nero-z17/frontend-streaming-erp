// ============================================================================
// frontend/src/components/common/ServiceLogo.jsx
// Rôle : Catalogue complet (25 services) de logos locaux / SVG embarqués.
//        - Zéro requête CDN externe -> zéro erreur 404 console
//        - Détection automatique par nom ou alias (ex: "gpt" -> ChatGPT)
//        - Porte aussi `defaultType` ('ACCOUNT_BASED' ou 'DIRECT') pour
//          pré-remplir intelligemment la modale de création de service.
// ============================================================================

import React, { useState } from 'react';
import logoNetflix from '../../assets/netflix.webp';
import logoPrime from '../../assets/prime.avif';
import logoCrunchyroll from '../../assets/crunchyrool.png';

const svgDataUri = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

export const PRESET_SERVICE_LOGOS = [
  // --- Streaming Vidéo ---
  { key: 'netflix', label: 'Netflix', url: logoNetflix, color: '#E50914', defaultType: 'ACCOUNT_BASED' },
  { key: 'prime', label: 'Prime Video', url: logoPrime, color: '#00A8E1', defaultType: 'ACCOUNT_BASED' },
  { key: 'crunchyroll', label: 'Crunchyroll', url: logoCrunchyroll, color: '#F47521', defaultType: 'ACCOUNT_BASED' },
  {
    key: 'disney',
    label: 'Disney+',
    color: '#113CCF',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0B2265"/><path d="M14 27c8-11 28-11 36 0" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/><text x="32" y="45" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="18" fill="#FFFFFF">D+</text></svg>`
    ),
  },
  {
    key: 'canal',
    label: 'Canal+',
    color: '#16201A',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#101311"/><text x="32" y="40" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="22" fill="#FFFFFF">C+</text></svg>`
    ),
  },
  {
    key: 'youtube',
    label: 'YouTube',
    color: '#FF0000',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="6" y="14" width="52" height="36" rx="11" fill="#FF0000"/><polygon points="27,23 27,41 43,32" fill="#FFFFFF"/></svg>`
    ),
  },
  {
    key: 'appletv',
    aliases: ['apple tv', 'tv+'],
    label: 'Apple TV+',
    color: '#1C1F1D',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#161A17"/><text x="32" y="39" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="18" fill="#FFFFFF">tv+</text></svg>`
    ),
  },
  {
    key: 'iptv',
    label: 'IPTV',
    color: '#2F6BD6',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1E3A8A"/><text x="32" y="39" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="17" fill="#FFFFFF">IPTV</text></svg>`
    ),
  },

  // --- Musique ---
  {
    key: 'spotify',
    label: 'Spotify',
    color: '#1DB954',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#1DB954"/><path d="M18 25c10-3 21-2 29 3M20 33c8-2 17-2 24 2M22 41c6-2 13-1 19 2" fill="none" stroke="#0B120E" stroke-width="4.2" stroke-linecap="round"/></svg>`
    ),
  },
  {
    key: 'applemusic',
    aliases: ['apple music'],
    label: 'Apple Music',
    color: '#FA243C',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#FA243C"/><path d="M26 43V21l20-4v22" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22" cy="44" r="5" fill="#FFFFFF"/><circle cx="42" cy="40" r="5" fill="#FFFFFF"/></svg>`
    ),
  },
  {
    key: 'deezer',
    label: 'Deezer',
    color: '#A238FF',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#191922"/><rect x="13" y="38" width="8" height="10" rx="2" fill="#FF9F1C"/><rect x="24" y="30" width="8" height="18" rx="2" fill="#EF476F"/><rect x="35" y="22" width="8" height="26" rx="2" fill="#06D6A0"/><rect x="46" y="16" width="6" height="32" rx="2" fill="#118AB2"/></svg>`
    ),
  },

  // --- IA & Création ---
  {
    key: 'chatgpt',
    aliases: ['chat gpt', 'openai', 'gpt'],
    label: 'ChatGPT',
    color: '#10A37F',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#10A37F"/><circle cx="32" cy="32" r="14" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-dasharray="10 6"/><circle cx="32" cy="32" r="5" fill="#FFFFFF"/></svg>`
    ),
  },
  {
    key: 'gemini',
    label: 'Gemini',
    color: '#2F6BD6',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1A73E8"/><path d="M32 12 C34 25 39 30 52 32 C39 34 34 39 32 52 C30 39 25 34 12 32 C25 30 30 25 32 12 Z" fill="#FFFFFF"/></svg>`
    ),
  },
  {
    key: 'claude',
    label: 'Claude',
    color: '#D97757',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#D97757"/><text x="32" y="42" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="28" fill="#FFFFFF">C</text></svg>`
    ),
  },
  {
    key: 'canva',
    label: 'Canva',
    color: '#00C4CC',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#00C4CC"/><text x="32" y="41" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-style="italic" font-size="25" fill="#FFFFFF">C</text></svg>`
    ),
  },
  {
    key: 'capcut',
    label: 'CapCut',
    color: '#111111',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#111111"/><path d="M18 22l28 20M46 22L18 42" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/></svg>`
    ),
  },
  {
    key: 'microsoft',
    aliases: ['office', '365'],
    label: 'Microsoft 365',
    color: '#0078D4',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1F2937"/><rect x="15" y="15" width="15" height="15" fill="#F25022"/><rect x="34" y="15" width="15" height="15" fill="#7FBA00"/><rect x="15" y="34" width="15" height="15" fill="#00A4EF"/><rect x="34" y="34" width="15" height="15" fill="#FFB900"/></svg>`
    ),
  },
  {
    key: 'adobe',
    label: 'Adobe',
    color: '#FF0000',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#EB1000"/><text x="32" y="42" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="26" fill="#FFFFFF">A</text></svg>`
    ),
  },

  // --- VPN & Sécurité ---
  {
    key: 'nordvpn',
    aliases: ['nord vpn', 'nord'],
    label: 'NordVPN',
    color: '#4687FF',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#2563EB"/><path d="M14 44l12-20 6 10 6-14 12 24z" fill="#FFFFFF"/></svg>`
    ),
  },
  {
    key: 'protonvpn',
    aliases: ['proton vpn', 'proton'],
    label: 'Proton VPN',
    color: '#6D4AFF',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#1D1B38"/><polygon points="16,18 48,18 32,48" fill="#22C55E"/><polygon points="22,22 42,22 32,40" fill="#FFFFFF"/></svg>`
    ),
  },

  // --- Réseaux & Éducation ---
  {
    key: 'linkedin',
    label: 'LinkedIn',
    color: '#0A66C2',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0A66C2"/><text x="32" y="43" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="26" fill="#FFFFFF">in</text></svg>`
    ),
  },
  {
    key: 'duolingo',
    label: 'Duolingo',
    color: '#58CC02',
    defaultType: 'ACCOUNT_BASED',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#58CC02"/><circle cx="24" cy="30" r="7" fill="#FFFFFF"/><circle cx="40" cy="30" r="7" fill="#FFFFFF"/><circle cx="24" cy="30" r="3.5" fill="#111111"/><circle cx="40" cy="30" r="3.5" fill="#111111"/><polygon points="28,39 36,39 32,46" fill="#FFB020"/></svg>`
    ),
  },
  {
    key: 'snapchat',
    aliases: ['snap'],
    label: 'Snapchat+',
    color: '#F5C400',
    defaultType: 'DIRECT',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#FFFC00"/><text x="32" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="22" fill="#111111">S+</text></svg>`
    ),
  },

  // --- Opérateurs & Forfaits Directs ---
  {
    key: 'mtn',
    label: 'MTN',
    color: '#FFCC00',
    defaultType: 'DIRECT',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#FFCC00"/><ellipse cx="32" cy="32" rx="22" ry="13" fill="none" stroke="#0B120E" stroke-width="3"/><text x="32" y="37" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="14" fill="#0B120E">MTN</text></svg>`
    ),
  },
  {
    key: 'orange',
    label: 'Orange',
    color: '#FF7900',
    defaultType: 'DIRECT',
    url: svgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#FF7900"/><rect x="12" y="42" width="40" height="8" rx="2" fill="#FFFFFF"/></svg>`
    ),
  },
];

/**
 * Détecte automatiquement le logo d'un service à partir de son icon_url
 * ou de son nom / alias. Ignore les anciennes URLs cdn.simpleicons.org cassées.
 */
export function resolveServiceLogo(name = '', iconUrl = null) {
  if (iconUrl && !String(iconUrl).includes('cdn.simpleicons.org')) {
    return iconUrl;
  }
  const lower = String(name).toLowerCase();
  const match = PRESET_SERVICE_LOGOS.find((p) => {
    if (lower.includes(p.key)) return true;
    if (p.aliases && p.aliases.some((alias) => lower.includes(alias))) return true;
    return false;
  });
  return match ? match.url : null;
}

const ServiceLogo = ({ name = '', iconUrl = null, size = 'md' }) => {
  const [imgError, setImgError] = useState(false);
  const src = resolveServiceLogo(name, iconUrl);

  const sizeClass =
    size === 'sm' ? 'w-6 h-6 rounded-md p-0.5 text-[10px]' :
    size === 'lg' ? 'w-11 h-11 rounded-xl p-1.5 text-sm' :
    'w-8 h-8 rounded-lg p-1 text-xs';

  return (
    <span
      className={`${sizeClass} inline-flex items-center justify-center shrink-0 border overflow-hidden font-display font-extrabold`}
      style={{
        backgroundColor: 'var(--surface-2)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
    >
      {src && !imgError ? (
        <img
          src={src}
          alt={name}
          onError={() => setImgError(true)}
          className="w-full h-full object-contain"
        />
      ) : (
        <span>{(name || '?').slice(0, 2).toUpperCase()}</span>
      )}
    </span>
  );
};

export default ServiceLogo;