import { useState, useEffect } from 'react';
import API from '../../services/api';

const TeamStatus = ({ embedded = false }) => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const res = await API.get('/field/team');
      setTeams(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
      <div className="w-10 h-10 border-4 border-white/5 border-t-emerald-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[9px] animate-pulse">Syncing Squad Data...</p>
    </div>
  );

  return (
    <div className={`space-y-6 animate-in fade-in duration-500 ${embedded ? '' : 'max-w-[1400px] mx-auto w-full py-6'}`}>
      
      {!embedded && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-950 p-8 rounded-3xl shadow-2xl relative overflow-hidden text-white border border-white/5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-10 pointer-events-none"></div>
          <div className="relative z-10">
            <p className="text-[10px] text-emerald-400 font-black uppercase tracking-[0.2em] mb-1">Fleet Management</p>
            <h1 className="text-xl font-black tracking-tight uppercase">Tactical Unit Status</h1>
            <p className="text-slate-400 font-bold mt-1 text-xs uppercase tracking-widest opacity-80">Real-time presence of active field teams</p>
          </div>
        </div>
      )}

      {teams.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-6 bg-slate-900/20 rounded-3xl border border-white/5 border-dashed">
            <span className="material-symbols-outlined text-6xl text-slate-700">moped</span>
            <p className="text-slate-500 font-black uppercase tracking-widest text-[10px] text-center opacity-60">
                All tactical units are currently in reserve.<br/>
                No active deployments detected.
            </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {teams.map((team) => (
                <div key={team.team_id} className="bg-slate-900/40 p-8 border border-white/5 rounded-3xl shadow-xl relative overflow-hidden group hover:border-white/10 transition-all backdrop-blur-md">
                    <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 opacity-50 shadow-[0_0_10px_rgba(16,185,129,0.3)]"></div>
                    
                    <div className="flex items-start justify-between mb-8">
                        <div className="flex gap-5">
                            <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 shadow-inner group-hover:scale-110 transition-transform">
                                <span className="material-symbols-outlined text-[28px] text-emerald-400">shield</span>
                            </div>
                            <div>
                                <h2 className="text-[15px] font-black text-white tracking-widest uppercase">{team.team_name}</h2>
                                <div className="flex items-center gap-3 mt-1.5">
                                    <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                                        {team.team_type} UNIT
                                    </span>
                                    <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                                        UID: {team.team_id}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border flex items-center gap-2 ${
                            team.status === 'Available' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                            'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${team.status === 'Available' ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`}></span>
                            {team.status}
                        </span>
                    </div>

                    <div className="space-y-6 pt-6 border-t border-white/5">
                        <div className="flex justify-between items-end">
                            <div>
                                <label className="block text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Live Coordinates</label>
                                <div className="flex items-center gap-3 text-slate-300 font-black text-[11px] uppercase tracking-widest">
                                    <span className="material-symbols-outlined text-emerald-500 text-[18px]">my_location</span>
                                    {team.current_location || 'Awaiting Sync...'}
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Response Time</p>
                                <p className="text-[11px] font-black text-white uppercase tracking-widest">Optimal</p>
                            </div>
                        </div>

                        <div className="bg-black/30 p-5 rounded-2xl border border-white/5 shadow-inner">
                            <div className="flex items-center gap-3 mb-1">
                               <span className="material-symbols-outlined text-[16px] text-slate-500">info</span>
                               <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Mission Context</p>
                            </div>
                            <p className="text-[11px] text-slate-400 font-medium leading-relaxed italic mt-2">
                                Unit is maintaining presence in designated sector. Dispatch updates are synced via encrypted channel Alpha-4.
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default TeamStatus;
