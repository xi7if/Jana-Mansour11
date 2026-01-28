
import React, { useState, useEffect } from 'react';
import { Orbit, ShieldAlert, Target, Activity, AlertTriangle, ShieldCheck } from 'lucide-react';
import { NEOObject } from '../types';

interface HeroProps {
  t: any;
  lang: 'en' | 'ar';
  closestNeo: NEOObject | null;
  hasHazard: boolean;
}

const Hero: React.FC<HeroProps> = ({ t, lang, closestNeo, hasHazard }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 30,
        y: (e.clientY / window.innerHeight - 0.5) * 30,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Simulate incoming telemetry logs based on real data
  useEffect(() => {
    if (closestNeo) {
      const newLogs = [
        `>> UPLINK: NASA JPL SECTOR 4`,
        `>> DETECTED: ${closestNeo.name}`,
        `>> DISTANCE: ${parseFloat(closestNeo.close_approach_data[0].miss_distance.kilometers).toLocaleString()} KM`,
        `>> VELOCITY: ${parseFloat(closestNeo.close_approach_data[0].relative_velocity.kilometers_per_hour).toLocaleString()} KM/H`,
        hasHazard ? `>> WARNING: POTENTIAL THREAT DETECTED` : `>> STATUS: ORBITAL PATH SECURE`
      ];
      setLogs(newLogs);
    }
  }, [closestNeo, hasHazard]);

  const themeColor = hasHazard ? 'red' : 'cyan';

  return (
    <div className="relative overflow-hidden pt-32 pb-20 px-6 lg:px-8">
      {/* Background Stars */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {[...Array(40)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-white rounded-full animate-pulse"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 2 + 1}px`,
              height: `${Math.random() * 2 + 1}px`,
              animationDuration: `${Math.random() * 3 + 2}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-24">
        {/* Text Content */}
        <div className={`flex-1 z-20 w-full ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
          <div className={`inline-flex items-center space-x-2 rtl:space-x-reverse ${hasHazard ? 'bg-red-500/10 border-red-500/20' : 'bg-cyan-500/10 border-cyan-500/20'} px-4 py-1.5 rounded-full mb-8`}>
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${hasHazard ? 'bg-red-400' : 'bg-cyan-400'} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${hasHazard ? 'bg-red-500' : 'bg-cyan-500'}`}></span>
            </span>
            <span className={`${hasHazard ? 'text-red-400' : 'text-cyan-400'} text-xs font-bold uppercase tracking-widest`}>{t.researcher}</span>
          </div>
          
          <h1 className="text-5xl lg:text-8xl font-black tracking-tighter mb-8 bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-500 leading-[1.1]">
            {t.title}
          </h1>
          
          <p className="text-xl text-slate-400 max-w-2xl mb-12 leading-relaxed font-light italic">
            {t.heroDesc}
          </p>

          <div className={`flex flex-wrap gap-5 ${lang === 'ar' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex items-center space-x-4 rtl:space-x-reverse bg-slate-900/80 border ${hasHazard ? 'border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : 'border-slate-800/50'} p-5 rounded-2xl hover:border-cyan-500/50 transition-all shadow-2xl backdrop-blur-md`}>
              <Orbit className={`${hasHazard ? 'text-red-400' : 'text-cyan-400'} w-7 h-7`} />
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{t.scanning}</p>
                <p className="text-sm font-black text-white">{closestNeo ? closestNeo.name : 'SECTOR X-1'}</p>
              </div>
            </div>
            <div className={`flex items-center space-x-4 rtl:space-x-reverse bg-slate-900/80 border ${hasHazard ? 'border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.2)]' : 'border-slate-800/50'} p-5 rounded-2xl transition-all shadow-2xl backdrop-blur-md`}>
              {hasHazard ? <AlertTriangle className="text-red-500 w-7 h-7 animate-pulse" /> : <ShieldCheck className="text-emerald-400 w-7 h-7" />}
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{t.threatLevel}</p>
                <p className={`text-sm font-black ${hasHazard ? 'text-red-500' : 'text-emerald-400'}`}>
                    {hasHazard 
                        ? (lang === 'ar' ? 'خطر محتمل' : 'ELEVATED RISK') 
                        : (lang === 'ar' ? 'آمن تماماً' : 'NOMINAL / SAFE')}
                </p>
              </div>
            </div>
          </div>

          {/* Real-time System Logs Display */}
          <div className="mt-12 bg-slate-950/50 border border-slate-800 p-4 rounded-2xl max-w-md backdrop-blur-sm overflow-hidden h-32">
             <div className="flex items-center space-x-2 rtl:space-x-reverse mb-3 opacity-50">
                <Activity className="w-3 h-3 text-cyan-500" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em]">Telemetry Logs</span>
             </div>
             <div className="space-y-1">
                {logs.map((log, idx) => (
                    <p key={idx} className="mono text-[10px] text-cyan-500/70 whitespace-nowrap overflow-hidden text-ellipsis">
                        {log}
                    </p>
                ))}
             </div>
          </div>
        </div>

        {/* Hero Visual with Mouse Parallax */}
        <div className="flex-1 relative flex justify-center items-center z-10 w-full min-h-[350px] lg:min-h-[600px]">
          <div 
            className="relative transition-transform duration-300 ease-out"
            style={{ 
              transform: `translate(${mousePos.x}px, ${mousePos.y}px)` 
            }}
          >
            {/* Glowing Aura */}
            <div className={`absolute inset-0 ${hasHazard ? 'bg-red-500/10' : 'bg-cyan-500/10'} blur-[120px] rounded-full transform scale-125`}></div>
            
            {/* Floating Target ID Label */}
            <div className={`absolute -top-10 ${lang === 'ar' ? '-right-10' : '-left-10'} z-30 animate-bounce`}>
              <div className={`glass-panel p-4 rounded-2xl border ${hasHazard ? 'border-red-500/30' : 'border-cyan-500/30'} flex items-center space-x-3 rtl:space-x-reverse shadow-2xl`}>
                  <Target className={`w-5 h-5 ${hasHazard ? 'text-red-500' : 'text-cyan-400'}`} />
                  <div className="text-[10px] font-black uppercase tracking-tighter">
                      <span className="text-slate-500 block">{lang === 'ar' ? 'أقرب رصد' : 'CLOSEST TARGET'}</span>
                      <span className="text-white text-sm">{closestNeo ? closestNeo.name : 'SCANNING...'}</span>
                  </div>
              </div>
            </div>

            {/* The Asteroid Visual Container */}
            <div className="relative w-72 h-72 lg:w-[480px] lg:h-[480px]">
                  <div className={`absolute inset-0 rounded-full border ${hasHazard ? 'border-red-500/20' : 'border-cyan-500/10'} animate-rotate`}></div>
                  <div className={`scanner-line z-20 ${hasHazard ? '!bg-gradient-to-r !from-transparent !via-red-500 !to-transparent' : ''}`}></div>
                  
                  <svg viewBox="0 0 200 200" className={`w-full h-full filter ${hasHazard ? 'drop-shadow-[0_0_40px_rgba(239,68,68,0.3)]' : 'drop-shadow-[0_0_40px_rgba(34,211,238,0.3)]'} animate-float`}>
                      <defs>
                          <radialGradient id="rockGrad" cx="35%" cy="35%" r="65%">
                              <stop offset="0%" stopColor={hasHazard ? "#ef4444" : "#94a3b8"} stopOpacity="0.8" />
                              <stop offset="45%" stopColor={hasHazard ? "#991b1b" : "#475569"} />
                              <stop offset="100%" stopColor="#0f172a" />
                          </radialGradient>
                      </defs>
                      <g transform="translate(15,15) scale(0.85)">
                        <path 
                            d="M100,25 C140,20 185,50 190,100 C195,150 155,195 100,190 C45,185 15,150 20,100 C25,50 60,30 100,25" 
                            fill="url(#rockGrad)"
                            stroke={hasHazard ? "#ef4444" : "#334155"}
                            strokeWidth="0.5"
                        />
                        <ellipse cx="65" cy="70" rx="14" ry="10" fill="#020617" opacity="0.45" />
                        <circle cx="135" cy="80" r="16" fill="#020617" opacity="0.35" />
                        <circle cx="105" cy="145" r="12" fill="#020617" opacity="0.4" />
                      </g>
                  </svg>

                  <div className={`absolute -bottom-4 ${lang === 'ar' ? '-left-4' : '-right-4'} bg-slate-900/90 border ${hasHazard ? 'border-red-500/30' : 'border-cyan-500/30'} p-6 rounded-[2rem] glass-panel shadow-2xl z-30`}>
                      <div className="flex items-center space-x-4 rtl:space-x-reverse">
                          <div className={`p-3 rounded-2xl border ${hasHazard ? 'bg-red-500/20 border-red-500/30' : 'bg-cyan-500/20 border-cyan-500/30'}`}>
                              <Activity className={`w-6 h-6 ${hasHazard ? 'text-red-500' : 'text-cyan-400'} animate-pulse`} />
                          </div>
                          <div>
                              <span className="block text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Telemetry Status</span>
                              <span className="text-base font-black mono text-white tracking-tighter">
                                {closestNeo ? `${parseFloat(closestNeo.close_approach_data[0].miss_distance.lunar).toFixed(1)} LD` : 'WAITING...'}
                              </span>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
