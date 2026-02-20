
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Perfume, User } from './types';
import StarRating from './components/StarRating';
import { PerfumeModal } from './components/PerfumeModal';
import AddPerfumeModal from './components/AddPerfumeModal';
import AuthScreen from './components/AuthScreen';
import PerfumeCard from './components/PerfumeCard';
import Chatbot from './components/Chatbot';
import ComparisonModal from './components/ComparisonModal';
import InstagramModal from './components/InstagramModal';
import { supabase } from './services/supabaseClient';
import { fetchPerfumes, createPerfume, updatePerfume, deletePerfume, updatePerfumeRating } from './services/dbService';

const ADMIN_EMAILS = ['kr741963@gmail.com', 'hevertoneduardoperes@gmail.com', 'admin@zahara.com'];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  
  // App States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPerfume, setSelectedPerfume] = useState<Perfume | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingPerfume, setEditingPerfume] = useState<Perfume | null>(null);
  const [instagramPerfume, setInstagramPerfume] = useState<Perfume | null>(null);
  
  // Theme & Settings State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('zahara_theme');
        return (saved === 'light' || saved === 'dark') ? saved : 'dark';
    }
    return 'dark';
  });

  const [showDemoAccess, setShowDemoAccess] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('zahara_show_demo') !== 'false';
    }
    return true;
  });
  
  // New Feature States
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  
  // Filters
  const [filterVibe, setFilterVibe] = useState<string>('Todos');
  const [filterGender, setFilterGender] = useState<string>('Todos');
  const [filterBrand, setFilterBrand] = useState<string>('Todas');
  const [filterSeason, setFilterSeason] = useState<string>('Todas');
  const [filterNote, setFilterNote] = useState<string>(''); // Advanced Filter
  const [viewMode, setViewMode] = useState<'all' | 'favorites'>('all'); // Tab view

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // --- THEME LOGIC ---
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('zahara_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const toggleDemoAccess = () => {
    const newVal = !showDemoAccess;
    setShowDemoAccess(newVal);
    localStorage.setItem('zahara_show_demo', String(newVal));
  };

  // --- FAVORITES LOGIC (LOCALSTORAGE FOR NOW) ---
  useEffect(() => {
    const storedFavs = localStorage.getItem('zahara_favorites');
    if (storedFavs) {
      setFavorites(JSON.parse(storedFavs));
    }
  }, []);

  const toggleFavorite = (e: React.MouseEvent, perfume: Perfume) => {
    e.stopPropagation();
    setFavorites(prev => {
      const newFavs = prev.includes(perfume.id) 
        ? prev.filter(id => id !== perfume.id)
        : [...prev, perfume.id];
      localStorage.setItem('zahara_favorites', JSON.stringify(newFavs));
      return newFavs;
    });
  };

  // --- COMPARE LOGIC ---
  const toggleCompare = (e: React.MouseEvent, perfume: Perfume) => {
    e.stopPropagation();
    setCompareList(prev => {
      if (prev.includes(perfume.id)) return prev.filter(id => id !== perfume.id);
      if (prev.length >= 3) {
        alert("Você pode comparar no máximo 3 perfumes.");
        return prev;
      }
      return [...prev, perfume.id];
    });
  };

  const removeFromCompare = (id: string) => {
    setCompareList(prev => prev.filter(pid => pid !== id));
  };

  // --- AUTH LOGIC (UNCHANGED) ---
  const mapSessionToUser = useCallback(async (authUser: any) => {
    try {
      const email = authUser.email || '';
      const normalizedEmail = email.toLowerCase().trim();
      const isAdminEmail = ADMIN_EMAILS.includes(normalizedEmail);
      const expectedRole = isAdminEmail ? 'admin' : 'user';

      const baseUser: User = {
        id: authUser.id,
        email: email,
        name: authUser.user_metadata?.name || 'Usuário',
        role: expectedRole, 
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(authUser.user_metadata?.name || 'User')}&background=c5a028&color=fff`
      };

      if (isMounted.current) {
        setUser(baseUser);
      }

    } catch (e) {
      console.error("Critical error mapping session user:", e);
      if (isMounted.current) {
        setUser({ id: authUser?.id || 'unknown', email: authUser?.email || '', name: 'Usuário', role: 'user' });
      }
    }
  }, []);

  useEffect(() => {
    let subscription: any;
    const initAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (isMounted.current) {
            if (session?.user) await mapSessionToUser(session.user);
            else setUser(null);
        }
      } catch (err) {
        if (isMounted.current) setUser(null);
      } finally {
        if (isMounted.current) setLoadingSession(false);
      }

      const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
         if (!isMounted.current) return;
         if (event === 'SIGNED_OUT') { setUser(null); resetFilters(); }
         else if (session?.user) await mapSessionToUser(session.user);
         else if (!session) setUser(null);
      });
      subscription = data.subscription;
    };
    initAuth();
    return () => { if (subscription) subscription.unsubscribe(); };
  }, [mapSessionToUser]);

  // --- DATA LOADING ---
  useEffect(() => {
    if (user) loadPerfumes();
    else setPerfumes([]);
  }, [user]);

  const loadPerfumes = async () => {
    if (!isMounted.current) return;
    setLoadingData(true);
    try {
      const data = await fetchPerfumes();
      if (isMounted.current) setPerfumes(data);
    } catch (error) {
      console.error("Failed to fetch perfumes:", error);
    } finally {
      if (isMounted.current) setLoadingData(false);
    }
  };

  const resetFilters = () => {
    setFilterVibe('Todos');
    setFilterGender('Todos');
    setFilterBrand('Todas');
    setFilterSeason('Todas');
    setFilterNote('');
    setSearchTerm('');
  };

  if (loadingSession) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-950 text-gold-500"><div className="w-10 h-10 border-4 border-gold-500 border-t-transparent rounded-full animate-spin"></div></div>;
  if (!user) return <AuthScreen onLogin={() => {}} showDemoAccess={showDemoAccess} />;

  // --- FILTER LOGIC ---
  const allBrands = ['Todas', ...Array.from(new Set(perfumes.map(p => p.brand))).sort()];
  const allGenders = ['Todos', 'Masculino', 'Feminino', 'Compartilhável'];
  const allSeasons = ['Todas', 'Primavera', 'Verão', 'Outono', 'Inverno'];
  
  // Extract all unique notes for the advanced filter
  const allNotes = Array.from(new Set(perfumes.flatMap(p => [
      ...p.pyramid.top, ...p.pyramid.heart, ...p.pyramid.base
  ]))).sort();

  const filteredPerfumes = perfumes
    .filter(p => {
      // Basic Search
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            p.brand.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Dropdown Filters
      const matchesVibe = filterVibe === 'Todos' || p.vibe === filterVibe;
      const matchesBrand = filterBrand === 'Todas' || p.brand === filterBrand;
      const matchesGender = filterGender === 'Todos' || p.usage.gender === filterGender;
      const matchesSeason = filterSeason === 'Todas' || p.usage.bestSeason.toLowerCase().includes(filterSeason.toLowerCase());
      
      // Note Filter
      const matchesNote = filterNote === '' || [
          ...p.pyramid.top, ...p.pyramid.heart, ...p.pyramid.base
      ].some(n => n.toLowerCase().includes(filterNote.toLowerCase()));

      // View Mode (Favorites)
      const matchesView = viewMode === 'all' || favorites.includes(p.id);

      return matchesSearch && matchesVibe && matchesBrand && matchesGender && matchesSeason && matchesNote && matchesView;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const promoPerfumes = filteredPerfumes.filter(p => p.isPromotion);
  
  // Comparison Data
  const comparisonData = perfumes.filter(p => compareList.includes(p.id));

  // --- HANDLERS ---
  const handleRate = async (id: string, newRating: number) => { /* Same as before */ };
  const handleSavePerfume = async (perfumeData: Perfume) => { 
      // Refresh list after add
      await createPerfume(perfumeData);
      loadPerfumes();
      setIsAddModalOpen(false);
  };
  const handleDeletePerfume = async (id: string) => { 
      await deletePerfume(id);
      loadPerfumes();
      setSelectedPerfume(null);
  };

  const handleEditClick = (perfume: Perfume) => {
    setSelectedPerfume(null);
    setEditingPerfume(perfume);
    setIsAddModalOpen(true);
  };
  
  const handleLogout = async () => {
    setUser(null);
    resetFilters();
    try { await supabase.auth.signOut(); } catch (e) {}
  };

  const isAdmin = user.role === 'admin';

  return (
    <div className="min-h-screen pb-20 font-sans text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-dark-950 bg-light-gradient dark:bg-luxury-gradient transition-colors duration-500 selection:bg-gold-500 selection:text-black">
      
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-dark-950/80 backdrop-blur-md border-b border-gray-200 dark:border-white/5 transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-4 py-3 md:py-4">
          
          {/* Top Bar */}
          <div className="flex flex-row justify-between items-center mb-4 gap-2">
            <h1 className="text-xl md:text-2xl font-serif tracking-wide shrink-0">
              Zahara <span className="text-gold-600 dark:text-gold-400 font-bold drop-shadow-md">Parfums</span>
            </h1>

            <div className="flex items-center gap-2 md:gap-4">
              
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                title={theme === 'dark' ? 'Mudar para Claro' : 'Mudar para Escuro'}
              >
                {theme === 'dark' ? (
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                ) : (
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                )}
              </button>

              {/* Favorites Toggle */}
              <button 
                onClick={() => setViewMode(viewMode === 'all' ? 'favorites' : 'all')}
                className={`relative p-2 rounded-full transition-all duration-300 ${viewMode === 'favorites' ? 'bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : 'text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                title="Meus Favoritos"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill={viewMode === 'favorites' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                {favorites.length > 0 && (
                   <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 rounded-full text-[9px] flex items-center justify-center text-white font-bold shadow-lg">{favorites.length}</span>
                )}
              </button>

              <div className="flex items-center gap-2 md:gap-3 bg-gray-100 dark:bg-white/5 pr-3 pl-1 py-1 rounded-full border border-gray-200 dark:border-white/10">
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full overflow-hidden border border-gold-500/50">
                   {user.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gold-600 flex items-center justify-center text-xs font-bold text-black">{user.name.charAt(0)}</div>}
                </div>
                <button type="button" onClick={handleLogout} className="ml-1 md:ml-2 p-1.5 text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                </button>
              </div>

              {isAdmin && (
                <div className="flex items-center gap-2">
                  <button 
                    onClick={toggleDemoAccess}
                    className={`p-2 rounded-full border transition-all shadow-md ${showDemoAccess ? 'bg-green-500/10 text-green-500 border-green-500/30 hover:bg-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/30 hover:bg-red-500/20'}`}
                    title={showDemoAccess ? "Desabilitar Acesso Demo (Login)" : "Habilitar Acesso Demo (Login)"}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                  </button>
                  
                  <button onClick={() => { setEditingPerfume(null); setIsAddModalOpen(true); }} className="bg-gradient-to-r from-gold-500 to-gold-600 hover:to-gold-500 text-black text-xs font-bold px-3 py-2 md:px-4 md:py-2 rounded-full transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(197,160,40,0.3)] hover:shadow-[0_0_25px_rgba(197,160,40,0.5)] transform hover:scale-105">
                    <span className="text-lg leading-none">+</span> <span className="hidden sm:inline">Novo</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="relative group">
              <input 
                type="text" 
                placeholder="🔍 Buscar por nome..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 rounded-xl py-3 px-5 text-sm focus:outline-none focus:border-gold-500/50 focus:ring-1 focus:ring-gold-500/50 transition-all shadow-sm dark:shadow-inner"
              />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-gold-500/20 to-transparent opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-500 blur-xl"></div>
            </div>

            {/* FILTERS */}
            <div className="flex flex-col gap-2">
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <select value={filterBrand} onChange={(e) => setFilterBrand(e.target.value)} className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 text-[10px] md:text-xs rounded-lg px-2 py-2.5 focus:bg-white dark:focus:bg-dark-900 outline-none hover:border-gray-300 dark:hover:border-white/30 transition-colors">
                        {allBrands.map(b => <option key={b} value={b} className="bg-white dark:bg-dark-900 text-gray-900 dark:text-gray-300">{b}</option>)}
                    </select>
                    <select value={filterGender} onChange={(e) => setFilterGender(e.target.value)} className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 text-[10px] md:text-xs rounded-lg px-2 py-2.5 focus:bg-white dark:focus:bg-dark-900 outline-none hover:border-gray-300 dark:hover:border-white/30 transition-colors">
                        {allGenders.map(g => <option key={g} value={g} className="bg-white dark:bg-dark-900 text-gray-900 dark:text-gray-300">{g === 'Todos' ? 'Gênero' : g}</option>)}
                    </select>
                    <select value={filterSeason} onChange={(e) => setFilterSeason(e.target.value)} className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 text-[10px] md:text-xs rounded-lg px-2 py-2.5 focus:bg-white dark:focus:bg-dark-900 outline-none hover:border-gray-300 dark:hover:border-white/30 transition-colors">
                        {allSeasons.map(s => <option key={s} value={s} className="bg-white dark:bg-dark-900 text-gray-900 dark:text-gray-300">{s === 'Todas' ? 'Estação' : s}</option>)}
                    </select>
                    {/* Advanced Note Filter */}
                    <select value={filterNote} onChange={(e) => setFilterNote(e.target.value)} className="bg-gray-50 dark:bg-black/40 border border-gold-500/30 text-gold-600 dark:text-gold-400 font-bold text-[10px] md:text-xs rounded-lg px-2 py-2.5 focus:bg-white dark:focus:bg-dark-900 outline-none shadow-[0_0_10px_rgba(197,160,40,0.1)]">
                        <option value="" className="bg-white dark:bg-dark-900 text-gray-400">🧬 Por Nota (Ex: Oud)</option>
                        {allNotes.map(n => <option key={n} value={n} className="bg-white dark:bg-dark-900 text-gray-900 dark:text-gray-300">{n}</option>)}
                    </select>
                </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-16">
        {loadingData ? (
           <div className="flex justify-center py-32"><div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin shadow-[0_0_30px_rgba(197,160,40,0.4)]"></div></div>
        ) : (
          <>
            {/* View Mode Header */}
            {viewMode === 'favorites' && (
               <div className="text-center py-8 border-b border-gray-200 dark:border-white/5 animate-fade-in">
                  <h2 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-2">Meus Favoritos <span className="text-gold-500">({favorites.length})</span></h2>
                  <button onClick={() => setViewMode('all')} className="text-sm text-gold-600 dark:text-gold-400 hover:text-black dark:hover:text-white transition-colors uppercase tracking-widest text-[10px]">Voltar ao catálogo</button>
               </div>
            )}

            {/* Conditional Sections only if NOT in favorite mode and NOT searching deeply */}
            {viewMode === 'all' && !searchTerm && filterNote === '' && (
              <>
                {promoPerfumes.length > 0 && (
                  <section className="animate-fade-in">
                    <div className="flex items-center gap-3 mb-6">
                      <h2 className="text-xl md:text-3xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-700 dark:from-red-400 dark:to-red-600 flex items-center gap-2 drop-shadow-sm">
                         🔥 OPORTUNIDADES
                      </h2>
                      <div className="h-[1px] bg-gradient-to-r from-red-500/30 to-transparent flex-1"></div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
                        {promoPerfumes.map(perfume => (
                          <PerfumeCard 
                            key={perfume.id} 
                            perfume={perfume} 
                            onClick={setSelectedPerfume}
                            isFavorite={favorites.includes(perfume.id)}
                            onToggleFavorite={toggleFavorite}
                            isSelectedForCompare={compareList.includes(perfume.id)}
                            onToggleCompare={toggleCompare}
                          />
                        ))}
                    </div>
                  </section>
                )}
              </>
            )}

            {/* MAIN GRID */}
            <section className="animate-fade-in">
               {!searchTerm && viewMode === 'all' && (
                  <div className="flex items-center gap-3 mb-6">
                    <h2 className="text-xl md:text-3xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-500 dark:from-white dark:to-gray-400">
                      CATÁLOGO
                    </h2>
                    <div className="h-[1px] bg-gray-200 dark:bg-white/10 flex-1"></div>
                  </div>
               )}

               <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
                  {filteredPerfumes.map(perfume => (
                    <PerfumeCard 
                      key={perfume.id} 
                      perfume={perfume} 
                      onClick={setSelectedPerfume} 
                      isFavorite={favorites.includes(perfume.id)}
                      onToggleFavorite={toggleFavorite}
                      isSelectedForCompare={compareList.includes(perfume.id)}
                      onToggleCompare={toggleCompare}
                    />
                  ))}
               </div>
               
               {filteredPerfumes.length === 0 && (
                  <div className="text-center py-32 flex flex-col items-center">
                    <div className="text-6xl mb-4 opacity-30 grayscale">🔍</div>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">Nenhum perfume encontrado com estes filtros.</p>
                    <button onClick={resetFilters} className="mt-6 text-black bg-gold-500 hover:bg-gold-400 font-bold px-6 py-2 rounded-full transition-all">Limpar filtros</button>
                  </div>
               )}
            </section>
          </>
        )}
      </main>

      {/* Floating Compare Bar */}
      {compareList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-white/95 dark:bg-black/90 backdrop-blur-xl text-gray-900 dark:text-white px-6 py-3 rounded-full shadow-2xl dark:shadow-[0_0_30px_rgba(0,0,0,0.5)] flex items-center gap-5 animate-slide-up border border-gray-200 dark:border-gold-500/30">
           <div className="flex -space-x-2">
              {comparisonData.map(p => (
                 <img key={p.id} src={p.image} className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-600 object-cover bg-white" />
              ))}
           </div>
           <span className="font-bold text-sm text-gold-600 dark:text-gold-400">{compareList.length} selecionados</span>
           <div className="h-6 w-[1px] bg-gray-300 dark:bg-white/10"></div>
           <button 
             onClick={() => setIsCompareModalOpen(true)}
             className="bg-gold-500 hover:bg-gold-400 text-black text-xs font-bold px-5 py-2 rounded-full transition-colors shadow-lg dark:shadow-[0_0_15px_rgba(197,160,40,0.4)]"
           >
             COMPARAR
           </button>
           <button onClick={() => setCompareList([])} className="text-gray-500 hover:text-black dark:hover:text-white transition-colors">✕</button>
        </div>
      )}

      {/* AI Chatbot */}
      {user && !loadingData && <Chatbot catalog={perfumes} />}

      {/* Modals */}
      <PerfumeModal 
        perfume={selectedPerfume} 
        isOpen={!!selectedPerfume} 
        onClose={() => setSelectedPerfume(null)}
        onRate={handleRate}
        isAdmin={isAdmin}
        onDelete={handleDeletePerfume}
        onEdit={handleEditClick}
      />

      <AddPerfumeModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleSavePerfume}
        initialData={editingPerfume}
      />
      
      <ComparisonModal 
        perfumes={comparisonData}
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        onRemove={removeFromCompare}
      />

      {instagramPerfume && (
         <InstagramModal 
            perfume={instagramPerfume}
            isOpen={!!instagramPerfume}
            onClose={() => setInstagramPerfume(null)}
         />
      )}
      
    </div>
  );
};

export default App;
