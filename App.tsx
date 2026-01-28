
import React, { useState, useEffect, useMemo } from 'react';
import Hero from './components/Hero';
import NeoTable from './components/NeoTable';
import WeeklyHighlights from './components/WeeklyHighlights';
import { fetchNeoData, getFormattedDate } from './services/nasaService';
import { NeoWsResponse, NEOObject } from './types';
import { translations } from './translations';
import { RefreshCcw, Satellite, Search, Layers, Globe, ShieldCheck, Clock, Radio, Zap } from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<NeoWsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBooting, setIsBooting] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'today' | 'week'>('today');
  const [lang, setLang] = useState<'en' | 'ar'>('ar');
  const [nextUpdateSeconds, setNextUpdateSeconds] = useState(300); // 5 minutes countdown

  const t = translations[lang];

  const loadData = async (forceRefresh = false) => {
    // Only show loading full screen if it's the first time or a force refresh
    if (!data) setLoading(true);
    setError(null);
    try {
      const today = new Date();
      const endPeriod = new Date();
      endPeriod.setDate(today.getDate() + 6);

      const result = await fetchNeoData(getFormattedDate(today), getFormattedDate(endPeriod));
      setData(result);
      setLastUpdateTime(new Date().toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US'));
      setNextUpdateSeconds(300); // Reset timer after successful fetch
    } catch (err: any) {
      console.error('Data loading error:', err);
      if (err.message === "RATE_LIMIT_EXCEEDED") {
        setError(t.errorRateLimit);
      } else {
        setError(lang === 'ar' 
          ? `خطأ في الاتصال: ${err.message || t.errorGeneric}` 
          : `Uplink Error: ${err.message || t.errorGeneric}`
        );
      }
    } finally {
      setLoading(false);
      if (isBooting) {
        setTimeout(() => setIsBooting(false), 2000);
      }
    }
  };

  // Initial load
  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // AUTO-REFRESH LOGIC: Check NASA every 5 minutes
  useEffect(() => {
    const timer = setInterval(() => {
      setNextUpdateSeconds(prev => {
        if (prev <= 1) {
          loadData(); // Trigger background refresh
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const todayStr = useMemo(() => getFormattedDate(new Date()), []);

  const todayNeos = useMemo(() => {
    if (!data || !data.near_earth_objects) return [];
    return data.near_earth_objects[todayStr] || [];
  }, [data, todayStr]);

  const weekNeos = useMemo(() => {
    if (!data || !data.near_earth_objects) return [];
    return Object.values(data.near_earth_objects).flat();
  }, [data]);

  const closestNeoToday = useMemo(() => {
    if (todayNeos.length === 0) return null;
    return [...todayNeos].sort((a, b) => 
      parseFloat(a.close_approach_data[0].miss_distance.kilometers) - 
      parseFloat(b.close_approach_data[0].miss_distance.kilometers)
    )[0];
  }, [todayNeos]);

  const hasHazardousToday = useMemo(() => {
    return todayNeos.some(n => n.is_potentially_hazardous_asteroid);
  }, [todayNeos]);

  const stats = useMemo(() => {
    if (weekNeos.length === 0) return { avgVel: 0, maxDiam: 0, hazardousCount: 0 };
    const velocities = weekNeos.map(n => parseFloat(n.close_approach_data[0].relative_velocity.kilometers_per_hour));
    const diameters = weekNeos.map(n => n.estimated_diameter.kilometers.estimated_diameter_max);
    return {
      avgVel: (velocities.reduce((a, b) => a + b, 0) / velocities.length / 1000).toFixed(1),
      maxDiam: Math.max(...diameters).toFixed(2),
      hazardousCount: weekNeos.filter(n => n.is_potentially_hazardous_asteroid).length
    };
  }, [weekNeos]);

  if (isBooting) {
    return (
      <div className="fixed inset-0 bg-[#020617] z-[100] flex flex-col items-center justify-center space-y-8">
        <div className="relative">
            <div className="w-24 h-24 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
            <Satellite className="absolute inset-0 m-auto w-10 h-10 text-cyan-400 animate-pulse" />
        </div>
        <div className="text-center space-y-4 max-w-md px-6">
            <h2 className="text-white font-black text-2xl uppercase tracking-[0.3em] animate-pulse">AstroTrack System</h2>
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-left mono text-[10px] text-cyan-500/80 h-40 overflow-hidden shadow-2xl">
                <p className="animate-bounce">>> INITIALIZING UPLINK NODE JM-2026...</p>
                <p className="opacity-70">>> CONNECTING TO NASA JPL SECTOR 4...</p>
                <p className="opacity-50">>> DECRYPTING ORBITAL TELEMETRY...</p>
                <p className="opacity-30">>> RESEARCHER: JANA MANSOUR [VALIDATED]</p>
                <p className="opacity-20">>> LINK ESTABLISHED. LOADING INTERFACE...</p>
            </div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{t.fetching}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 selection:bg-cyan-500/30 selection:text-cyan-200" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Live Ticker Bar */}
      <div className="fixed top-20 left-0 right-0 z-40 bg-cyan-950/30 border-b border-cyan-500/10 backdrop-blur-sm h-8 flex items-center">
          <div className="bg-cyan-500 h-full px-4 flex items-center space-x-2 rtl:space-x-reverse z-10">
              <Radio className="w-3 h-3 text-white animate-pulse" />
              <span className="text-[9px] font-black text-white uppercase tracking-widest">LIVE</span>
          </div>
          <div className="ticker-wrap flex-1">
              <div className="ticker-content text-[9px] font-bold text-cyan-400/80 uppercase tracking-[0.2em] py-1 px-4">
                  {t.telemetryLive} • {weekNeos.slice(0, 15).map(n => `ID: ${n.name} [DIST: ${parseFloat(n.close_approach_data[0].miss_distance.lunar).toFixed(1)} LD]`).join(' • ')}
              </div>
          </div>
      </div>

      {/* Header / Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-panel border-t-0 border-x-0 border-b-cyan-500/10 shadow-2xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <div className="w-12 h-12 bg-gradient-to-tr from-cyan-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.3)]">
              <Satellite className="text-white w-7 h-7" />
            </div>
            <div className="flex flex-col">
                <span className="font-black tracking-tighter text-2xl leading-none text-white uppercase tracking-tighter">Astro<span className="text-cyan-400">Track</span></span>
                <span className="text-[10px] text-cyan-400 font-black uppercase tracking-[0.3em]">{t.researcher}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <div className="hidden lg:flex flex-col items-end">
                <div className="flex items-center space-x-2 rtl:space-x-reverse text-[9px] font-black text-emerald-500 uppercase tracking-widest">
                    <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                    </span>
                    <span>{t.autoSyncActive}</span>
                </div>
                <div className="text-[8px] text-slate-500 mono mt-0.5">
                    {t.nextUpdate}: {Math.floor(nextUpdateSeconds / 60)}:{(nextUpdateSeconds % 60).toString().padStart(2, '0')}
                </div>
            </div>

            {lastUpdateTime && (
              <div className="hidden md:flex items-center space-x-2 rtl:space-x-reverse text-[9px] font-black text-slate-500 uppercase tracking-widest">
                <Clock className="w-3 h-3 text-cyan-500/50" />
                <span>{t.lastSync}: {lastUpdateTime}</span>
              </div>
            )}
            
            <button 
                onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                className="flex items-center space-x-2 rtl:space-x-reverse text-[10px] font-black uppercase bg-slate-900 border border-slate-700 px-5 py-3 rounded-2xl hover:border-cyan-500 transition-all text-white shadow-xl"
            >
                <Globe className="w-4 h-4 text-cyan-400" />
                <span>{lang === 'ar' ? 'ENGLISH' : 'العربية'}</span>
            </button>
            
            <button 
                onClick={() => loadData(true)}
                disabled={loading}
                className="flex items-center space-x-2 rtl:space-x-reverse text-xs font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
            >
                <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden lg:inline">{loading ? t.fetching : t.sync}</span>
            </button>
          </div>
        </div>
      </header>

      <Hero t={t} lang={lang} closestNeo={closestNeoToday} hasHazard={hasHazardousToday} />

      <main className="max-w-7xl mx-auto px-6 space-y-24">
        {/* Error Handling UI */}
        {error && (
            <div className="bg-red-500/10 border border-red-500/50 p-6 rounded-3xl flex items-center space-x-4 rtl:space-x-reverse animate-pulse">
                <Zap className="text-red-500 w-6 h-6" />
                <p className="text-red-400 font-bold text-sm uppercase tracking-widest">{error}</p>
            </div>
        )}

        {/* About AstroTrack */}
        <section className="glass-panel p-12 rounded-[3rem] relative overflow-hidden border-cyan-500/10 shadow-2xl">
            <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full -mr-48 -mt-48"></div>
            <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
                <div className="p-6 bg-cyan-500/10 rounded-3xl border border-cyan-500/20 shadow-inner">
                    <ShieldCheck className="w-12 h-12 text-cyan-400" />
                </div>
                <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
                    <h2 className="text-3xl font-black mb-5 tracking-tight text-white uppercase">{t.nameMeaning}</h2>
                    <p className="text-slate-400 leading-relaxed max-w-4xl text-xl font-light italic">
                        "{t.nameMeaningDesc}"
                    </p>
                    <div className="mt-6 flex items-center space-x-3 rtl:space-x-reverse">
                        <span className="px-4 py-1.5 bg-slate-900 border border-slate-700 rounded-full text-[10px] text-cyan-400 font-black uppercase tracking-widest">
                           {lang === 'ar' ? 'المصدر: وكالة ناسا للفضاء (NASA)' : 'Source: NASA Space Agency'}
                        </span>
                        <span className="px-4 py-1.5 bg-slate-900 border border-slate-700 rounded-full text-[10px] text-white font-black uppercase tracking-widest">
                           {lang === 'ar' ? 'إشراف: جنى منصور' : 'Supervision: Jana Mansour'}
                        </span>
                    </div>
                </div>
            </div>
        </section>

        {/* Advanced Analytical Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="glass-panel p-8 rounded-[2.5rem] border-cyan-500/10 flex flex-col items-center justify-center text-center">
                <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] mb-4">{t.avgVelocity}</p>
                <div className="text-3xl font-black mono text-cyan-400">{stats.avgVel}K</div>
                <p className="text-[10px] text-slate-600 font-bold mt-1">KM/H</p>
            </div>
            <div className="glass-panel p-8 rounded-[2.5rem] border-cyan-500/10 flex flex-col items-center justify-center text-center">
                <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] mb-4">{t.maxDiameter}</p>
                <div className="text-3xl font-black mono text-white">{stats.maxDiam}</div>
                <p className="text-[10px] text-slate-600 font-bold mt-1">KM</p>
            </div>
            <div className="glass-panel p-8 rounded-[2.5rem] border-red-500/10 flex flex-col items-center justify-center text-center group">
                <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] mb-4 group-hover:text-red-400 transition-colors">{t.hazard}</p>
                <div className="text-3xl font-black mono text-red-500">{stats.hazardousCount}</div>
                <p className="text-[10px] text-slate-600 font-bold mt-1 uppercase tracking-tighter">Potential Threats</p>
            </div>
            <div className="glass-panel p-8 rounded-[2.5rem] border-emerald-500/10 flex flex-col items-center justify-center text-center">
                <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] mb-4">{t.systemStatus}</p>
                <div className="text-3xl font-black mono text-emerald-500">100%</div>
                <p className="text-[10px] text-slate-600 font-bold mt-1 uppercase tracking-tighter">Active Sync</p>
            </div>
        </section>

        {/* Weekly Highlights */}
        <section>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse text-cyan-400 mb-2">
                <Layers className="w-5 h-5" />
                <span className="text-xs font-black uppercase tracking-[0.4em]">{lang === 'ar' ? 'أقرب الاقترابات' : 'CLOSEST ENCOUNTERS'}</span>
              </div>
              <h2 className="text-4xl font-black tracking-tighter text-white">{t.closestApproach}</h2>
            </div>
          </div>
          <WeeklyHighlights neos={weekNeos} loading={loading} />
        </section>

        {/* Live Grid */}
        <section id="monitoring-grid">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-8">
            <div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse text-cyan-400 mb-2">
                <Search className="w-5 h-5" />
                <span className="text-xs font-black uppercase tracking-[0.4em]">{lang === 'ar' ? 'تتبع فوري' : 'REAL-TIME TRACKING'}</span>
              </div>
              <h2 className="text-4xl font-black tracking-tighter text-white">{t.monitoringGrid}</h2>
            </div>

            <div className="flex bg-slate-900/90 p-2 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
              <button 
                onClick={() => setActiveTab('today')}
                className={`px-6 md:px-10 py-4 text-[9px] md:text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all ${activeTab === 'today' ? 'bg-cyan-500 text-white shadow-[0_0_25px_rgba(6,182,212,0.5)]' : 'text-slate-500 hover:text-white'}`}
              >
                {t.todayObjects}
              </button>
              <button 
                onClick={() => setActiveTab('week')}
                className={`px-6 md:px-10 py-4 text-[9px] md:text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all ${activeTab === 'week' ? 'bg-cyan-500 text-white shadow-[0_0_25px_rgba(6,182,212,0.5)]' : 'text-slate-500 hover:text-white'}`}
              >
                {t.weeklyForecast}
              </button>
            </div>
          </div>

          <div className="relative">
            <NeoTable neos={activeTab === 'today' ? todayNeos : weekNeos} loading={loading} t={t} lang={lang} />
          </div>
        </section>
      </main>

      <footer className="mt-32 bg-slate-950 border-t border-slate-900 py-24 px-6 relative overflow-hidden">
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-20"></div>
        <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-20 items-center">
                <div className="flex flex-col items-center md:items-start space-y-6">
                    <div className="flex items-center space-x-4 rtl:space-x-reverse">
                        <Satellite className="text-cyan-400 w-12 h-12" />
                        <span className="font-black tracking-tighter text-3xl text-white italic uppercase">AstroTrack</span>
                    </div>
                    <p className="text-slate-600 text-xs font-bold leading-relaxed text-center md:text-left uppercase tracking-widest">
                        Strategic Deep Space Observation and Analysis Unit.
                    </p>
                </div>
                
                <div className="flex flex-col items-center space-y-8">
                    <div className="w-24 h-24 rounded-full border-2 border-cyan-500/20 flex items-center justify-center p-3 relative group">
                        <div className="absolute inset-0 rounded-full border border-cyan-500/40 animate-ping opacity-20"></div>
                        <div className="w-full h-full bg-cyan-500 rounded-full flex items-center justify-center text-white font-black text-2xl shadow-[0_0_20px_#06b6d4]">JM</div>
                    </div>
                    <div className="text-center">
                        <p className="text-white font-black text-2xl tracking-tight uppercase mb-1">{lang === 'ar' ? 'جنى منصور' : 'Jana Mansour'}</p>
                        <p className="text-cyan-500/60 font-black text-[10px] uppercase tracking-[0.4em]">{lang === 'ar' ? 'الباحثة المسؤولة' : 'LEAD RESEARCHER'}</p>
                    </div>
                </div>

                <div className="flex flex-col items-center md:items-end space-y-6">
                    <p className="text-cyan-400 font-black text-sm uppercase tracking-widest">{t.researcher}</p>
                    <div className="text-right flex flex-col items-center md:items-end">
                        <p className="text-slate-500 text-[10px] mono uppercase tracking-[0.4em] mb-2">ASTRO-UPLINK NODE 2026</p>
                        <p className="text-slate-400 text-xs font-black uppercase tracking-tighter">{t.copyright}</p>
                    </div>
                </div>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
