import { useState, useEffect } from 'react';
import API from '../../services/api';

const FieldTeamStatus = () => {
  const [team, setTeam] = useState(null);
  const [location, setLocation] = useState('');
  const [updating, setUpdating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      const res = await API.get('/field/team');
      setTeam(res.data);
      setLocation(res.data?.current_location || '');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLocationUpdate = async () => {
    if (!location.trim()) {
      alert('Please enter a location');
      return;
    }

    setUpdating(true);
    try {
      await API.put(`/field/team/${team?.team_id}/location`, { location });
      await fetchTeam();
      alert('Location updated successfully');
    } catch (err) {
      alert('Failed to update location');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-display-sm text-on-surface font-bold">Team Status</h2>
        <p className="text-body-sm text-on-surface-variant mt-1">Monitor team location and members</p>
      </div>

      {team && (
        <>
          {/* Team Info Card */}
          <div className="bg-white border border-outline-variant rounded-sm shadow-sm p-6">
            <h3 className="text-headline-md font-bold mb-4">Team Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-data-label text-on-surface-variant uppercase">Team Name</p>
                <p className="text-headline-sm font-bold mt-2">{team.name}</p>
              </div>
              <div>
                <p className="text-data-label text-on-surface-variant uppercase">Status</p>
                <p className={`text-headline-sm font-bold mt-2 ${team.status === 'Available' ? 'text-emerald-600' : 'text-orange-600'}`}>
                  {team.status}
                </p>
              </div>
              <div>
                <p className="text-data-label text-on-surface-variant uppercase">Specialization</p>
                <p className="text-body-md mt-2">{team.specialization}</p>
              </div>
              <div>
                <p className="text-data-label text-on-surface-variant uppercase">Team Size</p>
                <p className="text-body-md mt-2">{team.team_members?.length || 0} members</p>
              </div>
            </div>
          </div>

          {/* Location Update */}
          <div className="bg-white border border-outline-variant rounded-sm shadow-sm p-6">
            <h3 className="text-headline-md font-bold mb-4">Current Location</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter team location (e.g., 'Sector A, Building 5')"
                className="flex-1 p-3 border border-outline-variant rounded-sm"
              />
              <button
                onClick={handleLocationUpdate}
                disabled={updating}
                className="px-6 py-3 bg-secondary text-white font-bold rounded-sm hover:bg-secondary/90 disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>

          {/* Team Members */}
          <div className="bg-white border border-outline-variant rounded-sm shadow-sm p-6">
            <h3 className="text-headline-md font-bold mb-4">Team Members</h3>
            <div className="space-y-2">
              {team.team_members && team.team_members.length > 0 ? (
                team.team_members.map((member, idx) => (
                  <div key={idx} className="flex items-center p-3 border border-outline-variant rounded-sm hover:bg-surface-container-lowest">
                    <div className="w-10 h-10 rounded-full bg-secondary text-white flex items-center justify-center font-bold text-sm mr-4">
                      {member.charAt(0)}
                    </div>
                    <span className="font-bold text-on-surface">{member}</span>
                  </div>
                ))
              ) : (
                <p className="text-on-surface-variant text-center py-4">No team members assigned</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default FieldTeamStatus;
