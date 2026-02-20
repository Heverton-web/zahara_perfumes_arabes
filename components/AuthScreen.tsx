
import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';

interface AuthScreenProps {
  onLogin: () => void;
  showDemoAccess?: boolean;
}

const ADMIN_EMAILS = ['kr741963@gmail.com', 'hevertoneduardoperes@gmail.com', 'admin@zahara.com'];

// Pre-defined demo accounts for quick access
const DEMO_USERS = [
  { label: '👑 Admin Demo', email: 'admin@zahara.com', password: 'password123', name: 'Admin Zahara', role: 'admin' },
  { label: '👤 Cliente Demo', email: 'cliente@zahara.com', password: 'password123', name: 'Cliente Visitante', role: 'user' }
];

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, showDemoAccess = true }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const createProfile = async (userId: string, userEmail: string, userName: string) => {
    try {
      // Strictly assign admin role only to specific emails
      const normalizedEmail = userEmail.toLowerCase().trim();
      const role = ADMIN_EMAILS.includes(normalizedEmail) ? 'admin' : 'user';

      await supabase.from('profiles').upsert({
        id: userId,
        name: userName,
        email: userEmail,
        role: role,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=c5a028&color=fff`,
        created_at: new Date().toISOString()
      });
    } catch (err) {
      // Profile creation is secondary, don't block main flow but log warning
      console.warn("Profile sync warning:", err);
    }
  };

  const getFriendlyErrorMessage = (msg: string) => {
    if (!msg) return 'Ocorreu um erro desconhecido.';
    const lowerMsg = msg.toLowerCase();
    
    // Rate limit error
    if (lowerMsg.includes('security purposes') || lowerMsg.includes('seconds')) {
       const seconds = msg.match(/(\d+)\s*seconds?/)?.[1];
       return seconds 
         ? `Muitas tentativas. Aguarde ${seconds} segundos antes de tentar novamente.` 
         : 'Muitas tentativas. Aguarde alguns instantes antes de tentar novamente.';
    }
    
    // Email not confirmed
    if (lowerMsg.includes('email not confirmed') || lowerMsg.includes('not confirmed')) {
       return 'E-mail não confirmado. Verifique sua caixa de entrada (e Spam) para ativar a conta.';
    }
    
    // Invalid credentials
    if (lowerMsg.includes('invalid login') || lowerMsg.includes('invalid_grant')) {
       return 'E-mail ou senha incorretos.';
    }
    
    // User exists
    if (lowerMsg.includes('already registered')) {
       return 'Este e-mail já está cadastrado. Tente fazer login.';
    }

    // Password requirements
    if (lowerMsg.includes('password') && lowerMsg.includes('characters')) {
       return 'A senha deve ter pelo menos 6 caracteres.';
    }

    // Network/Fetch errors
    if (lowerMsg.includes('failed to fetch') || lowerMsg.includes('network')) {
        return 'Erro de conexão. Verifique sua internet.';
    }

    // Fallback: show the actual error message to help debugging if it's not a standard one
    return `Erro: ${msg}`;
  };

  const executeAuth = async (emailInput: string, passwordInput: string, nameInput: string, isSignUp: boolean) => {
    setIsLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isSignUp) {
        // Sign Up
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: emailInput,
          password: passwordInput,
          options: {
            data: {
              name: nameInput,
            },
          },
        });
        
        if (signUpError) throw signUpError;

        if (data.session && data.user) {
          // Logged in immediately. Create profile then proceed.
          await createProfile(data.user.id, emailInput, nameInput);
          onLogin();
        } else if (data.user) {
          // User created but no session (email confirmation required usually). 
          // Try to sign in immediately to check specific error or force session if possible.
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email: emailInput,
            password: passwordInput,
          });

          if (signInError) {
             const lowerErr = signInError.message.toLowerCase();
             // Suppress email confirmation error during SIGN UP flow only -> show success message
             if (lowerErr.includes('email not confirmed') || lowerErr.includes('not confirmed')) {
               setMessage('Cadastro realizado! Verifique seu e-mail para confirmar a conta antes de logar.');
               setIsRegistering(false); // Switch to login mode
               setEmail(''); 
               setPassword('');
             } else {
               throw signInError;
             }
          } else {
             // Signed in successfully
             await createProfile(data.user.id, emailInput, nameInput);
             onLogin();
          }
        }
        
      } else {
        // Sign In
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: emailInput,
          password: passwordInput,
        });

        if (signInError) {
            // SPECIAL HANDLING FOR DEMO ACCOUNTS & ADMIN
            // If a demo user tries to log in but fails (account doesn't exist),
            // automatically attempt to create the account to provide access immediately.
            const isDemoAccount = DEMO_USERS.some(u => u.email === emailInput);
            const isInvalidCreds = signInError.message.includes('Invalid login') || signInError.message.includes('invalid_grant');
            
            if (isDemoAccount && isInvalidCreds) {
                console.log(`Demo account ${emailInput} not found. Attempting auto-provisioning...`);
                
                const demoUser = DEMO_USERS.find(u => u.email === emailInput);
                const demoName = demoUser?.name || nameInput || 'Demo User';

                const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
                    email: emailInput,
                    password: passwordInput,
                    options: { data: { name: demoName } }
                });

                // If signup resulted in a session, we are in!
                if (signUpData.session) {
                    await createProfile(signUpData.session.user.id, emailInput, demoName);
                    onLogin();
                    return;
                }
                // If signup failed, we just fall through to throw the original login error.
            }

            throw signInError;
        }
        onLogin();
      }

    } catch (err: any) {
      const rawMsg = err.message || '';
      const lowerMsg = rawMsg.toLowerCase();
      
      const isOperationalError = 
        lowerMsg.includes('email not confirmed') || 
        lowerMsg.includes('invalid login') || 
        lowerMsg.includes('security purposes') ||
        lowerMsg.includes('failed to fetch');

      if (!isOperationalError) {
        console.error("Auth unexpected error:", err);
      } else {
        console.log("Auth operational info:", rawMsg);
      }
      
      const friendlyMsg = getFriendlyErrorMessage(rawMsg);
      setError(friendlyMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeAuth(email, password, name, isRegistering);
  };

  const handleDemoLogin = (demoUser: typeof DEMO_USERS[0]) => {
      setEmail(demoUser.email);
      setPassword(demoUser.password);
      setName(demoUser.name);
      executeAuth(demoUser.email, demoUser.password, demoUser.name, false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-black bg-light-gradient dark:bg-luxury-gradient p-4 transition-colors duration-500">
      <div className="w-full max-w-md bg-white dark:bg-white/5 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl dark:shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col relative animate-slide-up">
        
        {/* Glow Effect behind */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-gold-500/20 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header Section */}
        <div className="p-8 text-center relative z-10 border-b border-gray-100 dark:border-white/5">
          <h1 className="text-3xl font-serif text-gray-900 dark:text-white tracking-wide mb-2 drop-shadow-lg">
            Zahara <span className="text-gold-500 font-bold">Parfums</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm italic tracking-wide">
            O segredo do oriente em sua pele
          </p>
        </div>

        {/* Form Section */}
        <div className="p-8 pb-6 relative z-10">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {isRegistering && (
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2 ml-1">Nome Completo</label>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 rounded-xl px-4 py-3 focus:border-gold-500/50 focus:bg-white dark:focus:bg-black/60 outline-none transition-all"
                  placeholder="Seu nome"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2 ml-1">E-mail</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 rounded-xl px-4 py-3 focus:border-gold-500/50 focus:bg-white dark:focus:bg-black/60 outline-none transition-all"
                placeholder="exemplo@email.com"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2 ml-1">Senha</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 rounded-xl px-4 py-3 focus:border-gold-500/50 focus:bg-white dark:focus:bg-black/60 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs rounded border border-red-200 dark:border-red-500/20 font-medium break-words">
                {error}
              </div>
            )}

            {message && (
              <div className="p-3 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs rounded border border-green-200 dark:border-green-500/20 font-bold break-words">
                {message}
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-gold-500 hover:bg-gold-400 text-black font-bold py-3.5 rounded-xl shadow-lg dark:shadow-[0_0_20px_rgba(197,160,40,0.2)] hover:shadow-xl dark:hover:shadow-[0_0_30px_rgba(197,160,40,0.4)] transform active:scale-[0.98] transition-all flex justify-center items-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                isRegistering ? 'Criar Conta' : 'Entrar'
              )}
            </button>
          </form>

          <div className="my-6 flex items-center justify-between">
            <span className="h-px bg-gray-200 dark:bg-white/10 w-full"></span>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase px-3 whitespace-nowrap">Ou</span>
            <span className="h-px bg-gray-200 dark:bg-white/10 w-full"></span>
          </div>

          {/* Demo Access Section */}
          {showDemoAccess && (
            <div className="space-y-3 mb-6 animate-fade-in">
              <h3 className="text-center text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Acesso Rápido (Demo)</h3>
              <div className="flex gap-3">
                {DEMO_USERS.map((user) => (
                  <button
                    key={user.label}
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleDemoLogin(user)}
                    className={`flex-1 py-2 px-2 rounded-lg text-xs font-bold border transition-all active:scale-[0.98] ${
                      user.role === 'admin' 
                        ? 'bg-gold-50 dark:bg-gold-500/10 border-gold-200 dark:border-gold-500/30 text-gold-600 dark:text-gold-400 hover:bg-gold-100 dark:hover:bg-gold-500/20' 
                        : 'bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    {user.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          <div className="mt-2 text-center border-t border-gray-100 dark:border-white/10 pt-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isRegistering ? 'Já tem uma conta?' : 'Novo por aqui?'}
              <button 
                onClick={() => { setIsRegistering(!isRegistering); setError(null); setMessage(null); }}
                className="ml-2 text-gold-600 dark:text-gold-400 font-bold hover:text-gold-500 dark:hover:text-gold-300 focus:outline-none underline decoration-gold-500/30 hover:decoration-gold-500"
              >
                {isRegistering ? 'Fazer Login' : 'Criar Conta'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
