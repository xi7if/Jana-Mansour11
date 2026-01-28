
import React, { useState, useMemo } from 'react';
import { NEOObject } from '../types';
import { ShieldAlert, Ruler, Gauge, ExternalLink, AlertCircle, CheckCircle2, Search, Filter } from 'lucide-react';

interface NeoTableProps {
  neos: NEOObject[];
  loading: boolean;
  t: any;
  lang: string;
}

const AsteroidShape = ({ id, isHazard }: { id: string, isHazard: boolean }) => {
  const seed = parseInt(id.slice(-3)) || 0;
  const points = [];
  const numPoints = 8 + (seed % 5);
  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2;
    const radius = 15 + (Math.sin(seed + i) * 5);
    const x = 25 + Math.cos(angle) * radius;
    const y = 25 + Math.sin(angle) * radius;
    points.push(`${x},${y}`);
  }
  const path = `M ${points.join(' L ')} Z`;

  return (
    <div className="relative w-12 h-12 flex items-center justify-center">
      <svg viewBox="0 0 50 50" className={`w-full h-full drop-shadow-[0_0_8px_rgba(34,211,238,0.3)] transition-transform duration-700 group-hover:rotate-45`}>
        <path 
          d={path} 
          fill={isHazard ? "rgba(239, 68, 68, 0.2)" : "rgba(34, 211, 238, 0.15)"} 
          stroke={isHazard ? "#ef4444" : "#22d3ee"} 
          strokeWidth="1.5"
          className={isHazard ? "animate-pulse" : ""}
        />
        <circle cx="20" cy="22" r="2" fill={isHazard ? "#ef4444" : "#22d3ee"} opacity="0.3" />
      </svg>
      <div className={`absolute inset-0 rounded-full border border-dashed ${isHazard ? 'border-red-500/20' : 'border-cyan-500/10'} animate-rotate`} style={{ animationDuration: '10s' }}></div>
    </div>
  );
};

const NeoTable: React.FC<NeoTableProps> = ({ neos, loading, t, lang }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showHazardousOnly, setShowHazardousOnly] = useState(false);

  const filteredNeos = useMemo(() => {
    return neos.filter(neo => {
      const matchesSearch = neo.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesHazard = showHazardousOnly ? neo.is_potentially_hazardous_asteroid : true;
      return matchesSearch && matchesHazard;
    });
  }, [neos, searchTerm, showHazardousOnly]);

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-28 w-full bg-slate-900/50 animate-pulse rounded-3xl border border-slate-800"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Search and Filters Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
          <input 
            type="text"
            placeholder={lang === 'ar' ? 'ابحث عن كويكب محدد...' : 'Search designations...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 rtl:pr-12 rtl:pl-4 text-sm focus:outline-none focus:border-cyan-500/50 transition-all text-white placeholder:text-slate-600"
          />
        </div>
        
        <button 
          onClick={() => setShowHazardousOnly(!showHazardousOnly)}
          className={`flex items-center space-x-3 rtl:space-x-reverse px-6 py-4 rounded-2xl border transition-all text-xs font-black uppercase tracking-widest ${showHazardousOnly ? 'bg-red-500/10 border-red-500/50 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700'}`}
        >
          <Filter className="w-4 h-4" />
          <span>{lang === 'ar' ? 'الخطرة فقط' : 'Hazardous Only'}</span>
        </button>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto pb-4">
        <table className="w-full text-left rtl:text-right border-separate border-spacing-y-4">
          <thead className="text-slate-500 text-[10px] uppercase tracking-[0.25em] font-black">
            <tr>
              <th className="px-8 py-4">{t.designation}</th>
              <th className="px-6 py-4">{t.size}</th>
              <th className="px-6 py-4">{t.velocity}</th>
              <th className="px-6 py-4">{t.missDistance}</th>
              <th className="px-6 py-4 text-center">{t.hazard}</th>
              <th className="px-6 py-4 text-center">{t.details}</th>
            </tr>
          </thead>
          <tbody className="mono text-xs">
            {filteredNeos.map((neo) => {
              const size = neo.estimated_diameter.kilometers.estimated_diameter_max;
              const isHazard = neo.is_potentially_hazardous_asteroid;
              
              return (
                <tr key={neo.id} className="glass-panel hover:bg-slate-800/70 transition-all duration-500 group">
                  <td className="px-8 py-7 rounded-l-3xl rtl:rounded-l-none rtl:rounded-r-3xl border-l-4 rtl:border-l-0 rtl:border-r-4 border-transparent group-hover:border-cyan-500">
                    <div className="flex items-center space-x-5 rtl:space-x-reverse">
                      <AsteroidShape id={neo.id} isHazard={isHazard} />
                      <div className="flex flex-col">
                        <span className="text-white font-black text-base tracking-tighter">{neo.name}</span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">MAG: {neo.absolute_magnitude_h} H</span>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-7">
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse text-slate-200">
                        <Ruler className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-bold">{size.toFixed(3)} KM</span>
                      </div>
                      <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${isHazard ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-cyan-500 shadow-[0_0_8px_#22d3ee]'}`} 
                            style={{ width: `${Math.min(100, size * 100)}%` }}
                          ></div>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-7">
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <Gauge className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-slate-300 font-medium">
                          {(parseFloat(neo.close_approach_data[0].relative_velocity.kilometers_per_hour) / 1000).toFixed(1)}K KM/H
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-7">
                    <div className="flex flex-col">
                      <span className="text-cyan-400 font-black text-sm">
                        {parseFloat(neo.close_approach_data[0].miss_distance.lunar).toFixed(2)} LD
                      </span>
                      <span className="text-[9px] text-slate-500 font-bold uppercase">Miss Range</span>
                    </div>
                  </td>

                  <td className="px-6 py-7 text-center">
                    {isHazard ? (
                      <div className="flex flex-col items-center">
                        <div className="flex items-center space-x-1 rtl:space-x-reverse bg-red-500/10 text-red-500 border border-red-500/20 px-3 py-1 rounded-full">
                          <AlertCircle className="w-3 h-3" />
                          <span className="font-black text-[9px] uppercase">{t.hazardous}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <div className="flex items-center space-x-1 rtl:space-x-reverse bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-3 py-1 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          <span className="font-black text-[9px] uppercase">{t.secure}</span>
                        </div>
                      </div>
                    )}
                  </td>

                  <td className="px-6 py-7 rounded-r-3xl rtl:rounded-r-none rtl:rounded-l-3xl text-center">
                    <a 
                      href={neo.nasa_jpl_url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="inline-flex p-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-400 hover:text-cyan-400 hover:border-cyan-500/50 transition-all shadow-xl"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredNeos.length === 0 && (
          <div className="text-center py-24 text-slate-500 glass-panel rounded-[2.5rem] border-dashed">
            {lang === 'ar' ? 'لا توجد بيانات تطابق بحثك حالياً.' : 'No telemetry matches your filter criteria.'}
          </div>
        )}
      </div>
    </div>
  );
};

export default NeoTable;
