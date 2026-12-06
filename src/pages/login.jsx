// ============================================================================
// frontend/src/pages/Login.jsx
// Rôle : Portail d'authentification futuriste de Nero Compta V2.
//        Gère 3 états fluides dans une seule interface sans rechargement :
//          - 'login'    : Connexion classique + Google + Démo
//          - 'register' : Création de compte Email + MDP + Google
//          - 'otp'      : Vérification par code à 6 chiffres (6 cases dédiées)
// ============================================================================

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ShieldCheck,
  Sparkles,
  Play,
  Sun,
  Moon,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Login = () => {
  const { login, register, verifyEmail, resendOtp, loginWithGoogle, loginDemo } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Mode actif : 'login' | 'register' | 'otp'
  const [mode, setMode] = useState('login');

  // Champs de formulaire
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // État OTP (6 cases individuelles) + compte à rebours renvoi (60s)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpRefs = useRef([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Compte à rebours pour le bouton "Renvoyer le code"
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  /**
   * Redirige intelligemment après une connexion réussie :
   * -> /onboarding si le compte n'est pas encore configuré
   * -> /app sinon
   */
  const redirectAfterAuth = (userData) => {
    if (userData && !userData.onboarding_completed && userData.role !== 'DEMO') {
      navigate('/onboarding');
    } else {
      navigate('/app');
    }
  };

  // --- SOUMISSION CONNEXION ---
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfoMsg('');

    try {
      const userData = await login(identifier, password);
      redirectAfterAuth(userData);
    } catch (err) {
      const data = err.response?.data;
      // Si l'utilisateur existe mais n'avait pas fini sa vérification OTP, on bascule sur l'écran OTP
      if (data?.code === 'EMAIL_NOT_VERIFIED' && data?.email) {
        setEmail(data.email);
        setMode('otp');
        setInfoMsg("Votre email n'est pas encore vérifié. Saisissez le code reçu ou demandez-en un nouveau.");
      } else {
        setError(data?.error || "Identifiants incorrects.");
      }
    } finally {
      setLoading(false);
    }
  };

  // --- SOUMISSION INSCRIPTION ---
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const res = await register(email, password);
      setEmail(res.email);
      setMode('otp');
      setResendCooldown(60);
      setInfoMsg(`Code à 6 chiffres envoyé à ${res.email}. Vérifiez aussi vos spams.`);
    } catch (err) {
      setError(err.response?.data?.error || "Erreur lors de la création du compte.");
    } finally {
      setLoading(false);
    }
  };

  // --- SAISIE FLUIDE DES 6 CASES OTP (auto-focus + Ctrl+V) ---
  const handleOtpChange = (index, value) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    // Support du copier-coller direct des 6 chiffres (Ctrl+V)
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      pasted.forEach((d, i) => {
        next[i] = d;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(pasted.length, 5);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = clean[0];
    setOtpDigits(next);

    // Passe automatiquement à la case suivante
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    // Retour arrière : revient à la case précédente si la case actuelle est vide
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  // --- VALIDATION DU CODE OTP ---
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6) {
      setError("Veuillez saisir les 6 chiffres du code.");
      return;
    }

    setLoading(true);
    setError('');
    try {
      const userData = await verifyEmail(email, code);
      redirectAfterAuth(userData);
    } catch (err) {
      setError(err.response?.data?.error || "Code incorrect ou expiré.");
    } finally {
      setLoading(false);
    }
  };

  // --- RENVOI DU CODE OTP ---
  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError('');
    setInfoMsg('');
    try {
      await resendOtp(email);
      setResendCooldown(60);
      setInfoMsg("Nouveau code envoyé dans votre boîte mail.");
    } catch (err) {
      setError(err.response?.data?.error || "Impossible de renvoyer le code.");
    }
  };

  // --- GOOGLE OAUTH ---
  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError('');
    try {
      const userData = await loginWithGoogle(credentialResponse.credential);
      redirectAfterAuth(userData);
    } catch (err) {
      setError(err.response?.data?.error || "Échec de la connexion avec Google.");
    } finally {
      setLoading(false);
    }
  };

  // --- MODE DÉMO PORTFOLIO ---
  const handleDemo = async () => {
    setLoading(true);
    setError('');
    try {
      await loginDemo();
      navigate('/app');
    } catch (err) {
      setError("Impossible d'ouvrir le mode démo.");
    } finally {
      setLoading(false);
    }
  };

  const hasGoogleClientId = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

  return (
    <div className="min-h-screen relative grid grid-cols-1 lg:grid-cols-12">
      <div className="nc-grid-backdrop" aria-hidden="true" />

      {/* ====================================================================
          PANNEAU GAUCHE FUTURISTE (PC uniquement — Vitrine de précision OLED)
         ==================================================================== */}
      <aside className="hidden lg:flex lg:col-span-6 relative overflow-hidden flex-col justify-between p-12 bg-[#090B0A] text-[#F2F5F3] border-r border-[#232A25]">
        {/* Lueur émeraude très maîtrisée en haut à gauche (profondeur futuriste, zéro néon) */}
        <div
          className="pointer-events-none absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #2FDD72 0%, transparent 70%)' }}
        />

        {/* Haut : Retour + Marque */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#8B968F] hover:text-[#F2F5F3] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l'accueil
          </Link>
          <span className="text-[11px] nc-mono px-2.5 py-1 rounded-full border border-[#232A25] text-[#5BE88D] bg-[#101311]">
            v2.0 · SYSTEM READY
          </span>
        </div>

        {/* Centre : Message fort + architecture sécurité */}
        <div className="relative z-10 max-w-lg space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-[#101311] border border-[#232A25] p-2.5 flex items-center justify-center shadow-2xl">
            <img src="/logo-nero.png" alt="Nero Compta" className="w-full h-full object-contain" />
          </div>

          <h1 className="font-display font-extrabold text-4xl leading-[1.08] tracking-tight">
            Votre centre de commande financier{' '}
            <span className="text-[#2FDD72]">nouvelle génération</span>.
          </h1>

          <p className="text-sm leading-relaxed text-[#B6C0B9]">
            Services partagés ou directs, trésorerie MTN MoMo & Orange Money, coffre-fort chiffré
            et alertes automatiques : chaque franc et chaque accès sous contrôle absolu.
          </p>

          {/* Grille Bento compacte de garanties techniques */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-[#101311]/90 border border-[#232A25]">
              <ShieldCheck className="w-4 h-4 text-[#2FDD72] mb-2" />
              <p className="text-xs font-semibold">Coffre-fort AES-256</p>
              <p className="text-[11px] text-[#8B968F] mt-0.5">Secrets chiffrés avant stockage</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#101311]/90 border border-[#232A25]">
              <Sparkles className="w-4 h-4 text-[#2FDD72] mb-2" />
              <p className="text-xs font-semibold">Copilote IA intégré</p>
              <p className="text-[11px] text-[#8B968F] mt-0.5">Briefing & détection d'anomalies</p>
            </div>
          </div>
        </div>

        {/* Bas : Signature sobre */}
        <div className="relative z-10 text-xs text-[#66726A] flex items-center justify-between">
          <span>Nero Compta</span>
          <span className="nc-mono">FCFA · XOF · EUR · USD</span>
        </div>
      </aside>

      {/* ====================================================================
          PANNEAU DROIT : FORMULAIRE INTERACTIF (Login / Register / OTP)
         ==================================================================== */}
      <main className="lg:col-span-6 relative z-10 flex flex-col justify-center items-center px-4 sm:px-8 py-10">
        {/* Barre top mobile & switch thème */}
        <div className="w-full max-w-md flex items-center justify-between mb-6">
          <Link
            to="/"
            className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium"
            style={{ color: 'var(--text-3)' }}
          >
            <ArrowLeft className="w-4 h-4" />
            Accueil
          </Link>
          <div className="ml-auto">
            <button
              type="button"
              onClick={toggleTheme}
              className="nc-btn nc-btn-ghost px-2.5 h-9"
              aria-label="Changer de thème"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="w-full max-w-md nc-card p-6 sm:p-8">
          {/* Switch Connexion / Créer un compte (masqué pendant la saisie OTP) */}
          {mode !== 'otp' && (
            <div
              className="grid grid-cols-2 p-1 rounded-xl mb-6"
              style={{ backgroundColor: 'var(--surface-2)' }}
            >
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setInfoMsg('');
                }}
                className="py-2 rounded-lg text-sm font-semibold transition"
                style={{
                  backgroundColor: mode === 'login' ? 'var(--surface)' : 'transparent',
                  color: mode === 'login' ? 'var(--text)' : 'var(--text-3)',
                  boxShadow: mode === 'login' ? 'var(--shadow)' : 'none',
                }}
              >
                Connexion
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setInfoMsg('');
                }}
                className="py-2 rounded-lg text-sm font-semibold transition"
                style={{
                  backgroundColor: mode === 'register' ? 'var(--surface)' : 'transparent',
                  color: mode === 'register' ? 'var(--text)' : 'var(--text-3)',
                  boxShadow: mode === 'register' ? 'var(--shadow)' : 'none',
                }}
              >
                Créer un compte
              </button>
            </div>
          )}

          {/* Messages d'erreur ou d'information */}
          {error && (
            <div
              className="mb-4 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium border"
              style={{
                backgroundColor: 'var(--danger-soft)',
                color: 'var(--danger)',
                borderColor: 'var(--border)',
              }}
            >
              {error}
            </div>
          )}
          {infoMsg && (
            <div
              className="mb-4 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-text)',
                borderColor: 'var(--border)',
              }}
            >
              {infoMsg}
            </div>
          )}

          {/* ----------------------------------------------------------------
              VUE 1 : CONNEXION
             ---------------------------------------------------------------- */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <h2 className="font-display font-extrabold text-2xl">Bon retour</h2>
                <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>
                  Connectez-vous avec votre email, identifiant ou compte Google.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-2)' }}>
                  Email ou Nom d'utilisateur
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Nero ou vous@email.com"
                  className="nc-input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-2)' }}>
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="nc-input pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-3)' }}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full nc-btn nc-btn-primary h-11">
                <Lock className="w-4 h-4" />
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>
          )}

          {/* ----------------------------------------------------------------
              VUE 2 : INSCRIPTION EMAIL + MOT DE PASSE
             ---------------------------------------------------------------- */}
          {mode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <h2 className="font-display font-extrabold text-2xl">Créer votre espace</h2>
                <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>
                  Nous enverrons un code à 6 chiffres pour vérifier votre vraie boîte mail.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-2)' }}>
                  Adresse email
                </label>
                <input
                  type="email"
                  required
                  placeholder="vous@gmail.com"
                  className="nc-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-2)' }}>
                  Mot de passe (8 caractères min.)
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  className="nc-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-2)' }}>
                  Confirmer le mot de passe
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  className="nc-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <button type="submit" disabled={loading} className="w-full nc-btn nc-btn-primary h-11">
                <Mail className="w-4 h-4" />
                {loading ? 'Envoi du code...' : 'Recevoir mon code par email'}
              </button>
            </form>
          )}

          {/* ----------------------------------------------------------------
              VUE 3 : VALIDATION DU CODE OTP (6 CASES)
             ---------------------------------------------------------------- */}
          {mode === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium mb-3"
                  style={{ color: 'var(--text-3)' }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Modifier l'email
                </button>
                <h2 className="font-display font-extrabold text-2xl">Code de vérification</h2>
                <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>
                  Saisissez le code à 6 chiffres envoyé à{' '}
                  <span className="font-semibold" style={{ color: 'var(--text)' }}>
                    {email}
                  </span>
                </p>
              </div>

              {/* 6 cases OTP en JetBrains Mono */}
              <div className="grid grid-cols-6 gap-2">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (otpRefs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="nc-input nc-mono text-center text-lg font-bold h-12 px-0"
                    aria-label={`Chiffre ${idx + 1}`}
                  />
                ))}
              </div>

              <button type="submit" disabled={loading} className="w-full nc-btn nc-btn-primary h-11">
                {loading ? 'Vérification...' : 'Valider mon adresse email'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center">
                <button
                  type="button"
                  disabled={resendCooldown > 0}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold disabled:opacity-50"
                  style={{ color: 'var(--accent-text)' }}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {resendCooldown > 0
                    ? `Renvoyer un code dans ${resendCooldown}s`
                    : 'Renvoyer un nouveau code'}
                </button>
              </div>
            </form>
          )}

          {/* ----------------------------------------------------------------
              CONNNEXION GOOGLE + MODE DÉMO (affichés sur Login et Register)
             ---------------------------------------------------------------- */}
          {mode !== 'otp' && (
            <>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
                <span className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                  ou continuer avec
                </span>
                <div className="h-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
              </div>

              {/* Bouton officiel Google (affiche le sélecteur de comptes Google du téléphone/PC) */}
              <div className="flex justify-center">
                {hasGoogleClientId ? (
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => setError("Connexion Google annulée ou refusée.")}
                    theme={theme === 'dark' ? 'filled_black' : 'outline'}
                    shape="pill"
                    width="340"
                    text="continue_with"
                  />
                ) : (
                  <div
                    className="w-full text-center text-xs px-3 py-2.5 rounded-xl border"
                    style={{
                      backgroundColor: 'var(--surface-2)',
                      borderColor: 'var(--border)',
                      color: 'var(--text-3)',
                    }}
                  >
                    Ajoutez <code className="nc-mono">VITE_GOOGLE_CLIENT_ID</code> dans{' '}
                    <code className="nc-mono">.env.development</code> pour activer Google.
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <button
                  type="button"
                  onClick={handleDemo}
                  disabled={loading}
                  className="w-full nc-btn nc-btn-secondary h-10 text-xs"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Explorer le Mode Démo Portfolio (sans compte)
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Login;