import { useState, useEffect } from 'react';
import API from '../../services/api';

const TeamStatus = () => {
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

  const handleUpdateLocation = async (teamId, location) => {
    try {
      await API.put(`/field/team/${teamId}/location`, { current_location: location });
      alert('Location updated successfully!');
      fetchTeams();
    } catch (err) { 
      alert('Failed to update location'); 
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-500 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse tracking-widest uppercase text-[10px]">Syncing Squad Data...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto w-full animate-in fade-in duration-500 py-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none"></div>
        <span className="material-symbols-outlined absolute left-0 bottom-0 text-[180px] text-white opacity-5 -translate-x-1/4 translate-y-1/4 pointer-events-none">group</span>
        
        <div className="relative z-10">
          <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-1">Fleet Management</p>
          <h1 className="text-xl font-black tracking-tight">Active Tactical Units</h1>
          <p className="text-slate-400 font-medium mt-1 text-sm">Real-time presence and operational status of all active teams</p>
        </div>

        <div className="flex gap-4 mt-6 md:mt-0 relative z-10">
            <div className="bg-white/10 px-6 py-3 rounded-xl border border-white/10 backdrop-blur-md">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Active Units</p>
                <p className="text-2xl font-black">{teams.length}</p>
            </div>
        </div>
      </div>

      {teams.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-6 bg-white rounded-2xl border border-slate-200 border-dashed">
            <span className="material-symbols-outlined text-6xl text-slate-200">moped</span>
            <p className="text-slate-500 font-black uppercase tracking-widest text-xs text-center">
                All tactical units are currently in reserve.<br/>
                No active deployments detected.
            </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {teams.map((team) => (
                <div key={team.team_id} className="bg-white p-8 border border-slate-200 rounded-2xl shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                    
                    <div className="flex items-start justify-between mb-8">
                        <div className="flex gap-5">
                            <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 shadow-sm">
                                <span className="material-symbols-outlined text-[32px] text-slate-800">shield</span>
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-slate-800 tracking-tight">{team.team_name}</h2>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                        {team.team_type} UNIT
                                    </span>
                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                        ID: {team.team_id}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border flex items-center gap-1.5 ${
                            team.status === 'Available' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                            'bg-red-50 text-red-600 border-red-100'
                        }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${team.status === 'Available' ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`}></span>
                            {team.status}
                        </span>
                    </div>

                    <div className="space-y-6 pt-6 border-t border-slate-100">
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Current GPS Sector</label>
                            <div className="flex items-center gap-2 text-slate-700 font-bold">
                                <span className="material-symbols-outlined text-slate-400">my_location</span>
                                {team.current_location || 'Awaiting Coordinates...'}
                            </div>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1 italic">Tactical Note</p>
                            <p className="text-xs text-slate-600 font-medium">
                                Unit is currently responding to assigned emergency sectors. Location updates are synced with central dispatch.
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
