import { useState, useEffect } from 'react';
import API from '../../services/api';

const RescueTeamList = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState(null);

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = () => {
    setLoading(true);
    API.get('/rescue')
      .then(res => { setTeams(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  const totalTeams = teams.length;
  const deployedTeams = teams.filter(t => t.status?.trim() !== 'Available').length;

  const statusStyle = (status) => {
    const s = status?.trim();
    if (s === 'Assigned' || s === 'Deployed' || s === 'InProgress') return { badge: 'bg-sky-50 text-sky-700 border-sky-200', bar: 'bg-sky-500', icon: 'medical_services', text: 'text-sky-600', bg: 'bg-sky-50' };
    if (s === 'Available') return { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', bar: 'bg-emerald-500', icon: 'check_circle', text: 'text-emerald-600', bg: 'bg-emerald-50' };
    return { badge: 'bg-slate-50 text-slate-700 border-slate-200', bar: 'bg-slate-300', icon: 'help', text: 'text-slate-600', bg: 'bg-slate-50' };
  };

  const handleToggleStatus = async (teamId, currentStatus) => {
    const newStatus = currentStatus?.trim() === 'Available' ? 'Assigned' : 'Available';
    try {
      await API.put(`/rescue/${teamId}/status`, { status: newStatus });
      setTeams(prev => prev.map(t => t.team_id === teamId ? { ...t, status: newStatus } : t));
    } catch {
      alert('Failed to update team status');
    }
  };

  if (loading && teams.length === 0) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-red-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse">Loading Unit Registry...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full animate-in fade-in duration-500 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">group_work</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest mb-1">Field Operations</p>
          <h1 className="text-xl font-black tracking-tight">Rescue Unit Registry</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Strategic management and deployment monitoring for field personnel</p>
        </div>
        
        <div className="flex gap-4 mt-6 md:mt-0 relative z-10">
          <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl px-6 py-3 flex flex-col items-center min-w-[100px]">
             <span className="text-2xl font-black">{totalTeams}</span>
             <span className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">Total Units</span>
          </div>
          <div className="bg-red-500/20 backdrop-blur-md border border-red-500/30 rounded-xl px-6 py-3 flex flex-col items-center min-w-[100px]">
             <span className="text-2xl font-black text-red-100">{deployedTeams}</span>
             <span className="text-[10px] text-red-200 font-bold uppercase tracking-widest">Active</span>
          </div>
        </div>
      </div>

      {/* Team Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {teams.map((team) => {
          const style = statusStyle(team.status);
          const isAvailable = team.status?.trim() === 'Available';
          return (
            <article key={team.team_id} className="bg-white p-0 rounded-2xl border border-slate-200 flex flex-col overflow-hidden group hover:shadow-xl transition-all duration-300 relative">
              <div className={`absolute top-0 left-0 w-1.5 h-full ${style.bar}`}></div>
              
              <div className="p-6 pb-5 flex justify-between items-start pl-6">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm border border-slate-100 ${style.bg}`}>
                    <span className={`material-symbols-outlined text-[24px] ${style.text}`} style={{ fontVariationSettings: "'FILL' 1" }}>{style.icon}</span>
                  </div>
                  <div className="flex flex-col">
                    <h3 className="text-lg text-slate-800 font-black tracking-tight">{team.team_name}</h3>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-0.5">{team.team_type} UNIT</span>
                  </div>
                </div>
              </div>

              <div className="px-6 flex items-center gap-2 mb-4">
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border ${style.badge}`}>
                      {team.status?.trim()}
                  </span>
              </div>

              <div className="px-6 flex flex-col gap-2 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-slate-400">location_on</span>
                  <span className="text-sm font-medium text-slate-600">{team.current_location || 'Base Station - Ready'}</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 mt-auto flex justify-between items-center border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold uppercase text-slate-500 tracking-widest">DEPLOYMENT</span>
                  <button 
                    onClick={() => handleToggleStatus(team.team_id, team.status)}
                    className={`w-10 h-5 rounded-full relative flex items-center px-1 transition-all cursor-pointer ${
                      isAvailable ? 'bg-slate-200' : 'bg-red-500'
                    }`}>
                    <span className={`w-3.5 h-3.5 rounded-full absolute shadow-sm transition-all duration-300 ${
                      isAvailable ? 'bg-slate-400 left-1' : 'bg-white left-[22px]'
                    }`}></span>
                  </button>
                </div>
                <button 
                  onClick={() => setSelectedTeam(team)}
                  className="text-[11px] text-red-600 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors uppercase font-black tracking-widest border border-transparent hover:border-red-100"
                >
                    DETAILS
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Team Details Modal */}
      {selectedTeam && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white max-w-md w-full rounded-3xl relative animate-in zoom-in-95 duration-200 shadow-2xl border border-slate-200">
            <button onClick={() => setSelectedTeam(null)} className="absolute right-6 top-6 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
            <div className="p-8 space-y-6">
                <div className="text-center">
                    <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100 shadow-sm">
                        <span className="material-symbols-outlined text-4xl">{statusStyle(selectedTeam.status).icon}</span>
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">{selectedTeam.team_name}</h3>
                    <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold mt-1">{selectedTeam.team_type} SPECIALIZED UNIT</p>
                </div>

                <div className="space-y-4 border-t border-slate-100 pt-6">
                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl">
                        <span className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">Status</span>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusStyle(selectedTeam.status).badge}`}>
                            {selectedTeam.status}
                        </span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl">
                        <span className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">Operational Base</span>
                        <span className="text-sm font-black text-slate-700">{selectedTeam.current_location || 'Headquarters'}</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl">
                        <span className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">Resource ID</span>
                        <span className="text-sm font-mono font-black text-slate-400">UNT-{String(selectedTeam.team_id).padStart(4, '0')}</span>
                    </div>
                </div>

                <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs text-amber-800 font-medium leading-relaxed flex gap-3 shadow-sm">
                    <span className="material-symbols-outlined text-amber-500 text-[20px]">info</span>
                    This unit is part of the rapid response fleet. Status changes are logged for strategic audit and personnel safety tracking.
                </div>

                <button onClick={() => setSelectedTeam(null)} className="w-full py-4 bg-white border border-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all">Close Registry</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default RescueTeamList;
