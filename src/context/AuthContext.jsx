// ============================================================================
// frontend/src/context/AuthContext.jsx
// Rôle : Gérer tout le cycle d'authentification SaaS de Nero Compta V2 :
//        - login (email ou username)
//        - register + verifyEmail (OTP 6 chiffres) + resendOtp
//        - loginWithGoogle (ID Token vérifié côté backend)
//        - completeOnboarding (username + langue + devise)
//        - loginDemo (Mode Démo Portfolio lecture seule)
// ============================================================================

import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import AuthTransitionOverlay from '../components/common/AuthTransitionOverlay';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // État de l'animation plein écran lors d'une connexion ou déconnexion
  const [authTransition, setAuthTransition] = useState(null);

  /**
   * Déclenche brièvement l'overlay Nero Compta (~750 ms) pour rendre la
   * connexion et la déconnexion fluides et mémorables.
   */
  const playTransition = (type, message) =>
    new Promise((resolve) => {
      setAuthTransition({ type, message });
      setTimeout(() => {
        setAuthTransition(null);
        resolve();
      }, 750);
    });

  // Vérification automatique de la session existante au chargement (F5)
  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoadingAuth(false);
        return;
      }

      try {
        const res = await api.get('/auth/verify');
        setUser(res.data.user);
      } catch (error) {
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setLoadingAuth(false);
      }
    };

    checkSession();
  }, []);

  /**
   * Helper interne : sauvegarde le token JWT et met à jour l'état utilisateur.
   */
  const persistSession = async (token, userData, message = 'Initialisation du cockpit...') => {
    localStorage.setItem('token', token);
    setUser(userData);
    await playTransition('login', message);
    return userData;
  };

  // 1. Connexion classique (accepte email ou username)
  const login = async (identifier, password) => {
    const res = await api.post('/auth/login', { identifier, password });
    return persistSession(res.data.token, res.data.user);
  };

  // 2. Inscription par email + mot de passe (déclenche l'envoi du code OTP)
  const register = async (email, password) => {
    const res = await api.post('/auth/register', { email, password });
    return res.data;
  };

  // 3. Validation du code OTP à 6 chiffres -> ouvre la session JWT
  const verifyEmail = async (email, code) => {
    const res = await api.post('/auth/verify-email', { email, code });
    return persistSession(res.data.token, res.data.user);
  };

  // 4. Renvoi d'un nouveau code OTP par email
  const resendOtp = async (email) => {
    const res = await api.post('/auth/resend-otp', { email });
    return res.data;
  };

  // 5. Connexion / Inscription 1-clic avec Google
  const loginWithGoogle = async (credential) => {
    const res = await api.post('/auth/google', { credential });
    return persistSession(res.data.token, res.data.user);
  };

  // 6. Finalisation de l'onboarding (choix du username, langue, devise)
  const completeOnboarding = async ({ username, language, currency }) => {
    const res = await api.post('/auth/onboarding', { username, language, currency });
    return persistSession(res.data.token, res.data.user);
  };

  // 7. Connexion 1-clic au compte vitrine Démo Portfolio
  const loginDemo = async () => {
    const res = await api.post('/auth/demo');
    return persistSession(res.data.token, res.data.user);
  };

  // 8. Déconnexion
  const logout = async () => {
    await playTransition('logout', 'Fermeture sécurisée...');
    localStorage.removeItem('token');
    setUser(null);
  };

  const isDemo = user?.role === 'DEMO';
  // True si l'utilisateur est inscrit mais n'a pas encore choisi son username / sa langue
  const needsOnboarding = Boolean(user && !user.onboarding_completed && !isDemo);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loadingAuth,
        isDemo,
        needsOnboarding,
        login,
        register,
        verifyEmail,
        resendOtp,
        loginWithGoogle,
        completeOnboarding,
        loginDemo,
        logout,
      }}
    >
      <AuthTransitionOverlay transition={authTransition} />
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);