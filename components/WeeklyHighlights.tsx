
import React from 'react';
import { NEOObject } from '../types';
import { ChevronRight, ArrowDownToLine, Zap } from 'lucide-react';

interface WeeklyHighlightsProps {
  neos: NEOObject[];
  loading: boolean;
}

const WeeklyHighlights: React.FC<WeeklyHighlightsProps> = ({ neos, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-48 bg-slate-900/50 animate-pulse rounded-xl border border-slate-800"></div>
        ))}
      </div>
    );
  }

  // Sort by miss distance and take the closest 3
  const closest = [...neos]
    .sort((a, b) => 
      parseFloat(a.close_approach_data[0].miss_distance.kilometers) - 
      parseFloat(b.close_approach_data[0].miss_distance.kilometers)
    )
    .slice(0, 3);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {closest.map((neo) => (
        <div key={neo.id} className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-cyan-500/50 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4">
            <Zap className={`w-5 h-5 ${neo.is_potentially_hazardous_asteroid ? 'text-red-500 animate-pulse' : 'text-cyan-500 opacity-20'}`} />
          </div>
          
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-slate-800 rounded-lg">
              <ArrowDownToLine className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">Closest Encounter</p>
              <h3 className="font-bold text-lg group-hover:text-cyan-400 transition-colors">{neo.name}</h3>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <div className="flex justify-between items-end border-b border-slate-800 pb-2">
              <span className="text-xs text-slate-500 uppercase font-bold">Miss Distance</span>
              <span className="text-sm font-bold mono text-cyan-400">
                {parseFloat(neo.close_approach_data[0].miss_distance.kilometers).toLocaleString()} km
              </span>
            </div>
            <div className="flex justify-between items-end border-b border-slate-800 pb-2">
              <span className="text-xs text-slate-500 uppercase font-bold">Velocity</span>
              <span className="text-sm font-bold mono">
                {parseFloat(neo.close_approach_data[0].relative_velocity.kilometers_per_hour).toLocaleString()} km/h
              </span>
            </div>
          </div>

          <a 
            href={neo.nasa_jpl_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between w-full py-2 px-4 rounded-lg bg-slate-800/50 hover:bg-slate-700 transition-colors text-xs font-bold uppercase tracking-widest"
          >
            Observer Report
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>
      ))}
    </div>
  );
};

export default WeeklyHighlights;
